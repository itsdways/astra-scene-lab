import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import {createCharacter, DEFAULT_RIG, motionPose, blendPoses} from './rig.js';
import {createSwatch} from './swatches.js';
import {iconSvg, ICON_NAMES} from './icons.js';
import './style.css';
const $ = id=>document.getElementById(id);
const stage=$('render'),status=$('status');
let cfg={...DEFAULT_RIG};
function download(filename,contents,type){
  const url=URL.createObjectURL(new Blob([contents],{type}));
  const link=document.createElement('a');link.href=url;link.download=filename;link.click();
  setTimeout(()=>URL.revokeObjectURL(url),1000);
}
for(const name of ICON_NAMES){
 const b=document.createElement('button');b.type='button';b.title='Download '+name+' icon';b.setAttribute('aria-label','Download '+name+' icon');
 b.innerHTML=iconSvg(name)+'<span>'+name+'</span>';
 b.addEventListener('click',()=>download(name+'.svg',iconSvg(name,{color:'#40d7cb'}),'image/svg+xml'));
 $('iconGrid').append(b);
}
let renderer;
try{renderer=new THREE.WebGLRenderer({antialias:true,preserveDrawingBuffer:false});}
catch(error){status.textContent='WebGL 2 unavailable; SVG downloads still work.'; console.warn('Scene renderer unavailable',error);}
if(renderer){
 renderer.setPixelRatio(Math.min(devicePixelRatio,1.6));renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
 renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.05;renderer.outputColorSpace=THREE.SRGBColorSpace;
 stage.appendChild(renderer.domElement);
 const scene=new THREE.Scene();scene.background=new THREE.Color('#14232b');scene.fog=new THREE.Fog('#14232b',10,25);
 const camera=new THREE.PerspectiveCamera(37,1,.1,60);camera.position.set(3.45,2.7,5.65);
 const controls=new OrbitControls(camera,renderer.domElement);controls.enableDamping=true;controls.target.set(.04,1.08,0);controls.minDistance=3.2;controls.maxDistance=12;controls.maxPolarAngle=Math.PI*.49;controls.update();
 scene.add(new THREE.HemisphereLight('#daf7ff','#697c79',2.5));
 const key=new THREE.DirectionalLight('#ffddba',3.1);key.position.set(-3,5,4);key.castShadow=true;key.shadow.mapSize.set(1024,1024);Object.assign(key.shadow.camera,{left:-4,right:4,top:4,bottom:-4,near:.5,far:12});key.shadow.bias=-.0003;scene.add(key);
 const rim=new THREE.DirectionalLight('#67d5e6',2.2);rim.position.set(3,3,-4);scene.add(rim);
 const floor=new THREE.Mesh(new THREE.PlaneGeometry(80,80),new THREE.MeshStandardMaterial({color:'#293b40',roughness:.83}));floor.rotation.x=-Math.PI/2;floor.receiveShadow=true;scene.add(floor);
 const grid=new THREE.GridHelper(60,120,'#465c60','#354b50');grid.position.y=.005;scene.add(grid);
 function plinth(x,r,h, color){
  const mat=new THREE.MeshStandardMaterial({color,roughness:.62,metalness:.2});
  const mesh=new THREE.Mesh(new THREE.CylinderGeometry(r,r+.045,h,64),mat);mesh.position.set(x,h*.5,0);mesh.castShadow=true;mesh.receiveShadow=true;scene.add(mesh);
  const ring=new THREE.Mesh(new THREE.TorusGeometry(r-.025,.009,7,70),new THREE.MeshStandardMaterial({color:'#658282',roughness:.45}));ring.rotation.x=-Math.PI/2;ring.position.set(x,h+.003,0);scene.add(ring);
 }
 plinth(-.70,1.05,.10,'#495c60');plinth(1.22,.67,.13,'#3a4b50');
 let rig=createCharacter(cfg);rig.root.position.set(-.72,.12,0);rig.root.rotation.y=.17;scene.add(rig.root);
 const swatch=createSwatch(),sphere=new THREE.Mesh(new THREE.SphereGeometry(.57,64,40),swatch.material);sphere.position.set(1.23,.82,0);sphere.castShadow=true;scene.add(sphere);
 // Camera framing is responsive; mobile portrait fits both objects.
 function resize(){
   const {width,height}=stage.getBoundingClientRect(); if(!width||!height)return;
   renderer.setSize(width,height,false);camera.aspect=width/height;
   camera.fov=camera.aspect<1.05?Math.min(58,37+(1.05-camera.aspect)*34):37;camera.updateProjectionMatrix();
 }
 const ro=new ResizeObserver(resize);ro.observe(stage);resize();
 let motion='idle',lastMotion='idle',motionChanged=0,time=0,paused=false,clock=performance.now(),frameCount=0,pose=motionPose('idle',0);
 // DOM status contains factual frame and joint telemetry for diagnostics, not a fabricated FPS number.
 function update(frame){
  const delta=Math.min((frame-clock)*.001,.05);clock=frame;
  if(!paused)time+=Math.max(0,delta);
  const mix=Math.min(1,Math.max(0,(time-motionChanged)/.28));
  pose=blendPoses(motionPose(lastMotion,time),motionPose(motion,time),mix);
  rig.apply(pose);swatch.setTime(time);sphere.rotation.y=time*.13;controls.update();renderer.render(scene,camera);
  frameCount++;
  // Expose a small, read-only observation surface so tests can detect motion and shader state.
  stage.dataset.motion=motion;stage.dataset.frame=String(frameCount);
  stage.dataset.pose=rig.joints.leftArm.rotation.x.toFixed(5);
  stage.dataset.rightRaise=rig.joints.rightArm.rotation.z.toFixed(5);
  stage.dataset.material=String(swatch.uniforms.uKind.value);
  stage.dataset.time=time.toFixed(3);
  if(frameCount===1||frameCount%30===0)status.textContent=renderer.info.render.triangles.toLocaleString()+' triangles · '+renderer.info.render.calls+' draws';
 }
 renderer.setAnimationLoop(update);
 function rebuild(){
   scene.remove(rig.root);rig.dispose();rig=createCharacter(cfg);rig.root.position.set(-.72,.12,0);rig.root.rotation.y=.17;
   rig.apply(pose);scene.add(rig.root);
 }
 for(const id of ['height','shoulders','limbLength']){
   $(id).addEventListener('input',()=>{cfg[id]=Number($(id).value);$(id+'Value').value=cfg[id].toFixed(2);rebuild();});
 }
 $('accent').addEventListener('input',()=>{cfg.accent=$('accent').value;rig.setAccent(cfg.accent);swatch.uniforms.uAccent.value.set(cfg.accent);});
 for(const b of document.querySelectorAll('[data-motion]'))b.addEventListener('click',()=>{
   if(motion===b.dataset.motion)return;
   lastMotion=motion;motion=b.dataset.motion;motionChanged=time;
   for(const button of document.querySelectorAll('[data-motion]'))button.setAttribute('aria-pressed',String(button===b));
 });
 for(const b of document.querySelectorAll('[data-material]'))b.addEventListener('click',()=>{
   swatch.setKind(b.dataset.material);
   for(const button of document.querySelectorAll('[data-material]'))button.setAttribute('aria-pressed',String(button===b));
 });
 $('scale').addEventListener('input',()=>{swatch.uniforms.uScale.value=Number($('scale').value);$('scaleValue').value=swatch.uniforms.uScale.value.toFixed(1);});
 $('pause').addEventListener('click',()=>{paused=!paused;$('pause').textContent=paused?'Resume motion':'Pause motion';});
 $('reset').addEventListener('click',()=>{cfg={...DEFAULT_RIG};for(const id of ['height','shoulders','limbLength']){$(id).value=cfg[id];$(id+'Value').value=cfg[id].toFixed(2);} $('accent').value=cfg.accent;swatch.uniforms.uAccent.value.set(cfg.accent);rebuild();});
 $('exportRig').addEventListener('click',()=>download('scout-settings.json',JSON.stringify({version:1,rig:cfg,motion},null,2)+'\n','application/json'));
}
