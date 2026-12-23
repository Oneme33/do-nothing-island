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
const FAR={width:132};
// In the open water up on the left: beside the top of the coast, and on a phone close enough to stay in the picture.
function farPoint(r){
 const o=r.outline||{left:-300,right:300,top:-160},half=(o.right-o.left)/2,room=r.width/2/Math.max(.3,r.fitZoom||r.zoom)-FAR.width*.62,x=Math.min(half*.56,Math.max(40,room));
 return{x:(o.left+o.right)/2-x,y:o.top-26-Math.max(0,.45-x/Math.max(1,half))*70};
}
export function pickNeighbour(r,sx,sy){
 if(!r.sim.neighbour?.readYear||(r.neighbourShown||0)<.3)return false;const p=farPoint(r),x=(sx-r.origin.x)/r.zoom-p.x,y=(sy-r.origin.y)/r.zoom-p.y;return Math.abs(x)<FAR.width/2+8&&y>-46&&y<14;
}
// Far away and pale: one flat shape in the colour of the haze. Rain and fog take it away.
export function drawNeighbour(r){
 const n=r.sim.neighbour;if(!n?.readYear)return;
 const clear=r.sim.storm||weatherActive(r.sim)?0:1;r.neighbourShown=r.neighbourShown==null||r.reduced?clear:r.neighbourShown+(clear-r.neighbourShown)*.02;
 if(r.neighbourShown<.02)return;
 const c=r.ctx,p=farPoint(r),w=FAR.width,step=w/PROFILE,L=r.light||{},x0=p.x-w/2,edge=i=>Math.min(1,Math.min(i,PROFILE-1-i)/3.2);
 c.save();c.globalAlpha=r.neighbourShown;
 r.ellipse(p.x,p.y+3,w*.6,6,'#d9e8e2');
 const points=[[x0-7,p.y+2]];n.profile.slice(0,PROFILE).forEach((h,i)=>{const y=p.y-3-h*.3*edge(i);points.push([x0+i*step,y+(h>60?3:1)],[x0+(i+.5)*step,y],[x0+(i+1)*step,y+(h>60?3:1)]);});points.push([x0+w+7,p.y+2],[p.x+w*.3,p.y+5],[p.x-w*.3,p.y+5]);
 r.poly(points,'#b3ccc6');r.poly([[x0-7,p.y+2],[x0+w+7,p.y+2],[p.x+w*.3,p.y+5],[p.x-w*.3,p.y+5]],'#c6d9d0');
 const flag=x0+w*.62,top=p.y-34;r.line([[flag,p.y-8],[flag,top]],'#9fb7b0',.9);const wave=r.reduced?0:Math.sin(r.time*2)*1.2;r.poly([[flag,top],[flag+10,top+1.5+wave],[flag,top+5.5]],n.main);
 // By night a few of their windows are lit, and someone who waves gets an answer.
 const answer=r.waveAt!=null?r.time-r.waveAt:99,blink=answer<4.5&&Math.sin(answer*5)>0;
 for(let i=2;i<PROFILE-2;i++){const h=n.profile[i]||0;if(h<24||postHash(n.seed,i)>.55)continue;const x=x0+(i+.5)*step,y=p.y-4-h*.14;if((L.darkness||0)>.3)r.litLamps?.push(...farLamp(r,x,y));}
 if(blink){r.ellipse(flag-14,p.y-15,7,5,'rgba(255,240,190,.55)');r.ellipse(flag-14,p.y-15,2.6,2.2,'#fff3c4');}
 c.restore();
}
function farLamp(r,x,y){const p=r.screenPoint(x,y);return p?[{x:p[0],y:p[1],baseY:1e9,scale:r.zoom*r.dpr*.55}]:[];}
