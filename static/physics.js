export const TOTAL = 50;
export function createWorld() {
  const bodies=[{x:0,z:6,vx:0,vz:0,r:.76,mass:3,hit:false,hero:true,fall:0,angle:0}];
  for(let row=0;row<7;row++)for(let col=0;col<row+4;col++)bodies.push({x:(col-(row+3)/2)*1.1,z:1-row*1.24,vx:0,vz:0,r:.48,mass:.7,hit:false,hero:false,fall:0,angle:0});
  bodies.push({x:0,z:-8.1,vx:0,vz:0,r:.48,mass:.7,hit:false,hero:false,fall:0,angle:0});
  return {bodies,score:0,time:0,quiet:0,finished:false};
}
export function launch(world,dx=0,dz=-1,power=.7) {
  const length=Math.hypot(dx,dz)||1,force=10+Math.max(0,Math.min(1,power))*16;
  world.bodies[0].vx=dx/length*force;world.bodies[0].vz=dz/length*force;
}
export function step(world,dt) {
  world.time+=dt;
  const {bodies}=world;
  // Fixed substeps prevent fast throws from tunnelling through the front row.
  const steps=Math.ceil(dt/(1/120)),h=dt/steps;
  for(let n=0;n<steps;n++){
    for(const b of bodies){b.x+=b.vx*h;b.z+=b.vz*h;const drag=Math.exp(-.72*h);b.vx*=drag;b.vz*=drag;b.angle+=Math.hypot(b.vx,b.vz)*h*.9;if(b.hit)b.fall=Math.min(1,b.fall+h*2.5);
      if(Math.abs(b.x)>8.8){b.x=Math.sign(b.x)*8.8;b.vx*=-.5;}
      if(b.z< -10){b.z=-10;b.vz*=-.4;}if(b.z>8){b.z=8;b.vz*=-.4;}
    }
    for(let i=0;i<bodies.length;i++)for(let j=i+1;j<bodies.length;j++){
      const a=bodies[i],b=bodies[j],dx=b.x-a.x,dz=b.z-a.z,dist=Math.hypot(dx,dz),overlap=a.r+b.r-dist;
      if(overlap<=0)continue;
      const nx=dist>1e-6?dx/dist:1,nz=dist>1e-6?dz/dist:0,ia=1/a.mass,ib=1/b.mass;
      a.x-=nx*overlap*ia/(ia+ib);a.z-=nz*overlap*ia/(ia+ib);b.x+=nx*overlap*ib/(ia+ib);b.z+=nz*overlap*ib/(ia+ib);
      const velocity=(b.vx-a.vx)*nx+(b.vz-a.vz)*nz;
      if(velocity>=0)continue;
      const impulse=-(1+.8)*velocity/(ia+ib);
      a.vx-=impulse*nx*ia;a.vz-=impulse*nz*ia;b.vx+=impulse*nx*ib;b.vz+=impulse*nz*ib;
      if(impulse>.14)for(const body of [a,b])if(!body.hero&&!body.hit){body.hit=true;body.tip=Math.atan2(body.vx,body.vz);world.score++;}
    }
  }
  const energy=bodies.reduce((sum,b)=>sum+b.vx*b.vx+b.vz*b.vz,0);
  world.quiet=energy<.35?world.quiet+dt:0;
  world.finished=world.time>1&&(world.quiet>1||world.time>=9);
}
