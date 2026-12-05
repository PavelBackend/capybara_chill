import * as THREE from './vendor/three.module.js';

const canvas = document.getElementById('capy-scene');
try { init(); } catch(error) { console.error('3D scene:',error); document.getElementById('bubble').textContent='3D не запустилось. Пока крутимся в 2D.'; }

function init() {
  const renderer = new THREE.WebGLRenderer({canvas, antialias:true, alpha:true});
  renderer.setPixelRatio(Math.min(devicePixelRatio,1.6));
  renderer.shadowMap.enabled=true; renderer.shadowMap.type=THREE.PCFSoftShadowMap;
  renderer.outputColorSpace=THREE.SRGBColorSpace; renderer.toneMapping=THREE.ACESFilmicToneMapping; renderer.toneMappingExposure=1.25;
  const scene=new THREE.Scene();
  const camera=new THREE.PerspectiveCamera(38,1,.1,90);
  scene.add(new THREE.HemisphereLight(0xfff5df,0x77705d,2.5));
  const sun=new THREE.DirectionalLight(0xffedcf,4);sun.position.set(-5,12,7);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);sun.shadow.camera.left=-13;sun.shadow.camera.right=13;sun.shadow.camera.top=13;sun.shadow.camera.bottom=-13;sun.shadow.normalBias=.04;scene.add(sun);
  const rim=new THREE.DirectionalLight(0xc7baff,2.3);rim.position.set(5,5,-7);scene.add(rim);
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
  const hero=new THREE.Group();
  for(const p of parts){const m=new THREE.Mesh(p.geo,p.mat);m.applyMatrix4(p.matrix);m.castShadow=true;m.receiveShadow=true;hero.add(m);}
  hero.scale.setScalar(1.22);hero.position.set(0,.12,0);scene.add(hero);
  const crowd=parts.map(p=>{const m=new THREE.InstancedMesh(p.geo,p.mat,150);m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);m.boundingSphere=new THREE.Sphere(new THREE.Vector3(),30);m.count=0;scene.add(m);return m;});
  const agents=[];const dummy=new THREE.Object3D(),matrix=new THREE.Matrix4();
  function sync(n){while(agents.length<n){const i=agents.length,a=i*2.39996;const radius=3.5+Math.sqrt(i/150)*6.2;agents.push({x:Math.cos(a)*radius,z:Math.sin(a)*radius,scale:.27+Math.random()*.17,phase:Math.random()*Math.PI*2,jump:0});}crowd.forEach(m=>m.count=n);}
  sync(Number(document.getElementById('count').textContent));
  window.addEventListener('capy-count',e=>sync(e.detail));
  const groundMat=new THREE.MeshStandardMaterial({color:0xdce4bd,roughness:1});
  const ground=new THREE.Mesh(new THREE.CylinderGeometry(11.4,11.4,.25,80),groundMat);ground.position.y=-.22;ground.receiveShadow=true;scene.add(ground);
  const ringMat=new THREE.MeshBasicMaterial({color:0xb4bf95,transparent:true,opacity:.45});
  for(const r of [3.2,6,9]){const ring=new THREE.Mesh(new THREE.TorusGeometry(r,.012,3,90),ringMat);ring.rotation.x=Math.PI/2;ring.position.y=-.08;scene.add(ring);}
  const shadowMat=new THREE.MeshBasicMaterial({color:0x4f472c,transparent:true,opacity:.12,depthWrite:false});
  const shadows=new THREE.InstancedMesh(new THREE.CircleGeometry(1,16),shadowMat,150);shadows.frustumCulled=false;scene.add(shadows);
  let yaw=.42,pitch=.57,distance=19,time=0,last=performance.now(),down=null,heroBounce=0;
  let width=1,height=1;
  const observer=new ResizeObserver(()=>{width=canvas.clientWidth;height=canvas.clientHeight;renderer.setSize(width,height,false);camera.aspect=width/height;camera.updateProjectionMatrix();});observer.observe(canvas);
  const raycaster=new THREE.Raycaster(),pointer=new THREE.Vector2();
  const rain=[];
  function makeRain(){if(rain.length>=35)return;const g=new THREE.Group();for(const p of parts){const m=new THREE.Mesh(p.geo,p.mat);m.applyMatrix4(p.matrix);g.add(m);}g.scale.setScalar(.45);g.position.set((Math.random()-.5)*14,7+Math.random()*3,(Math.random()-.5)*7);scene.add(g);rain.push({group:g,velocity:1.8+Math.random()*2,spin:Math.random()*3});}
  window.capy3d={rainDrop:makeRain};
  canvas.addEventListener('pointerdown',e=>{down={x:e.clientX,y:e.clientY,yaw,pitch};canvas.setPointerCapture(e.pointerId);canvas.style.cursor='grabbing';});
  canvas.addEventListener('pointermove',e=>{if(!down)return;yaw=down.yaw+(e.clientX-down.x)*.007;pitch=THREE.MathUtils.clamp(down.pitch+(e.clientY-down.y)*.004,.2,1.12);});
  canvas.addEventListener('pointerup',e=>{
    if(!down)return;const clicked=Math.hypot(e.clientX-down.x,e.clientY-down.y)<7;down=null;canvas.style.cursor='grab';if(!clicked)return;
    const rect=canvas.getBoundingClientRect();pointer.set((e.clientX-rect.left)/rect.width*2-1,-(e.clientY-rect.top)/rect.height*2+1);raycaster.setFromCamera(pointer,camera);
    const hits=raycaster.intersectObjects([hero,...crowd,...rain.map(r=>r.group)],true);if(!hits.length)return;const hit=hits[0];
    const falling=rain.find(r=>r.group===hit.object.parent);
    if(falling){scene.remove(falling.group);rain.splice(rain.indexOf(falling),1);window.capyGame.catch(e.clientX,e.clientY);}
    else {if(hit.instanceId!==undefined)agents[hit.instanceId].jump=1;else heroBounce=1;window.capyGame.tap(e.clientX,e.clientY);}
  });
  canvas.addEventListener('pointercancel',()=>{down=null;canvas.style.cursor='grab';});
  canvas.addEventListener('wheel',e=>{e.preventDefault();distance=THREE.MathUtils.clamp(distance+e.deltaY*.012,11,30);},{passive:false});
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  function frame(now){
    const dt=Math.min((now-last)/1000,.05);last=now;
    const paused=document.body.classList.contains('paused'),chaos=document.body.classList.contains('chaos'),disco=document.body.classList.contains('disco');
    const motion=!paused&&!reduced.matches, speed=Number(document.getElementById('speed').value)*(chaos?4:1);
    if(motion)time+=dt*speed;
    camera.position.set(Math.sin(yaw)*distance,Math.sin(pitch)*distance,Math.cos(yaw)*distance);camera.lookAt(width>760?-1.4:0,.5,0);
    hero.rotation.y=.45+time*.7;hero.rotation.z=chaos?Math.sin(time*2)*.18:Math.sin(time)*.035;
    if(motion)heroBounce=Math.max(0,heroBounce-dt*1.6);hero.position.y=.12+Math.sin(heroBounce*Math.PI)*1.5;
    for(let i=0;i<crowd[0].count;i++){
      const a=agents[i];if(motion)a.jump=Math.max(0,a.jump-dt*1.7);
      dummy.position.set(a.x+Math.sin(time*.3+a.phase)*.25,Math.abs(Math.sin(time*1.7+a.phase))*(chaos?.7:.12)+Math.sin(a.jump*Math.PI)*2,a.z);dummy.scale.setScalar(a.scale);dummy.rotation.set(0,a.phase+time*(chaos?1.7:.45),chaos?Math.sin(time+a.phase)*.3:0);dummy.updateMatrix();
      parts.forEach((p,j)=>{matrix.multiplyMatrices(dummy.matrix,p.matrix);crowd[j].setMatrixAt(i,matrix);});
      dummy.position.y=-.075;dummy.rotation.set(-Math.PI/2,0,0);dummy.scale.set(a.scale*1.5,a.scale*1.9,1);dummy.updateMatrix();shadows.setMatrixAt(i,dummy.matrix);
    }
    crowd.forEach(m=>m.instanceMatrix.needsUpdate=true);shadows.count=crowd[0].count;shadows.instanceMatrix.needsUpdate=true;
    for(let i=rain.length-1;i>=0;i--){const r=rain[i];if(motion){r.group.position.y-=dt*r.velocity;r.group.rotation.y+=dt*(1+r.spin);r.group.rotation.z+=dt*.5;}if(r.group.position.y<-.8){scene.remove(r.group);rain.splice(i,1);}}
    groundMat.color.set(chaos?0xd4ff69:disco?0xc5b3e1:0xdce4bd);rim.color.setHSL(disco||chaos?(time*.05)%1:.7,.55,.7);
    renderer.render(scene,camera);requestAnimationFrame(frame);
  }
  document.body.classList.add('has-3d');document.getElementById('bubble').textContent='теперь у меня есть объём.';
  requestAnimationFrame(frame);
}
