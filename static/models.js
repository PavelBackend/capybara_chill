import * as THREE from './vendor/three.module.js';

export function createCapyParts() {
  const sphere=new THREE.SphereGeometry(1,16,12), box=new THREE.BoxGeometry(1,1,1), leafGeo=new THREE.SphereGeometry(1,10,6);
  const materials={fur:new THREE.MeshStandardMaterial({color:0xba8659,roughness:.86}),face:new THREE.MeshStandardMaterial({color:0xd5a36e,roughness:.9}),dark:new THREE.MeshStandardMaterial({color:0x35291e,roughness:.8}),ear:new THREE.MeshStandardMaterial({color:0x8f573f,roughness:1}),glasses:new THREE.MeshStandardMaterial({color:0x131b27,roughness:.24,metalness:.3}),glint:new THREE.MeshStandardMaterial({color:0x82b9cd,roughness:.12,metalness:.55}),orange:new THREE.MeshStandardMaterial({color:0xff8b0b,roughness:.75}),leaf:new THREE.MeshStandardMaterial({color:0x518a31,roughness:.9})};
  // One reusable model, built from real mesh geometry. All small capybaras share
  // instanced meshes, so 150 animals do not require thousands of draw calls.
  const parts=[];
  const part=(geo,mat,p,s,r=[0,0,0])=>{const o=new THREE.Object3D();o.position.set(...p);o.scale.set(...s);o.rotation.set(...r);o.updateMatrix();parts.push({geo,mat:materials[mat],matrix:o.matrix.clone()});};
  part(sphere,'fur',[0,1.1,-.25],[.88,.8,1.42]);
  part(sphere,'fur',[0,1.55,.82],[.79,.81,.92]);
  part(sphere,'face',[0,1.34,1.43],[.8,.53,.68]);
  for(const x of [-.59,.59]){
    part(sphere,'fur',[x,2.16,.6],[.24,.32,.2],[0,0,-x*.35]);
    part(sphere,'ear',[x,2.2,.75],[.13,.19,.05]);
    for(const z of [-1,.65]){
      part(sphere,'fur',[x,.43,z],[.27,.55,.3]);
      part(sphere,'dark',[x,.12,z+.09],[.26,.13,.29]);
      for(const dx of [-.09,.09])part(box,'face',[x+dx,.13,z+.36],[.025,.09,.025]);
    }
    part(box,'glasses',[x*.63,1.79,1.54],[.59,.35,.14],[0,x*.2,0]);
    part(box,'glint',[x*.63-.12,1.87,1.63],[.18,.035,.018],[0,0,-.3]);
    part(box,'glasses',[x*1.19,1.78,1.13],[.07,.09,.85]);
    part(sphere,'dark',[x*.53,1.48,2.055],[.065,.042,.035]);
  }
  part(box,'glasses',[0,1.8,1.59],[.29,.07,.1]);
  part(box,'dark',[0,1.13,2.015],[.32,.025,.027]);
  part(sphere,'fur',[0,1,-1.68],[.18,.19,.24]);
  part(sphere,'orange',[0,2.42,.82],[.34,.29,.34]);
  part(box,'dark',[0,2.74,.82],[.045,.12,.045],[.1,0,-.1]);
  part(leafGeo,'leaf',[.19,2.76,.83],[.25,.045,.12],[0,.3,.3]);

  const center = new THREE.Matrix4().makeTranslation(0,-1.2,0);
  parts.forEach(p => p.matrix.premultiply(center));
  return parts;
}
