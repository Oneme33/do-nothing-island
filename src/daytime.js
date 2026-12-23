// A day you can feel: mist at dawn, long shadows, a busy market, and windows that go out one by one.
const timeHash=(a,b)=>{const n=Math.sin(a*41.3+b*173.9)*15731.7;return n-Math.floor(n);};
const ease=(a,b,v)=>{const f=Math.max(0,Math.min(1,(v-a)/(b-a)));return f*f*(3-2*f);};
export const mistAt=phase=>ease(.235,.29,phase)*(1-ease(.35,.43,phase));
// How many windows have gone dark: none at dusk, nearly all in the small hours, and early risers before sunrise.
export function lateHoursAt(phase){
 if(phase>.6)return ease(.8,1,phase)*.44;
 if(phase<.14)return .44+ease(0,.12,phase)*.14;
 return .58-ease(.17,.27,phase)*.3;
}
// How much of the town is out on the street.
export const streetLife=phase=>Math.max(.28,ease(.2,.32,phase)*(1-ease(.74,.95,phase)*.72));
// One home where the light never goes out. Every night it is somebody else.
export function awakeHome(r){
 const s=r.sim,night=Math.floor((r.dayClock||0)/150+.5);if(r.awakeSim===s&&r.awakeNight===night&&r.awakeTile?.building)return r.awakeTile;
 const homes=s.houses.filter(t=>['hut','house','townhouse'].includes(t.building)&&!t.fire&&s.tile(t.x+1,t.y+1)&&!['townhouse','house','tower','palace','factory'].includes(s.tile(t.x+1,t.y+1).building)&&!s.tile(t.x+1,t.y+1).landform);
 r.awakeSim=s;r.awakeNight=night;r.awakeTile=homes.length?homes[Math.floor(timeHash(night,s.seed%997)*homes.length)]:null;return r.awakeTile;
}
const SHADE={tree:26,'original-tree':46,forest:20,hut:22,house:32,townhouse:46,tower:66,manor:44,palace:60,'royal-palace':80,church:52,cathedral:64,lighthouse:70,windmill:46,factory:44,powerplant:46,warehouse:32,statue:36,monument:36,school:24,library:24,museum:28,carillon:44,watchtower:42,'tea-house':32,bandstand:32,'book-boat':22,bathhouse:28,'fire-bell':52,allotment:18,turbine:46,monastery:26};
// Everything throws one flat shadow: to the left in the morning, to the right in the evening, short at noon.
export function drawLongShadows(r){
 const L=r.light||{};if(r.reduced&&!L.phase||L.darkness>.35||r.sim.storm)return;const sun=-Math.cos(Math.PI*2*L.phase);if(sun<=0)return;
 const morning=L.phase<.5,length=Math.min(1.15,.3/Math.max(.2,sun)-.22)*(1-(L.darkness||0)*2);if(length<=.09)return;
 const c=r.ctx,dx=morning?-1:1,dy=morning?.42:.3;c.beginPath();
 for(const t of r.visibleTiles||[]){
  if(t.kind!=='land')continue;const h=t.landform?(t.relief||55)*1.35:SHADE[t.building];if(!h||t.buildSite)continue;
  const p=r.p(t.x,t.y),w=t.landform?24:t.building==='tree'?6:10,x=p.x,y=p.y+(t.landform?2:-3),l=h*length*.92,ex=dx*l,ey=dy*l;
  // The footprint, stretched along the ground; wound the same way so overlapping shadows never get darker.
  const a=[[x-w,y],[x,y-w/2],[x+w,y],[x,y+w/2]],b=a.map(([u,v])=>[u*.35+x*.65+ex+(u-x)*.35,v*.35+y*.65+ey+(v-y)*.35]);
  const hull=morning?[a[1],a[2],a[3],b[3],b[0],b[1]]:[a[3],a[0],a[1],b[1],b[2],b[3]];
  hull.forEach(([u,v],i)=>i?c.lineTo(u,v):c.moveTo(u,v));c.closePath();
 }
 c.fillStyle=`rgba(48,66,62,${(.13*Math.min(1,length*2.2)).toFixed(3)})`;c.fill('nonzero');
}
// Thin sheets of mist lie on the water at dawn and drift off once the sun is up.
export function drawMorningMist(r){
 const phase=r.light?.phase??.5,thick=r.mood?.mist||0,amount=Math.max(mistAt(phase),thick*1.5);if(amount<.02||r.sim.storm||!r.outline)return;
 const c=r.ctx,o=r.outline,t=r.reduced?0:r.time,w=o.right-o.left,h=(o.bottom??o.top+w/2)-o.top,cx=(o.left+o.right)/2,cy=o.top+h/2;c.beginPath();
 for(let i=0;i<13;i++){
  const a=i/13*Math.PI*2+.3,out=1.02+timeHash(i,3)*.16,x=cx+Math.cos(a)*w*.5*out+Math.sin(t*.05+i*2)*16+(phase-.3)*160*(i%2?1:-1),y=cy+Math.sin(a)*h*.5*out;
  for(let k=0;k<3;k++){const rx=(46+timeHash(i,k)*40)*(k===1?1.25:.8),ry=3.6+timeHash(k,i)*3.4,ex=x+(k-1)*38,ey=y+(k-1)*3.4*(i%2?1:-1);c.moveTo(ex+rx,ey);c.ellipse(ex,ey,rx,ry,0,0,Math.PI*2);}
 }
 c.fillStyle=`rgba(246,248,243,${(.42*amount).toFixed(3)})`;c.fill('nonzero');
 if(thick<.02)return;
 // Once in a few centuries it lies over the whole village, in flat banks that drift past the roofs.
 c.save();c.setTransform(r.dpr,0,0,r.dpr,0,0);c.fillStyle=`rgba(238,242,238,${(.34*thick).toFixed(3)})`;c.fillRect(0,0,r.width,r.height);c.restore();
 for(const layer of [0,1]){c.beginPath();for(let i=layer;i<26;i+=2){const x=cx+((timeHash(i,11)+t*.004*(layer?1:-1)+9)%1-.5)*w*1.05,y=o.top-26+(i+.5)/26*(h+30),rx=(60+timeHash(i,13)*70)*(1+w/1600),ry=8+timeHash(i,17)*7;for(const [dx,dy,k] of [[0,0,1],[-.62,4,.6],[.58,-4,.66]]){const ex=x+dx*rx,ey=y+dy;c.moveTo(ex+rx*k,ey);c.ellipse(ex,ey,rx*k,ry*k,0,0,Math.PI*2);}}c.fillStyle=`rgba(247,249,245,${(.5*thick).toFixed(3)})`;c.fill('nonzero');}
}
const STALLS=new Set(['market','shop','bakery','cafe']);
// Shoppers and talkers around the shops, most of them around noon.
export function drawBustle(r,folk){
 const phase=r.light?.phase??.5,busy=ease(.33,.45,phase)*(1-ease(.6,.72,phase)),s=r.sim;if(busy<.05||s.storm||s.population<14)return;
 let left=Math.round(Math.min(r.width<700?10:18,s.population/7)*busy);
 for(const t of r.visibleTiles||[]){
  if(left<=0)break;if(!STALLS.has(t.building)||t.fire||t.buildSite)continue;
  const p=r.p(t.x,t.y),n=Math.min(left,t.building==='market'?5:2);left-=n;
  for(let i=0;i<n;i++){
   const id=200+(t.x*31+t.y*17+i*7&63),x=p.x-13+i*(t.building==='market'?7.5:9)+timeHash(id,i)*3,y=p.y+8.5+timeHash(i,id)*2.4+Math.abs(i-2)*-.7;
   r.enqueueActor(y+3,()=>folk(x,y,id,i%2===0));
   // Two people, one opinion: now and then a tiny speech mark.
   if(!r.reduced&&i%2===0&&Math.sin(r.time*.7+id)>.72)r.enqueueActor(y+4,()=>{r.ellipse(x+3,y-17,3.3,2.2,'#fffdf2');r.poly([[x+1.2,y-15.6],[x+3,y-15.4],[x+.8,y-13.4]],'#fffdf2');for(const d of [-1.3,0,1.3])r.ellipse(x+3+d,y-17,.4,.4,'#8c9a78');});
  }
 }
}
