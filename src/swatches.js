import * as THREE from 'three';
export const MATERIALS=Object.freeze(['Water','Etched metal','Strata']);
export function createSwatch(kind='Water'){
  if(!MATERIALS.includes(kind))throw Error('Unknown swatch: '+kind);
  const uniforms={uTime:{value:0},uKind:{value:MATERIALS.indexOf(kind)},uScale:{value:4.5},uAccent:{value:new THREE.Color('#40d7cb')}};
  const material=new THREE.ShaderMaterial({
    uniforms,
    vertexShader:`
      varying vec3 vPosition;
      varying vec3 vNormal;
      void main(){
        vPosition=position;vNormal=normalize(normalMatrix*normal);
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
    fragmentShader:`
      uniform float uTime,uKind,uScale;
      uniform vec3 uAccent;
      varying vec3 vPosition,vNormal;
      float hash(vec3 p){p=fract(p*.1031);p+=dot(p,p.yzx+33.33);return fract((p.x+p.y)*p.z);}
      float noise3(vec3 p){
        vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
        return mix(mix(mix(hash(i),hash(i+vec3(1,0,0)),f.x),mix(hash(i+vec3(0,1,0)),hash(i+vec3(1,1,0)),f.x),f.y),
          mix(mix(hash(i+vec3(0,0,1)),hash(i+vec3(1,0,1)),f.x),mix(hash(i+vec3(0,1,1)),hash(i+vec3(1,1,1)),f.x),f.y),f.z);
      }
      void main(){
        vec3 p=vPosition*uScale;
        float n=noise3(p*2.9),m=noise3(p*7.4);
        float light=.32+.68*max(dot(normalize(vNormal),normalize(vec3(-.45,.7,1.))),0.);
        float rim=pow(1.-max(vNormal.z,0.),3.);
        vec3 col;
        if(uKind<.5){
          float wave=sin(p.x*3.8+p.z*1.6-uTime*1.8+n*2.6)*.5+.5;
          float wave2=sin(p.z*5.1-p.y*1.4+uTime*1.4+m*1.1)*.5+.5;
          float glint=pow(max(wave*wave2,0.),5.);
          col=mix(vec3(.006,.035,.09),uAccent,.25+wave*.60)+glint*.42;
          col+=rim*vec3(.08,.28,.42);
        }else if(uKind<1.5){
          float rings=sin(length(p.xy)*21.+n*1.5)*.5+.5;
          float etched=smoothstep(.78,.95,rings);
          col=mix(vec3(.045,.06,.085),vec3(.58,.65,.72),.28+m*.45);
          col=mix(col,uAccent,etched*.52);
          col+=pow(max(dot(normalize(vNormal),normalize(vec3(-.3,.3,1.))),0.),18.)*.58;
        }else{
          float band=sin(p.y*10.+sin(p.x*2.)*.8+n*3.5)*.5+.5;
          col=mix(vec3(.075,.055,.037),vec3(.46,.32,.17),band*.68+n*.32);
          col+=m*.06 + rim*.08*uAccent;
        }
        gl_FragColor=vec4(col*light,1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`
  });
  return {material,uniforms,setKind(next){if(!MATERIALS.includes(next))throw Error('Unknown swatch: '+next);uniforms.uKind.value=MATERIALS.indexOf(next);},setTime(t){uniforms.uTime.value=t;}};
}
