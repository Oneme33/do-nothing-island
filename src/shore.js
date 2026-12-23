// A coast that is not ruled with a pencil: rounded corners, reeds, a sandbank and a small jetty. Flat pastels only.
const shoreHash=(a,b)=>{const n=Math.sin(a*71.9+b*217.3)*28411.7;return n-Math.floor(n);};
const SIDES=[[1,0],[-1,0],[0,1],[0,-1]];
// Beyond the edge of the map there is simply more sea.
export const openSea=n=>!n||n.kind==='water';
export const onShore=(s,t)=>t.kind==='land'&&SIDES.some(([x,y])=>openSea(s.tile(t.x+x,t.y+y)));
// Two bands of shallow water around everything that is not sea, each one flat colour.
export function drawShallowWater(r){
 const s=r.sim,first=new Map(),second=new Map();
 for(const t of s.tiles.values())if(t.kind!=='water')for(const [x,y] of SIDES){const n=s.tile(t.x+x,t.y+y);if(openSea(n))first.set(`${t.x+x},${t.y+y}`,n||{x:t.x+x,y:t.y+y});}
 for(const t of first.values())for(const [x,y] of SIDES){const id=`${t.x+x},${t.y+y}`,n=s.tile(t.x+x,t.y+y);if(openSea(n)&&!first.has(id))second.set(id,n||{x:t.x+x,y:t.y+y});}
 const c=r.ctx,band=(tiles,rx,color)=>{c.beginPath();for(const t of tiles){const p=r.p(t.x,t.y);c.moveTo(p.x+rx,p.y);c.ellipse(p.x,p.y,rx,rx/2,0,0,Math.PI*2);}c.fillStyle=color;c.fill('nonzero');};
 band([...second.values(),...first.values()],33,'#c3dbd2');band(first.values(),30,'#bdd8cc');
 for(const t of s.tiles.values())if(t.rift&&t.kind==='water'){const p=r.p(t.x,t.y);r.diamond(p.x,p.y,23.8,12,'#708c87');r.line([[p.x-15,p.y],[p.x,p.y+7],[p.x+15,p.y]],'#716e5e',2);}
}
// Which corners of a plot stick out into the sea, and may be rounded off: back, right, front, left.
export function roundCorners(s,t){
 const sea=(x,y)=>openSea(s.tile(t.x+x,t.y+y)),back=sea(0,-1),right=sea(1,0),front=sea(0,1),left=sea(-1,0);
 return[back&&left,back&&right,right&&front&&!(t.road&&t.roadLinks?.length),front&&left];
}
// The outline of a plot, with its outer corners cut soft.
export function plotOutline(x,y,w,h,corners,cut=.42){
 const pts=[[x,y-h],[x+w,y],[x,y+h],[x-w,y]],out=[];
 pts.forEach((p,i)=>{if(!corners[i]){out.push(p);return;}const a=pts[(i+3)%4],b=pts[(i+1)%4],from=[p[0]+(a[0]-p[0])*cut,p[1]+(a[1]-p[1])*cut],to=[p[0]+(b[0]-p[0])*cut,p[1]+(b[1]-p[1])*cut];
  for(const u of [0,.2,.4,.6,.8,1]){const v=1-u;out.push([v*v*from[0]+2*v*u*p[0]+u*u*to[0],v*v*from[1]+2*v*u*p[1]+u*u*to[1]]);}});
 return out;
}
// Reeds stand with their feet in the water on quiet stretches; old posts mark ground that was given back.
export function drawReeds(r,t){
 const s=r.sim;if(t.building==='beach'||t.landform||['harbor','dock','warehouse'].includes(t.building))return;
 [[1,0,11.5,5.75],[0,1,-11.5,5.75]].forEach(([dx,dy,mx,my],i)=>{
  const n=s.tile(t.x+dx,t.y+dy);if(!openSea(n)||n?.building||shoreHash(t.x*3+i,t.y*5+s.seed%23)>.34)return;
  const p=r.p(t.x,t.y),winter=(r.light?.winter||0)>.6,stem=winter?'#b9ad86':(r.light?.autumn||0)>.5?'#b39a5c':'#86a062',x=p.x+mx*1.28,y=p.y+my*1.28+3.5;
  r.ellipse(x,y+1.4,9,2.6,'#cfe2d6');
  for(let k=0;k<8;k++){const h=shoreHash(k+t.x,t.y*7+i),u=(k-3.5)*2,sx=x+u*(dx?1:-1)*.95,sy=y-u*.42+(h-.5)*2.4,top=5+h*4.5,bend=(h-.5)*3;r.line([[sx,sy],[sx+bend,sy-top]],stem,.9);if(k%3===1)r.line([[sx+bend*.8,sy-top+.4],[sx+bend,sy-top-2.4]],'#8a6242',1.6);}
 });
}
export function drawOldPosts(r,t){
 const p=r.p(t.x,t.y);if(shoreHash(t.x,t.y)<.35)return;
 for(let i=0;i<4;i++){const u=i/3-.5,x=p.x+u*24,y=p.y+u*12+(shoreHash(i,t.x)-.5)*2,h=3.4+shoreHash(t.y,i)*3.4;r.ellipse(x,y+.6,2.6,1,'#d6e6de');r.line([[x,y],[x+(shoreHash(i,t.y)-.5)*1.4,y-h]],'#9a8c70',1.5);}
}
// A quiet front-coast tile that keeps its jetty as long as nobody builds there; and one spot for a sandbank further out.
export function coastExtras(r){
 const s=r.sim,key=`${s.seed}|${s.land.length}|${Math.floor(s.year/12)}`;if(r.extrasKey===key&&r.extrasSim===s)return r.extras;
 const free=(x,y)=>{const n=s.tile(x,y);return openSea(n)&&!n?.building&&!n?.abandonedYear;},docks=[...s.tiles.values()].filter(t=>['dock','harbor','warehouse'].includes(t.building));
 let jetty=null,best=-1,bank=null,far=-1;
 for(const t of s.land){
  if(t.landform||t.reservedFor||['harbor','dock','warehouse','lighthouse','beach','airfield','spaceport','pool'].includes(t.building))continue;
  for(const [dx,dy] of [[1,0],[0,1]]){
   if(![1,2,3].every(k=>free(t.x+dx*k,t.y+dy*k)&&free(t.x+dx*k+dy,t.y+dy*k+dx)))continue;
   const away=Math.min(9,...docks.map(d=>Math.hypot(d.x-t.x,d.y-t.y))),score=shoreHash(t.x+s.seed%41,t.y)+away*.12;if(away>3&&score>best){best=score;jetty={x:t.x,y:t.y,dx,dy};}
  }
 }
 for(const t of s.land)for(const [dx,dy] of [[1,0],[0,1],[1,1]]){const x=t.x+dx*4,y=t.y+dy*4;if(![[0,0],[1,0],[0,1],[-1,0],[0,-1],[1,1],[-1,-1]].every(([a,b])=>free(x+a,y+b)))continue;const score=shoreHash(x+s.seed%67,y*3)+(jetty?Math.min(1,Math.hypot(x-jetty.x,y-jetty.y)*.1):0);if(score>far){far=score;bank={x,y};}}
 r.extrasKey=key;r.extrasSim=s;return r.extras={jetty:s.year>=80?jetty:null,bank};
}
export function drawCoastExtras(r){
 const {jetty,bank}=coastExtras(r),t=r.reduced?0:r.time,L=r.light||{};
 if(bank){
  // It comes and goes a little with the tide, and always has visitors.
  const p=r.p(bank.x,bank.y),tide=.92+Math.sin(t*.11)*.08;r.enqueueActor(p.y-8,()=>{r.ellipse(p.x,p.y+1,34*tide,12*tide,'#c9dfd4');r.ellipse(p.x-3,p.y,25*tide,7.6*tide,'#e4dab0');r.ellipse(p.x+9,p.y-1.4,14*tide,4.4*tide,'#ece4c1');
   for(let i=0;i<4;i++){const x=p.x-15+i*8.4+shoreHash(i,bank.x)*4,y=p.y-1+(i%2)*2.6,peck=!r.reduced&&Math.sin(t*1.3+i*2.2)>.75;r.line([[x,y],[x,y-2]],'#c98f55',.5);r.ellipse(x,y-3.1,2.1,1.2,'#fbfaf5');r.ellipse(x-.8,y-3.3,1.4,.7,'#b9c2c4');r.ellipse(x+1.8,peck?y-1.6:y-4.4,.9,.8,'#fbfaf5');r.line([[x+2.5,peck?y-1.2:y-4.3],[x+3.5,peck?y-.6:y-4.1]],'#d9a545',.6);}});
 }
 if(jetty){
  const {dx,dy}=jetty,at=(u,v,h=0)=>{const p=r.p(jetty.x+dx*u+dy*v,jetty.y+dy*u+dx*v,h);return[p.x,p.y];},p=r.p(jetty.x,jetty.y),bob=Math.sin(t*1.1)*.8;
  r.enqueueActor(p.y+6,()=>{
   for(const u of [.75,1.15,1.55])for(const v of [-.13,.13]){const [x,y]=at(u,v);r.line([[x,y+3],[x,y-3]],'#7d6a50',1.3);}
   r.poly([at(.46,-.13,2),at(1.62,-.13,2),at(1.62,.13,2),at(.46,.13,2)],'#b89a70');r.poly([at(.46,dx?.13:-.13,2),at(1.62,dx?.13:-.13,2),at(1.62,dx?.13:-.13,.4),at(.46,dx?.13:-.13,.4)],'#917753');for(let i=1;i<7;i++)r.line([at(.46+i*.166,-.13,2),at(.46+i*.166,.13,2)],'#9d825b',.5);
   // The rowing boat, tied up and in no hurry.
   const [bx,by]=at(1.25,.42);r.ellipse(bx,by+bob+1.5,9,3,'#d9e8e2');r.poly([[bx-8,by-2+bob],[bx-4.5,by+1.8+bob],[bx+5,by+1.8+bob],[bx+9,by-2.6+bob]],'#a9684f');r.poly([[bx-8,by-2+bob],[bx+9,by-2.6+bob],[bx+5,by-.6+bob],[bx-4.6,by-.2+bob]],'#7c4a38');r.line([[bx-1,by-1.8+bob],[bx+1.6,by-.6+bob]],'#c7a87c',1.4);r.line([at(1.2,.13,2),[bx-7,by-2+bob]],'#8c7a5c',.4);
   // Someone fishes there by day. Nothing has bitten so far.
   if((L.darkness||0)<.5&&!r.sim.storm){const [x,y]=at(1.5,0,2),side=dx?1:-1;r.lifesize(x,y,()=>{r.person(x,y,'#7a8d6b',2);r.ellipse(x,y-11.4,3.4,1.2,'#d9bf7d');r.ellipse(x,y-12.2,1.8,1.2,'#e5cf94');const tip=[x+side*13,y-13+Math.sin(t*.8)*.5];r.line([[x+side*2,y-5],tip],'#7a5f41',.7);r.line([tip,[tip[0]+side*2,y+6+bob]],'#ffffffaa',.4);r.ellipse(tip[0]+side*2,y+6+bob,1.1,.8,'#d4644f');});}
  });
 }
}
