import * as THREE from 'three';

export const DEFAULT_RIG = Object.freeze({
  height: 1, shoulders: 1, limbLength: 1, accent: '#40d7cb'
});
export const MOTIONS = Object.freeze(['idle', 'walk', 'wave']);
const limit = (v, min, max) => Math.max(min, Math.min(max, v));

export function normalizeRig(input = {}) {
  const n = (key,min,max) => typeof input[key] === 'number' && Number.isFinite(input[key])
    ? limit(input[key],min,max) : DEFAULT_RIG[key];
  return {
    height:n('height',0.75,1.35), shoulders:n('shoulders',0.75,1.35),
    limbLength:n('limbLength',0.8,1.28),
    accent: typeof input.accent === 'string' && /^#[0-9a-f]{6}$/i.test(input.accent) ? input.accent : DEFAULT_RIG.accent
  };
}

/** Original animation curves. Local joint angles in radians; t is seconds. */
export function motionPose(state, t) {
  if (!MOTIONS.includes(state)) throw Error('Unknown motion: '+state);
  if (!Number.isFinite(t)) throw Error('Time must be finite');
  const idle = {bob:0.015*Math.sin(t*2.7), bodyRot:0.025*Math.sin(t*1.9),
    headRot:0.08*Math.sin(t*1.8), leftArm:-0.08,rightArm:0.08,
    leftElbow:-0.13,rightElbow:-0.13,leftLeg:0,rightLeg:0,
    leftKnee:0.03,rightKnee:0.03,rightRaise:0.04,leftRaise:-0.04};
  if(state==='idle') return idle;
  if(state==='walk'){
    const p=t*Math.PI*2*1.25, s=Math.sin(p), c=Math.cos(p);
    return {...idle,bob:0.045*(1-Math.abs(c)),bodyRot:0.055*s,
      headRot:-0.035*s,leftArm:0.52*s,rightArm:-0.52*s,
      leftElbow:-0.29-0.15*Math.max(0,s),rightElbow:-0.29-0.15*Math.max(0,-s),
      leftLeg:-0.59*s,rightLeg:0.59*s,leftKnee:0.65*Math.max(0,s),
      rightKnee:0.65*Math.max(0,-s)};
  }
  return {...idle,rightRaise:1.15+0.09*Math.sin(t*5.5),rightArm:-0.16,
    rightElbow:-1.0+0.34*Math.sin(t*7.4),headRot:0.18+0.05*Math.sin(t*4)};
}
export function blendPoses(a,b,weight) {
  const f=limit(weight,0,1);
  return Object.fromEntries(Object.keys(a).map(k=>[k,THREE.MathUtils.lerp(a[k],b[k],f)]));
}
function roundedBox(w,h,d,r=.05) {
  // Beveled outline extruded in local Z, centered; no external geometry dependencies.
  const x=-w/2, y=-h/2, q=Math.min(r,w/3,h/3);
  const s=new THREE.Shape();
  s.moveTo(x+q,y); s.lineTo(x+w-q,y); s.quadraticCurveTo(x+w,y,x+w,y+q);
  s.lineTo(x+w,y+h-q);s.quadraticCurveTo(x+w,y+h,x+w-q,y+h);
  s.lineTo(x+q,y+h);s.quadraticCurveTo(x,y+h,x,y+h-q);
  s.lineTo(x,y+q);s.quadraticCurveTo(x,y,x+q,y);
  const g=new THREE.ExtrudeGeometry(s,{depth:d-0.02,bevelEnabled:true,bevelSize:0.01,bevelThickness:0.01,bevelSegments:2,steps:1,curveSegments:5});
  g.translate(0,0,-(d-0.02)/2); g.computeVertexNormals();return g;
}
export function createCharacter(input = {}) {
  const cfg=normalizeRig(input), root=new THREE.Group(); root.name='character-root';
  const body=new THREE.Group(); body.name='pelvis-root';root.add(body);
  const paint=new THREE.MeshStandardMaterial({color:cfg.accent,roughness:.35,metalness:.35});
  const armor=new THREE.MeshStandardMaterial({color:'#e6e1cf',roughness:.48,metalness:.18});
  const dark=new THREE.MeshStandardMaterial({color:'#233139',roughness:.6,metalness:.2});
  const visor=new THREE.MeshStandardMaterial({color:'#163b50',roughness:.18,metalness:.5,emissive:'#0d2630',emissiveIntensity:.8});
  const light=new THREE.MeshStandardMaterial({color:'#b5fff4',emissive:'#56f5dd',emissiveIntensity:1.5,roughness:.4});
  const make=(parent,geom,mat,pos,name)=>{const m=new THREE.Mesh(geom,mat);m.position.set(...pos);m.name=name;m.castShadow=true;m.receiveShadow=true;parent.add(m);return m;};
  const box=(p,w,h,d,m,pos,n,r)=>make(p,roundedBox(w,h,d,r),m,pos,n);
  const ball=(p,r,m,pos,n)=>make(p,new THREE.SphereGeometry(r,16,12),m,pos,n);
  const joint=(p,pos,n)=>{const g=new THREE.Group();g.position.set(...pos);g.name=n;p.add(g);return g;};
  const leg=.39*cfg.limbLength, shin=.36*cfg.limbLength, arm=.34*cfg.limbLength;
  const hipY=leg+shin+.19;body.position.y=hipY;
  const chest=joint(body,[0,.13,0],'chest');
  box(body,.47,.23,.30,dark,[0,.02,0],'pelvis',.07);
  box(chest,.66*cfg.shoulders,.57,.38,armor,[0,.24,0],'chest-armor',.11);
  box(chest,.43,.27,.035,paint,[0,.22,.21],'chest-accent',.05);
  box(chest,.20,.075,.045,dark,[0,.28,.24],'badge-slot',.02);
  for(let i=-1;i<=1;i++) ball(chest,.017,light,[i*.054,.28,.27],'status-led-'+i);
  box(chest,.34,.40,.16,dark,[0,.25,-.24],'backpack',.06);
  box(chest,.21,.28,.04,paint,[0,.25,-.34],'backpack-trim',.04);
  const neck=joint(chest,[0,.57,0],'neck');
  box(neck,.17,.17,.18,dark,[0,-.015,0],'neck-bearing');
  box(neck,.53,.43,.45,armor,[0,.25,0],'helmet',.13);
  box(neck,.46,.23,.09,visor,[0,.25,.226],'visor',.07);
  for(const side of [-1,1]){
    box(neck,.078,.07,.025,light,[side*.105,.26,.279],'eye-'+side,.02);
    ball(neck,.073,paint,[side*.27,.26,0],'helmet-ear-'+side);
  }
  const antenna=make(neck,new THREE.CylinderGeometry(.016,.021,.16,8),dark,[.18,.51,0],'antenna');
  antenna.rotation.z=-.24;ball(neck,.037,light,[.207,.58,0],'antenna-tip');
  const joints={chest,neck};
  for(const [side,prefix] of [[-1,'left'],[1,'right']]){
    const shoulder=joint(chest,[side*(.39*cfg.shoulders),.41,0],prefix+'-shoulder');
    ball(shoulder,.115,paint,[0,0,0],prefix+'-shoulder-bearing');
    box(shoulder,.18,arm-.04,.18,armor,[0,-arm/2,0],prefix+'-upper-arm',.04);
    const elbow=joint(shoulder,[0,-arm,0],prefix+'-elbow');ball(elbow,.09,dark,[0,0,0],prefix+'-elbow-bearing');
    box(elbow,.21,arm*.86,.22,paint,[0,-arm*.44,0],prefix+'-forearm',.05);
    box(elbow,.18,.13,.22,dark,[0,-arm*.99,0],prefix+'-hand',.04);
    const hip=joint(body,[side*.17,-.08,0],prefix+'-hip');
    ball(hip,.13,dark,[0,0,0],prefix+'-hip-bearing');
    box(hip,.21,leg-.035,.22,armor,[0,-leg/2,0],prefix+'-thigh',.05);
    const knee=joint(hip,[0,-leg,0],prefix+'-knee');ball(knee,.11,dark,[0,0,0],prefix+'-knee-bearing');
    box(knee,.22,shin,.25,paint,[0,-shin/2,0],prefix+'-shin',.055);
    box(knee,.25,.16,.42,dark,[0,-shin,.075],prefix+'-boot',.04);
    joints[prefix+'Arm']=shoulder;joints[prefix+'Elbow']=elbow;joints[prefix+'Leg']=hip;joints[prefix+'Knee']=knee;
  }
  root.scale.y=cfg.height;
  function apply(p) {
    body.position.y=hipY+p.bob;chest.rotation.z=p.bodyRot;neck.rotation.y=p.headRot;
    for (const side of ['left','right']) {
      joints[side+'Arm'].rotation.x=p[side+'Arm'];
      joints[side+'Arm'].rotation.z=p[side+'Raise'];
      joints[side+'Elbow'].rotation.x=p[side+'Elbow'];
      joints[side+'Leg'].rotation.x=p[side+'Leg'];
      joints[side+'Knee'].rotation.x=p[side+'Knee'];
    }
  }
  apply(motionPose('idle',0));
  function dispose() {root.traverse(o=>{if(o.isMesh)o.geometry.dispose();});[paint,armor,dark,visor,light].forEach(m=>m.dispose());}
  return {root,joints,config:cfg,apply,setAccent(hex){paint.color.set(hex);cfg.accent=hex;},dispose};
}
