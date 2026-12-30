import test from 'node:test';
import assert from 'node:assert/strict';
import {createCharacter,DEFAULT_RIG,normalizeRig,motionPose,blendPoses} from '../src/rig.js';
import {createSwatch} from '../src/swatches.js';
import {ICON_NAMES,iconSvg} from '../src/icons.js';
test('rig configuration bounds and defaults',()=>{
 assert.deepEqual(normalizeRig(),DEFAULT_RIG);
 assert.deepEqual(normalizeRig({height:22,shoulders:0,limbLength:NaN,accent:'not a color'}),{height:1.35,shoulders:.75,limbLength:1,accent:'#40d7cb'});
});
test('named hierarchy and dimension changes',()=>{
 const a=createCharacter(),b=createCharacter({height:1.2,shoulders:1.3,limbLength:1.2});
 for(const key of ['left-shoulder','right-shoulder','left-elbow','right-knee','helmet','pelvis-root'])assert.ok(a.root.getObjectByName(key),key);
 assert.ok(b.root.getObjectByName('right-shoulder').position.x>a.root.getObjectByName('right-shoulder').position.x);
 assert.ok(b.root.getObjectByName('right-knee').position.y<a.root.getObjectByName('right-knee').position.y);
 assert.equal(b.root.scale.y,1.2);a.dispose();b.dispose();
});
test('walk loops smoothly and drives opposing legs',()=>{
 const a=motionPose('walk',.20),b=motionPose('walk',1.0);
 assert.ok(Math.abs(a.leftLeg-b.leftLeg)<1e-8);
 assert.equal(a.leftLeg,-a.rightLeg);assert.notEqual(a.leftLeg,0);
 assert.throws(()=>motionPose('invalid',0));assert.throws(()=>motionPose('walk',NaN));
});
test('wave drives raised shoulder and elbow while idle stays low',()=>{
 const rig=createCharacter();rig.apply(motionPose('wave',.2));
 assert.ok(rig.joints.rightArm.rotation.z>1);
 assert.ok(rig.joints.rightElbow.rotation.x<-.5);
 assert.ok(rig.joints.leftArm.rotation.z<0);
 rig.apply(motionPose('idle',0));assert.ok(rig.joints.rightArm.rotation.z<.1);rig.dispose();
});
test('blend has exact endpoint poses and midpoint',()=>{
 const a=motionPose('idle',.1),b=motionPose('wave',.1);
 assert.deepEqual(blendPoses(a,b,0),a);
 for(const k in b) assert.ok(Math.abs(blendPoses(a,b,1)[k]-b[k])<1e-9);
 assert.ok(Math.abs(blendPoses(a,b,.5).rightRaise-(a.rightRaise+b.rightRaise)/2)<1e-9);
});
test('swatch selects valid uniform state and rejects unknowns',()=>{
 const s=createSwatch();s.setKind('Strata');s.setTime(1.5);
 assert.equal(s.uniforms.uKind.value,2);assert.equal(s.uniforms.uTime.value,1.5);
 assert.throws(()=>s.setKind('arbitrary'));s.material.dispose();
});
test('icon output is standalone, consistent, constrained',()=>{
 assert.equal(ICON_NAMES.length,12);assert.equal(new Set(ICON_NAMES).size,12);
 for(const n of ICON_NAMES){
  const svg=iconSvg(n,{color:'#40d7cb',size:48});assert.match(svg,/xmlns="http:\/\/www\.w3\.org\/2000\/svg"/);
  assert.match(svg,/width="48" height="48" viewBox="0 0 24 24"/);assert.match(svg,/stroke="#40d7cb" stroke-width="1.65"/);
  assert.match(svg,/<\/svg>$/);assert.ok(!svg.includes('<script'));
 }
 assert.throws(()=>iconSvg('not-real'));assert.throws(()=>iconSvg('play',{color:'\" onload=\"bad'}));
});
