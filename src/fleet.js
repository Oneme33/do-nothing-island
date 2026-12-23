// The boats of the island. Every one belongs to a stretch of coast: it is pushed into the water there, sails out,
// fishes for a while and brings the catch home. Nobody ever turns up in the middle of the sea.
import {drawWake,drawNet} from './surf.js';
const fleetHash=(a,b=0)=>{const n=Math.sin(a*41.7+b*113.9)*24571.3;return n-Math.floor(n);};
const fleetEase=n=>{const u=Math.max(0,Math.min(1,n));return u*u*(3-2*u);};
const FLEET_SIDES=[[1,0],[0,1],[-1,0],[0,-1]],FLEET_HULLS=['#a6936c','#8f6f5a','#7f8f86','#a77c66','#6f7f95'];
const isSea=(s,x,y)=>{const n=s.tile(Math.round(x),Math.round(y));return !n||n.kind==='water';};
const wide=(s,x,y,d)=>isSea(s,x+d,y)&&isSea(s,x-d,y)&&isSea(s,x,y+d)&&isSea(s,x,y-d);
// Is there open water all the way along this line?
function clearWay(s,from,to){
 const long=Math.hypot(to.x-from.x,to.y-from.y),n=Math.max(2,Math.ceil(long*2.5));
 for(let i=0;i<=n;i++){const u=i/n,x=from.x+(to.x-from.x)*u,y=from.y+(to.y-from.y)*u;if(!(u*long<1.2?isSea(s,x,y):wide(s,x,y,.8)))return false;}
 return (s.islets?.list||[]).every(isle=>{if(!Number.isFinite(isle?.x))return true;const u=Math.max(0,Math.min(1,((isle.x-from.x)*(to.x-from.x)+(isle.y-from.y)*(to.y-from.y))/(long*long||1)));return Math.hypot(isle.x-from.x-(to.x-from.x)*u,isle.y-from.y-(to.y-from.y)*u)>2.3;});
}
// Where this boat lies, and where it fishes: straight out from its own coast.
function fishingTrip(s,berth,number,middle){
 const base=Math.atan2(berth.y-middle.y,berth.x-middle.x);
 for(const reach of [3.6+fleetHash(number,berth.x)*2.6,3])for(const turn of [0,.28,-.28,.56,-.56,.9,-.9,1.3,-1.3]){
  const a=base+turn+(fleetHash(number,berth.y+7)-.5)*.3,spot={x:berth.x+Math.cos(a)*reach,y:berth.y+Math.sin(a)*reach};
  if(clearWay(s,berth,spot))return spot;
 }
 return null;
}
function fleetPlan(r){
 const s=r.sim,docks=[...s.tiles.values()].filter(t=>t.kind==='water'&&(t.building==='dock'||t.building==='harbor')),middle={x:0,y:0};
 for(const t of s.land){middle.x+=t.x/s.land.length;middle.y+=t.y/s.land.length;}
 const ids=[];if(s.year>=12)ids.push({id:'beach',sail:true});if(s.era>=1)ids.push({id:'cove',sail:true,small:true});
 for(let i=0;i<Math.min(3,docks.length*2);i++)ids.push({id:`dock-${i}`,dock:i});
 return{docks,middle,ids};
}
function findBerth(r,plan,boat){
 const s=r.sim,taken=[...r.fleet.boats.values()].filter(b=>b!==boat&&b.berth).map(b=>b.berth),spots=[];
 if(boat.dock!=null)for(const d of plan.docks)for(const [x,y] of [[0,0],...FLEET_SIDES])spots.push({x:d.x+x,y:d.y+y,score:(x||y?1:0)+fleetHash(d.x+x,d.y+y+boat.number)});
 else for(const t of s.land){if(t.landform)continue;for(const [x,y] of FLEET_SIDES.slice(0,2))spots.push({x:t.x+x,y:t.y+y,land:{x:t.x,y:t.y},score:fleetHash(t.x*3+boat.number*17+s.seed%53,t.y*5+y)*6-(t.building==='beach'||t.natural?2:0)});}
 spots.sort((a,b)=>a.score-b.score);
 for(const spot of spots.slice(0,40)){
  const n=s.tile(spot.x,spot.y);if(n&&n.kind!=='water'||n?.building&&boat.dock==null||taken.some(b=>Math.hypot(b.x-spot.x,b.y-spot.y)<.9))continue;
  const to=fishingTrip(s,spot,boat.number,plan.middle);if(!to)continue;
  const shore=spot.land||FLEET_SIDES.map(([x,y])=>({x:spot.x+x,y:spot.y+y})).find(q=>s.tile(q.x,q.y)?.kind==='land')||spot;
  return{x:spot.x,y:spot.y,shore,to};
 }
 return null;
}
function badSailing(r){const s=r.sim,w=s.weather;return !!s.storm||!!(w&&s.year<=w.until&&['fog','snowstorm','thunder'].includes(w.kind));}
const dayAtSea=(r,boat)=>{const phase=r.light?.phase??.5;return phase>.25+boat.number*.012&&phase<.7-boat.number*.01&&!badSailing(r);};
const seaPlace=(r,b,at)=>r.p(b.berth.x+(b.berth.to.x-b.berth.x)*at,b.berth.y+(b.berth.to.y-b.berth.y)*at);
function moor(r,b,launch){b.at=0;b.state=launch?'launch':'home';b.wait=launch?3.4:3+fleetHash(b.number,b.trips)*7;b.seen=launch?0:b.seen;}
// Everybody goes back to the coast at once, for instance when the sea freezes over.
export function restFleet(r){for(const b of r.fleet?.boats.values()||[])if(b.berth)moor(r,b,false);r.fleetSpots=[];}
function sail(r,b,dt){
 const p=seaPlace(r,b,0),q=seaPlace(r,b,1),long=Math.hypot(q.x-p.x,q.y-p.y)||1,keen=!b.leaving&&dayAtSea(r,b);b.long=long;
 const rush=badSailing(r)?1.7:1,way=()=>Math.min(1,.16+Math.min(b.at,1-b.at)*long/26)*12.5*rush/long*dt;b.wait-=dt;b.speed=0;
 if(b.state==='launch'){if(b.wait<=0){b.state='home';b.wait=1.2;}}
 else if(b.state==='home'){if(keen&&b.wait<=0){b.state='out';b.trips++;}}
 else if(b.state==='out'){b.speed=way();b.at+=b.speed;if(b.at>=.995){b.at=1;b.state='fish';b.wait=24+fleetHash(b.number,b.trips+3)*20;}else if(!keen)b.state='back';}
 else if(b.state==='fish'){if(b.wait<=0||!keen)b.state='back';}
 else if(b.state==='back'){b.speed=way();b.at-=b.speed;if(b.at<=.005)moor(r,b,false);}
 b.pace=dt>0?Math.min(1,b.speed*long/dt/11):b.pace||0;
 const heading=q.x>=p.x?1:-1,wish=b.state==='back'?-heading:heading;b.side+=Math.max(-dt*1.9,Math.min(dt*1.9,wish-b.side));
 b.hoist+=Math.max(-dt*.55,Math.min(dt*.55,(b.state==='out'||b.state==='back'?1:0)-b.hoist));
}
function manageFleet(r){
 const s=r.sim,first=r.fleet?.sim!==s;if(first)r.fleet={sim:s,boats:new Map(),last:r.time,key:''};
 const f=r.fleet,dt=Math.max(0,Math.min(.25,r.time-f.last));f.last=r.time;
 const key=`${s.year}|${s.land.length}`;
 if(f.key!==key){
  f.key=key;const plan=fleetPlan(r);
  plan.ids.forEach((want,number)=>{
   let b=f.boats.get(want.id);if(!b){b={...want,number,at:0,state:'home',wait:0,seen:first?1:0,side:1,hoist:0,trips:0,speed:0,fresh:true};f.boats.set(want.id,b);}b.leaving=false;
   // The coast changes: a boat whose way got blocked looks for another place, but only from its berth or after it faded away.
   if(b.berth&&!clearWay(s,b.berth,b.berth.to))b.lost=true;
   if(!b.berth||b.lost&&(b.state==='home'||b.state==='launch')||b.lost&&b.seen<=0){
    const berth=findBerth(r,plan,b);b.lost=false;b.berth=berth;if(!berth)return;
    if(first&&dayAtSea(r,b)){const u=fleetHash(number,s.seed%97);b.state=u<.55?'fish':u<.8?'out':'back';b.at=b.state==='fish'?1:.25+u*.6;b.wait=8+u*24;b.hoist=b.state==='fish'?0:1;}
    else moor(r,b,!first);
    b.side=seaPlace(r,b,1).x>=seaPlace(r,b,0).x?1:-1;if(b.state==='back')b.side*=-1;
   }
  });
  for(const [id,b] of f.boats)if(!plan.ids.some(w=>w.id===id))b.leaving=true;
 }
 for(const [id,b] of f.boats){
  if(!b.berth){if(b.leaving)f.boats.delete(id);continue;}
  sail(r,b,dt);const away=b.lost&&b.state!=='home'||b.leaving&&b.state==='home';b.seen=Math.max(0,Math.min(1,b.seen+(away?-dt*.7:dt*.8)));
  if(b.leaving&&b.seen<=0)f.boats.delete(id);
 }
}
function boatHull(r,b,fishing){
 const c=r.ctx,k=b.small?.78:1,up=fleetEase(b.hoist);c.scale(k,k);r.ellipse(0,4,14,4,'#86b29c30');
 if(b.sail){
  r.poly([[-11,0],[10,-3],[5,5],[-6,5]],'#a6936c');r.poly([[-11,0],[-3,2],[10,-3],[2,-5]],'#d2c09a');r.line([[0,0],[0,-26]],'#8e9170',1);
  // The sail goes up when they leave, and comes down where the fish are.
  if(up>.03){const top=-2-22*up;r.poly([[1,top],[1,-2],[14*Math.min(1,.35+up),-6]],'#f3efcf');r.poly([[-1,top+2],[-10*Math.min(1,.35+up),-5],[-1,-2]],'#deddbb');}
  if(up<.97)r.ellipse(1,-3,6*(1-up),1.5,'#f3efcf');
 }else{
  const hull=FLEET_HULLS[b.number%FLEET_HULLS.length];r.poly([[-10,0],[9,-3],[5,4],[-6,4]],hull);r.poly([[-10,0],[-3,2],[9,-3],[2,-5]],'#d9c9a3');
  r.poly([[-3,-1],[2,-2.5],[2,-8],[-3,-6.5]],'#efe6cc');r.poly([[2,-2.5],[5,-3.5],[5,-9],[2,-8]],'#cfc4a6');r.line([[6,-3],[6,-15]],'#7e7a62',1);
 }
 // Whoever is aboard sits at the back; out there a line goes over the side.
 r.ellipse(-6,-3.4,1.7,2.4,['#c0714f','#5f86a0','#7d8f58','#a86f86','#c9a24e'][b.number%5]);r.ellipse(-6,-6.8,1.5,1.6,'#e8c29a');r.ellipse(-6,-8,2.2,.8,'#d9bf7d');
 if(fishing&&b.sail){const dip=r.reduced?0:Math.sin(r.time*1.1+b.number)*.7,bite=!r.reduced&&(r.time+b.number*5)%13<1.1;r.line([[-5,-4],[-16,-13+dip+(bite?2.4:0)]],'#7a6545',.8);r.line([[-16,-13+dip+(bite?2.4:0)],[-18,4]],'#f7fbf4bb',.5);r.ellipse(-18,4+(bite?1.4:dip*.5),1.2,1,'#d4543f');if(bite)r.ellipse(-18,5,4,1.3,'#f7fbf455');}
}
// Drawn among the houses, so a boat behind the island stays behind it.
export function drawFleet(r,swell=()=>0){
 r.fleetSpots=[];if(r.sim.ending&&!r.farewell)return;manageFleet(r);const t=r.reduced?0:r.time;
 for(const b of r.fleet.boats.values()){
  if(!b.berth)continue;if(r.reduced){b.at=dayAtSea(r,b)?1:0;b.seen=1;b.state=b.at?'fish':'home';b.hoist=0;b.side=1;}
  // Pushed off the beach: from the edge of the land into the water.
  const push=b.state==='launch'?fleetEase(1-b.wait/3.4):1,drift=b.state==='fish'?1:0,berth=seaPlace(r,b,b.at),dry=r.p(b.berth.shore.x+(b.berth.x-b.berth.shore.x)*.45,b.berth.shore.y+(b.berth.y-b.berth.shore.y)*.45);
  const x=dry.x+(berth.x-dry.x)*push+(b.dock!=null&&b.at<.12?9*(1-b.at/.12):0)+Math.sin(t*.21+b.number*2)*5*drift,flat=dry.y+(berth.y-dry.y)*push,y=flat+Math.sin(t*1.1+b.number)*.7*push+swell(r,x,flat);
  if(b.state!=='launch')r.fleetSpots.push({x,y});const fishing=b.state==='fish';
  r.enqueueActor(flat+(b.at<.1?9:3),()=>{
   const c=r.ctx,side=Math.abs(b.side)<.22?(b.side<0?-.22:.22):b.side;c.save();c.globalAlpha*=fleetEase(b.seen);if(!r.reduced)drawWake(r,{x,y,side:b.side>=0?1:-1,speed:b.pace||0});
   c.save();c.translate(x,y);if(!r.reduced)c.rotate((Math.sin(t*1.3+b.number*2)*.05+swell(r,x+9,y)*.035)*push);c.scale(side,1);boatHull(r,b,fishing);c.restore();
   if(b.state==='launch'&&push<.97&&!r.reduced)r.lifesize(x-b.side*11,y+3,()=>r.person(x-b.side*11,y+3,'#c0714f',2,true));
   if(fishing&&!b.sail&&!r.reduced){c.save();c.translate(x,y);c.scale(b.side<0?-1:1,1);drawNet(r,0,0,b.number);c.restore();}
   // Where fish come aboard, gulls are never far.
   if(fishing&&!b.sail){c.strokeStyle='#7d9785aa';c.lineWidth=.8;for(let g=0;g<2;g++){const a=t*.9+g*Math.PI+b.number,gx=x+Math.cos(a)*14,gy=y-26+Math.sin(a)*4,wing=1.5+Math.sin(t*6+g);c.beginPath();c.moveTo(gx-3.5,gy-wing);c.quadraticCurveTo(gx-1,gy-wing,gx,gy);c.quadraticCurveTo(gx+1,gy-wing,gx+3.5,gy-wing);c.stroke();}}
   c.restore();
  });
 }
}
