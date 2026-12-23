// Life on the water is drawn only: fish jump, dolphins pass, and sometimes a whale says hello. The boats live in fleet.js.
import {drawWhale} from './whale.js';
import {drawDolphins} from './surf.js';
const seaHash=(a,b=0)=>{const n=Math.sin(a*12.9898+b*78.233)*43758.5453;return n-Math.floor(n);};
let seaCache={key:'',coast:[],docks:[],center:{x:0,y:0},radius:200};
function seaLayout(r){
 const s=r.sim,key=`${s.seed}|${s.year}|${s.land.length}`;
 if(seaCache.key===key)return seaCache;
 const coast=[],docks=[];let sx=0,sy=0,n=0,radius=0;
 for(const t of s.tiles.values()){
  if(t.kind==='land'){const p=r.p(t.x,t.y);sx+=p.x;sy+=p.y;n++;}
  if(t.kind==='water'&&(t.building==='dock'||t.building==='harbor'))docks.push(t);
  else if(t.kind==='water'&&!t.building&&[[1,0],[-1,0],[0,1],[0,-1]].some(([dx,dy])=>s.tile(t.x+dx,t.y+dy)?.kind==='land'))coast.push(t);
 }
 const center={x:n?sx/n:0,y:n?sy/n:0};
 for(const t of s.land){const p=r.p(t.x,t.y);radius=Math.max(radius,Math.hypot(p.x-center.x,(p.y-center.y)*2));}
 seaCache={key,coast,docks,center,radius:radius||200};
 return seaCache;
}
export function drawSeaLife(r){
 const s=r.sim;if(s.ending)return;
 const c=r.ctx,layout=seaLayout(r),time=r.reduced?0:r.time;layout.boats=r.fleetSpots||[];
 if(r.reduced||!layout.coast.length)return;
 // A few fish jump near the shore; each takes its own turn.
 for(let i=0;i<4;i++){
  const period=7+i*1.3,cycle=Math.floor((time+i*2.1)/period),phase=((time+i*2.1)%period)/period;
  const spot=layout.coast[Math.floor(seaHash(cycle,i+9)*layout.coast.length)],p=r.p(spot.x,spot.y);
  const ox=(seaHash(cycle,i)-.5)*30+p.x,oy=(seaHash(i,cycle)-.5)*10+p.y+6;
  if(phase<.12){const f=phase/.12;c.save();c.translate(ox-8+f*16,oy-Math.sin(f*Math.PI)*12);c.rotate((f-.5)*1.6);r.ellipse(0,0,3.2,1.3,'#c9d3cf');r.poly([[-3,0],[-5.5,-1.6],[-5.5,1.6]],'#b4c0bc');c.restore();}
  else if(phase<.24){const f=(phase-.12)/.12;c.strokeStyle=`rgba(244,248,240,${(1-f)*.8})`;c.lineWidth=.8;c.beginPath();c.ellipse(ox+8,oy,2+f*7,1+f*3,0,0,Math.PI*2);c.stroke();}
 }
 drawDolphins(r);
 drawWhale(r,layout);
}
