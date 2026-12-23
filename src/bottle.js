import {islandIdentity} from './identity.js';
import {currentRelative,ensureFamily} from './family.js';
import {weatherActive} from './weather.js';
// A letter in a bottle from the island you left, and its silhouette on the horizon: loose games become one archipelago.
export const ARCHIPELAGO_KEY='do-nothing-island-archipelago-v1';
export const BOTTLE_YEAR=30;
const ARCHIPELAGO_MAX=6,PROFILE=26;
const postHash=(a,b)=>{const n=Math.sin((a%9973)*12.9898+b*78.233)*43758.5453;return n-Math.floor(n);};
const SKYLINE={tree:30,'original-tree':46,forest:30,hut:26,house:36,townhouse:48,tower:74,manor:48,palace:88,'royal-palace':96,church:62,cathedral:74,monastery:40,lighthouse:78,windmill:56,factory:50,powerplant:52,carillon:56,watchtower:50,'tea-house':32,bandstand:32,'book-boat':22,'bee-garden':14,bathhouse:28,'fire-bell':52,allotment:18,'kite-field':10,turbine:70,statue:46,monument:46,fairground:46,museum:34,station:28,'science-center':40};
// What the neighbours may remember: a name, a face, a skyline. Small enough to keep for years.
export function rememberIsland(s){
 const id=islandIdentity(s),family=ensureFamily(s),person=currentRelative(s),land=s.land;
 const sides=land.map(t=>t.x-t.y),left=Math.min(...sides),width=Math.max(1,Math.max(...sides)-left),profile=Array(PROFILE).fill(0);
 for(const t of land){const i=Math.min(PROFILE-1,Math.floor((t.x-t.y-left)/width*PROFILE)),h=t.landform?(t.relief||55)*1.7:SKYLINE[t.building]||5;profile[i]=Math.max(profile[i],Math.round(Math.min(120,h)));}
 return{seed:s.seed,name:id.name,main:id.main,second:id.second,year:s.year,lastName:family.lastName,writer:person.name,trade:person.occupation,quirk:person.quirk,generations:family.generations.length,helped:s.interferences||0,ending:s.outcome?.title||null,profile};
}
const validNeighbour=r=>r&&Number.isInteger(r.seed)&&typeof r.name==='string'&&typeof r.writer==='string'&&typeof r.lastName==='string'&&Number.isInteger(r.year)&&Array.isArray(r.profile)&&r.profile.every(Number.isFinite);
export function readArchipelago(raw){
 try{const list=typeof raw==='string'?JSON.parse(raw):raw;return Array.isArray(list)?list.filter(validNeighbour).slice(0,ARCHIPELAGO_MAX):[];}catch{return [];}
}
export function addToArchipelago(list,s){
 if(s.year<40)return list;
 return[rememberIsland(s),...list.filter(r=>r.seed!==s.seed)].slice(0,ARCHIPELAGO_MAX);
}
// The newest island that is not this one becomes the neighbour across the water.
export function meetNeighbour(s,list){const found=list.find(r=>r.seed!==s.seed);if(found&&!s.neighbour)s.neighbour={...found,readYear:null};return s.neighbour||null;}
export function letterLines(n){
 const pick=(k,list)=>list[Math.floor(postHash(n.seed,k)*list.length)%list.length];
 return[
  'Beste nieuwe buren,',
  `Ik ben ${n.writer} ${n.lastName}, ${n.trade} op ${n.name}. Onze familie heeft al ${n.generations} generaties dezelfde sleutel.`,
  n.helped===0?'Vroeger keek er iemand met ons mee. Die deed nooit iets. Dat was precies genoeg.':n.helped<=10?'Vroeger keek er iemand met ons mee, die af en toe hielp. We hebben nooit bedankt. Bij dezen.':'Vroeger was er iemand die zich overal mee bemoeide. We missen het een beetje.',
  n.ending?'Ons verhaal is klaar. Het eiland weet dat niet en gaat gewoon door.':'Wij zijn nog lang niet klaar. Dat geeft niet, er kijkt nu niemand.',
  pick(5,['Een tip: zet de soep op vóór het feest begint, niet erna.','Een tip: geef de zee nooit gelijk. Ze onthoudt dat.','Een tip: laat altijd één boom staan. Jullie weten later wel waarom.','Een tip: als niemand weet wie het moet doen, wacht dan even. Vaak hoeft het niet.','Een tip: bouw de vergaderzaal klein. Dan gaan de mensen vanzelf weer naar buiten.']),
  'Bij helder weer kunnen jullie ons zien liggen. Wij zwaaien op zondag.'
 ];
}
export const bottleWaiting=s=>!!s.neighbour&&!s.neighbour.readYear&&s.year>=BOTTLE_YEAR&&!s.ending;
export function openBottle(s){
 if(!s.neighbour||s.neighbour.readYear)return false;
 s.neighbour.readYear=s.year;s.log(`Er spoelt een fles aan met een brief van ${s.neighbour.writer} van ${s.neighbour.name}. Niemand wist dat daar iemand woonde.`,'islet');
 s.collectionRecords??={};s.collectionRecords['moment:letter']??=s.year;return true;
}
// The bottle bobs along a bit of open coast on the near side, where nothing hides it.
function bottleSpot(r){
 const s=r.sim,key=`${s.seed}|${s.land.length}`;if(r.bottleKey===key&&s.tile(r.bottleTile?.x,r.bottleTile?.y)?.kind==='water')return r.bottleTile;
 let best=null,score=-Infinity;
 for(const t of s.tiles.values()){
  if(t.kind!=='water'||t.building||s.tile(t.x-1,t.y)?.kind!=='land'&&s.tile(t.x,t.y-1)?.kind!=='land')continue;
  if([[1,0],[0,1],[1,1]].some(([x,y])=>{const n=s.tile(t.x+x,t.y+y);return n&&(n.kind!=='water'||n.building);}))continue;
  const value=postHash(s.seed+t.x*7,t.y)+(t.x+t.y)*.05-Math.abs(t.x-t.y)*.12;if(value>score){score=value;best=t;}
 }
 r.bottleKey=key;r.bottleTile=best;return best;
}
export function bottlePoint(r){
 if(!bottleWaiting(r.sim))return null;const t=bottleSpot(r);if(!t)return null;const p=r.p(t.x,t.y),time=r.reduced?0:r.time;
 return{x:p.x+Math.sin(time*.35)*5,y:p.y-3+Math.sin(time*1.4)*1.2,tilt:Math.sin(time*.9)*.22};
}
// Small on the water, so the card above it can be tapped as well.
export function pickBottle(r,sx,sy,reach=20){
 const p=bottlePoint(r);if(!p)return false;const dx=sx-(r.origin.x+p.x*r.zoom),dy=sy-(r.origin.y+(p.y-3)*r.zoom);
 return Math.hypot(dx,dy)<Math.max(reach,9*r.zoom)||Math.abs(dx)<48&&dy<0&&dy>-14*r.zoom-36;
}
export function drawBottle(r){
 const p=bottlePoint(r);if(!p)return;const c=r.ctx,time=r.reduced?0:r.time;
 r.ellipse(p.x,p.y+1.2,5+Math.sin(time*1.4)*.6,1.7,'rgba(255,255,255,.4)');
 c.save();c.translate(p.x,p.y);c.rotate(-.5+p.tilt);c.scale(.8,.8);
 r.poly([[-3,2],[3,2],[3,-6],[1.4,-9],[1.4,-12],[-1.4,-12],[-1.4,-9],[-3,-6]],'#8fbda2dd','#5f8f77',.6);
 r.poly([[-1.9,1],[1.6,1],[1.6,-5],[-1.9,-5]],'#fbf6e2');r.line([[-1.2,-3.6],[1,-3.6]],'#a99b74',.5);r.line([[-1.2,-2],[.6,-2]],'#a99b74',.5);r.line([[-2.2,-5.4],[-2.2,.6]],'#e4f3e8',.7);
 r.poly([[-1.5,-12],[1.5,-12],[1.2,-14.2],[-1.2,-14.2]],'#b58b58');c.restore();
 // A glint now and then, so it catches the eye without shouting.
 const shine=r.reduced?.6:Math.max(0,Math.sin(time*1.1)-.72)/.28;if(shine>0){c.globalAlpha=shine;const x=p.x+2.6,y=p.y-6;r.poly([[x,y-2.6],[x+.6,y-.6],[x+2.6,y],[x+.6,y+.6],[x,y+2.6],[x-.6,y+.6],[x-2.6,y],[x-.6,y-.6]],'#fffdf0');c.globalAlpha=1;}
}
const FAR={width:56};
// Well out at sea: open water between here and there, and still in the picture on a phone. The island that waits for you
// lies up on the left, the one where people already live far to the right of it.
export function farPoint(r,side=1,width=FAR.width,height=16){
 const o=r.outline||{left:-300,right:300,top:-160,bottom:160},half=(o.right-o.left)/2,mid=(o.left+o.right)/2,fit=Math.max(.3,r.wide?.zoom||r.zoom),grown=r.wide?.grown??1,phone=r.width<600,home=r.p(-1,1),cx=home.x+(mid-home.x)*grown,cy=home.y-10+(((o.peak??o.top)+o.bottom)/2+25-home.y)*grown;
 // What the window shows with the whole island in view, below the bar at the top. Following somebody changes nothing here.
 const edge=side<0?cx-r.width*(phone?.54:.55)/fit+width*.6:cx+r.width*(phone?.46:.45)/fit-width*.6,bar=cy-(r.height*(phone?.54:.52)-(phone?96:62))/fit,above=o.top-bar;
 // Plenty of sea behind the island? Then there. Otherwise beside its shoulder, where the coast bends away.
 const tight=Math.max(0,Math.min(1,(height*2+34-above)/60)),share=(side<0?.62:.84)+tight*(side<0?.2:-.08),x=side<0?Math.max(edge,mid-half*share):Math.min(edge,mid+half*share);
 const inner=Math.max(0,Math.min(1,(Math.abs(x-mid)-width/2)/half)),coast=(o.top+o.bottom)/2-(o.bottom-o.top)/2*Math.sqrt(1-inner*inner),open=o.top-Math.max(58,Math.min(150,above*.6));
 const goal={x,y:open+(Math.min(coast-height-12,Math.max(open,bar+height+4))-open)*tight};
 // The coast grows in steps; the horizon follows slowly instead of jumping along.
 if(r.farAt?.seed!==r.sim.seed)r.farAt={seed:r.sim.seed};const at=r.farAt[side]&&!r.reduced?r.farAt[side]:r.farAt[side]={...goal};
 at.x+=(goal.x-at.x)*.01;at.y+=(goal.y-at.y)*.01;return at;
}
export function pickNeighbour(r,sx,sy){
 if(!r.sim.neighbour?.readYear||(r.neighbourShown||0)<.3)return false;const p=farPoint(r),x=sx-(r.origin.x+p.x*r.zoom),y=sy-(r.origin.y+(p.y-4)*r.zoom);return Math.abs(x)<Math.max(24,(FAR.width/2+6)*r.zoom)&&Math.abs(y)<Math.max(20,14*r.zoom);
}
// Seen from above like everything else, only tiny and pale with distance. Rain and fog take it away.
export function drawNeighbour(r){
 const n=r.sim.neighbour;if(!n?.readYear)return;
 const clear=r.sim.storm||weatherActive(r.sim)?0:1;r.neighbourShown=r.neighbourShown==null||r.reduced?clear:r.neighbourShown+(clear-r.neighbourShown)*.02;
 if(r.neighbourShown<.02)return;
 const c=r.ctx,p=farPoint(r),w=FAR.width,step=(w-10)/PROFILE,L=r.light||{},x0=p.x-w/2+5,winter=(L.winter||0)>.6,lift=i=>Math.sin((i+.5)/PROFILE*Math.PI);
 c.save();c.globalAlpha=r.neighbourShown*.92;
 r.ellipse(p.x,p.y+1.2,w*.62,7.4,'#d6e6e0');r.ellipse(p.x,p.y+.8,w*.52,5.6,'#cfd2bb');r.ellipse(p.x,p.y,w*.49,4.9,winter?'#dde5df':'#b7c9ad');
 const items=[];
 for(let i=0;i<PROFILE;i++){
  const h=n.profile[i]||0,x=x0+(i+.5)*step,y=p.y+(postHash(n.seed,i+40)-.5)*6.4*lift(i);
  if(h>96)items.push({x,y:p.y-2.6*lift(i),h:h*.13,kind:'hill'});
  else if(h>=24)items.push({x,y,h:Math.max(2.4,h*.055),kind:postHash(n.seed,i+80)<.26?'tree':'house',i});
 }
 items.sort((a,b)=>(b.kind==='hill')-(a.kind==='hill')||a.y-b.y);
 for(const it of items){
  const {x,y,h}=it;
  if(it.kind==='hill'){r.poly([[x-8,y],[x-.6,y-h],[x+8,y]],'#a3b7ae');r.poly([[x-2.2,y-h*.72],[x-.6,y-h],[x+1.4,y-h*.74],[x,y-h*.62]],'#e4ebe4');}
  else if(it.kind==='tree')r.poly([[x-1.3,y],[x,y-3.6],[x+1.3,y]],winter?'#b3c1b8':'#93ae95');
  else{r.poly([[x-1.2,y],[x+1.2,y],[x+1.2,y-h],[x-1.2,y-h]],'#dcd8c8');r.poly([[x-1.7,y-h],[x,y-h-1.7],[x+1.7,y-h]],it.i%5===0?n.main:['#b8948a','#93a3ae','#ab9f86'][it.i%3]);}
 }
 const flag=p.x+w*.3,top=p.y-9;r.line([[flag,p.y-1],[flag,top]],'#8fa79f',.5);const wave=r.reduced?0:Math.sin(r.time*2)*.4;r.poly([[flag,top],[flag+3.6,top+.6+wave],[flag,top+2]],n.main);
 // A thin band of haze over the water in front.
 r.ellipse(p.x-4,p.y+5.4,w*.5,1.1,'rgba(240,247,243,.55)');
 // By night a few of their windows are lit, and someone who waves gets an answer.
 const answer=r.waveAt!=null?r.time-r.waveAt:99,blink=answer<4.5&&Math.sin(answer*5)>0;
 if((L.darkness||0)>.3)for(const it of items)if(it.kind==='house'&&postHash(n.seed,it.i)<.5)r.litLamps?.push(...farLamp(r,it.x,it.y-it.h*.5));
 if(blink){r.ellipse(flag-6,p.y-5,4.6,3.4,'rgba(255,240,190,.6)');r.ellipse(flag-6,p.y-5,1.5,1.3,'#fff3c4');}
 c.restore();
}
function farLamp(r,x,y){const p=r.screenPoint(x,y);return p?[{x:p[0],y:p[1],baseY:1e9,scale:r.zoom*r.dpr*.24}]:[];}
