import * as THREE from './vendor/three.module.js';
import {createCapyParts} from './models.js';

export function createScene(canvas) {
  let renderer;
  try { renderer=new THREE.WebGLRenderer({canvas,antialias:true,alpha:true}); }
  catch(error) { console.warn('3D unavailable; using 2D.',error); return fallback(canvas); }
  renderer.setPixelRatio(Math.min(devicePixelRatio,1.5));renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.15;
  const scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera(43,1,.1,90);
  camera.position.set(0,16,19);camera.lookAt(0,0,-1.3);
  scene.add(new THREE.HemisphereLight(0xfff8db,0x507564,2.7));
  const sun=new THREE.DirectionalLight(0xffefd3,3.6);sun.position.set(-5,12,7);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);Object.assign(sun.shadow.camera,{left:-12,right:12,top:12,bottom:-12});sun.shadow.normalBias=.04;scene.add(sun);
  const rim=new THREE.DirectionalLight(0xc6f9b5,1.4);rim.position.set(5,5,-8);scene.add(rim);
  const ground=new THREE.Mesh(new THREE.CylinderGeometry(12,12,.3,80),new THREE.MeshStandardMaterial({color:0x385647,roughness:1}));ground.position.set(0,-.25,-1.2);ground.receiveShadow=true;scene.add(ground);
  const ringMat=new THREE.MeshBasicMaterial({color:0x6b8462,transparent:true,opacity:.28});
  for(const r of [3.5,7,10.5]){const ring=new THREE.Mesh(new THREE.TorusGeometry(r,.014,3,90),ringMat);ring.rotation.x=Math.PI/2;ring.position.set(0,-.085,-1.2);scene.add(ring);}
  const parts=createCapyParts(),hero=new THREE.Group();
  for(const p of parts){const m=new THREE.Mesh(p.geo,p.mat);m.applyMatrix4(p.matrix);m.castShadow=true;m.receiveShadow=true;hero.add(m);}scene.add(hero);
  const crowd=parts.map(p=>{const m=new THREE.InstancedMesh(p.geo,p.mat,50);m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);m.boundingSphere=new THREE.Sphere(new THREE.Vector3(),30);scene.add(m);return m;});
  const shadows=new THREE.InstancedMesh(new THREE.CircleGeometry(1,16),new THREE.MeshBasicMaterial({color:0x0c1b13,transparent:true,opacity:.23,depthWrite:false}),51);shadows.frustumCulled=false;scene.add(shadows);
  const aim=new THREE.Group(),dotGeo=new THREE.SphereGeometry(.065,8,6),dotMat=new THREE.MeshBasicMaterial({color:0xd8fa79});
  for(let i=0;i<12;i++){const m=new THREE.Mesh(dotGeo,dotMat);aim.add(m);}scene.add(aim);aim.visible=false;
  const halo=new THREE.Mesh(new THREE.TorusGeometry(1,.025,6,50),dotMat);halo.rotation.x=Math.PI/2;halo.position.set(0,-.06,6);scene.add(halo);
  const dummy=new THREE.Object3D(),matrix=new THREE.Matrix4();
  let width=1,height=1;
  const observer=new ResizeObserver(()=>{width=canvas.clientWidth;height=canvas.clientHeight;renderer.setSize(width,height,false);camera.aspect=width/height;camera.zoom=camera.aspect<.8?.82:1;camera.updateProjectionMatrix();});observer.observe(canvas);
  function setAim(dx,dz,power){aim.visible=power>0;const len=Math.hypot(dx,dz)||1;aim.children.forEach((dot,i)=>{const d=.9+i*.35*(.5+power);dot.position.set(dx/len*d,.07,6+dz/len*d);dot.scale.setScalar(1-i*.045);});}
  return {canvas,setAim,render(world,state,charge){
    halo.visible=state==='ready'||state==='aiming';halo.scale.setScalar(1+(charge||0)*.2);
    world.bodies.forEach((b,i)=>{
      dummy.position.set(b.x,b.hero?.9:.54-b.fall*.22,b.z);dummy.scale.setScalar(b.hero?.72:.43);
      if(b.hero)dummy.rotation.set(state==='flying'||state==='done'?b.angle:0,0,state==='aiming'?(charge||0)*-.1:0);
      else dummy.rotation.set(Math.cos(b.tip||0)*b.fall*1.5,(b.hit?b.angle*.2:0),-Math.sin(b.tip||0)*b.fall*1.5);
      dummy.updateMatrix();
      if(b.hero){hero.position.copy(dummy.position);hero.rotation.copy(dummy.rotation);hero.scale.copy(dummy.scale);}
      else parts.forEach((p,j)=>{matrix.multiplyMatrices(dummy.matrix,p.matrix);crowd[j].setMatrixAt(i-1,matrix);});
      dummy.position.y=-.075;dummy.rotation.set(-Math.PI/2,0,0);dummy.scale.set(b.hero?1:.65,b.hero?1.2:.7,1);dummy.updateMatrix();shadows.setMatrixAt(i,dummy.matrix);
    });
    crowd.forEach(m=>m.instanceMatrix.needsUpdate=true);shadows.instanceMatrix.needsUpdate=true;renderer.render(scene,camera);
  }};
}

function fallback(oldCanvas) {
  const canvas=oldCanvas.cloneNode();oldCanvas.replaceWith(canvas);const ctx=canvas.getContext('2d'),image=new Image();image.src='/static/capy.svg';
  document.getElementById('fallback').hidden=false;
  let aim=null;
  return {canvas,setAim(dx,dz,power){aim=power>0?{dx,dz,power}:null;},render(world){
    const w=canvas.clientWidth,h=canvas.clientHeight;canvas.width=w;canvas.height=h;const unit=Math.min(w/20,h/23),cx=w/2,cy=h*.47;
    ctx.fillStyle='#385647';ctx.beginPath();ctx.ellipse(cx,cy,unit*10,unit*10,0,0,Math.PI*2);ctx.fill();
    for(const b of [...world.bodies].sort((a,b)=>a.z-b.z)){
      ctx.save();ctx.translate(cx+b.x*unit,cy+(b.z+1)*unit*.8);ctx.rotate(b.hero?b.angle:b.fall);const size=unit*(b.hero?3.3:2);if(image.complete&&image.naturalWidth)ctx.drawImage(image,-size/2,-size*.6,size,size*.84);ctx.restore();
    }
    if(aim){ctx.strokeStyle='#d8fa79';ctx.setLineDash([3,6]);ctx.beginPath();ctx.moveTo(cx,cy+7*unit*.8);ctx.lineTo(cx+aim.dx*unit*.03,cy+7*unit*.8+aim.dz*unit*.025);ctx.stroke();ctx.setLineDash([]);}
  }};
}
