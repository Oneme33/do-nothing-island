// Every century leaves one thing to remember, and every island remembers other things. Seeded, so the simulation's own luck stays untouched.
import {MEDIEVAL,ensureMedieval} from './medieval.js';
import {isPasture} from './fields.js';
import {guestStage,drawPassing} from './whale.js';
const ageHash=(seed,a,b=0)=>{let x=(seed^Math.imul(a+53,0x2545f491)^Math.imul(b+17,0x9e3779b1))>>>0;x=Math.imul(x^(x>>>15),0x85ebca6b);x^=x>>>13;return(x>>>0)/4294967296;};
export const CENTURY_YEARS=18;
export const CENTURY_MOMENTS=[
 {id:'frozen-sea',from:200,where:'sea',sound:'chime',label:'De zee is bevroren!',title:'De winter dat de zee bevroor',text:'De zee bevriest. De vissers zetten hun stoel op het ijs en noemen het vergaderen.',hint:'Heel soms kun je om het eiland heen lopen.'},
 {id:'lost-whale',from:200,where:'sea',sound:'whoosh',label:'Een verdwaalde walvis!',title:'Het jaar van de verdwaalde walvis',text:'Een verdwaalde walvis blijft voor de kust liggen. Iedereen wijst de weg, allemaal een andere kant op.',hint:'Iemand heel groots vraagt een keer de weg.'},
 {id:'cheese-quarrel',from:200,where:'open',sound:'fanfare',label:'De grote kaasruzie',title:'De grote kaasruzie',text:'De grote kaasruzie: hoort een kaas rond of vierkant te zijn? Er loopt een krijtstreep dwars door het dorp. Niemand weet meer wie er won, maar de kaas is op.',hint:'Rond of vierkant? Daar moet een eiland ooit uit komen.'},
 {id:'no-lanterns',from:1250,to:1880,where:'square',sound:'chime',label:'Geen lantaarn aan',title:'De nacht zonder lantaarns',text:'Alle lantaarnolie is opgegaan aan pannenkoeken. Het eiland is een nacht lang donker, en iedereen ziet ineens hoeveel sterren er zijn.',hint:'Het mooiste licht zie je pas als de rest uitgaat.'},
 {id:'geese',from:200,where:'road',sound:'chime',label:'Ganzen hebben voorrang',title:'De ganzen hebben voorrang',text:'Honderd ganzen lopen dwars door het dorp. Het duurt de hele middag. Niemand durft er iets van te zeggen.',hint:'Sommige optochten hebben geen vergunning.'},
 {id:'long-table',from:200,where:'road',sound:'fanfare',label:'Eén lange tafel',title:'Eén lange tafel',text:'Het hele eiland eet aan één tafel. Het zout doet er twee dagen over om aan de andere kant te komen.',hint:'Er is een maaltijd waarbij niemand in de keuken zit.'},
 {id:'pumpkin',from:200,where:'field',sound:'chime',label:'Wat een pompoen!',title:'De pompoen die een huis werd',text:'Er groeit een pompoen zo groot als een huis. Zonde om op te eten, dus er gaat iemand in wonen. Binnen is het een beetje vochtig.',hint:'Niet elk huis wordt gebouwd. Eentje groeide.'},
 {id:'elephant',from:300,where:'coast',sound:'fanfare',label:'Een olifant!',title:'De olifant die niemand had besteld',text:'Een schip zet een olifant af en vaart snel weer weg. Niemand had hem besteld. Hij krijgt de beste plek aan het water.',hint:'Een bezorging zonder afzender, en erg zwaar.'},
 {id:'fog',from:200,where:'square',sound:'whoosh',label:'De grote mist',title:'De grote mist',text:'De mist is zo dik dat iedereen het verkeerde huis binnenloopt. Twee gezinnen vinden het zo gezellig dat ze ruilen.',hint:'Een dag waarop elk huis het juiste kan zijn.'},
 {id:'comet',from:200,where:'square',sound:'chime',label:'Een staartster!',title:'De staartster',text:'Een staartster staat nachtenlang boven het eiland. De geleerden zeggen dat het niets betekent. Ze zeggen het wel heel vaak.',hint:'Iets met een staart, maar geen kat.'},
 {id:'tubs',from:1880,where:'sea',sound:'fanfare',label:'De badkuipenrace!',title:'De badkuipenrace',text:'De eerste badkuipenrace over zee. Kuip drie wint, kuip twee is nog onderweg en kuip één had aan de stop moeten denken.',hint:'Een wedstrijd die in de badkamer begon.'},
 {id:'no-screens',from:2000,where:'open',sound:'chime',label:'Een dag zonder scherm',title:'De dag zonder scherm',text:'Alle schermen vallen een dag uit. Mensen kijken omhoog en ontdekken dat er een berg staat.',hint:'Later, als iedereen omlaag kijkt, gaat er iets uit.'},
 {id:'nothing-day',from:200,where:'open',sound:'chime',label:'Niemand doet iets',title:'De dag dat niemand iets deed',text:'Een hele dag doet niemand op het eiland iets. Het bevalt zo goed dat er een commissie voor komt. De commissie doet ook niets.',hint:'Het eiland kijkt de kunst van je af.'},
 {id:'long-scarf',from:200,where:'road',sound:'chime',label:'Een heel lange sjaal',title:'De langste sjaal',text:'Iemand is vergeten te stoppen met breien. De sjaal ligt al door het halve dorp en is nog niet af.',hint:'Bij handwerk is ophouden het moeilijkste deel.'}
];
const momentOf=id=>CENTURY_MOMENTS.find(m=>m.id===id);
export const CENTURY_CATALOG=CENTURY_MOMENTS.map(({id,title,text,hint})=>({id:`century:${id}`,group:'centuries',title,description:text,hint}));
const MOVABLE=new Set(['market','dragon','tournament','pilgrims']);
const fits=(m,year)=>year>=m.from&&year<=(m.to??Infinity);
// Which moment falls in which century: the open centuries get one, and now and then a fair or a tournament gives up its place.
export function centuryPlan(seed){
 const slots=[];
 for(let c=2;c<=20;c++){
  const fixed=MEDIEVAL.find(e=>Math.floor(e.year/100)===c);
  if(!fixed)slots.push({year:c*100+12+Math.floor(ageHash(seed,c,1)*60)});
  else if(MOVABLE.has(fixed.kind)&&ageHash(seed,c,2)<.4)slots.push({year:fixed.year,instead:fixed.year});
 }
 const pool=CENTURY_MOMENTS.map((m,i)=>({m,roll:ageHash(seed,i,3)})).sort((a,b)=>a.roll-b.roll).map(e=>e.m),plan=[];
 for(const slot of slots){
  // Moments that only exist late are not spent on by an early century, and get first pick of the late ones.
  const options=pool.filter(m=>fits(m,slot.year)&&!plan.some(p=>p.id===m.id)),late=slot.year>=1880&&options.find(m=>m.from>=1880&&ageHash(seed,slot.year,4)<.7),pick=late||options[0];
  if(pick)plan.push({...slot,id:pick.id});
 }
 return plan;
}
let planned=null;
const planFor=seed=>(planned?.seed===seed?planned:planned={seed,plan:centuryPlan(seed)}).plan;
const DIRS=[[1,0],[0,1]];
// Low things do not hide what happens behind them.
const LOW_AHEAD=new Set(['farm','beach','park','garden','campfire','bonfire','playground','ruins','town-square','campus-square','palace-square','castle-garden','royal-garden','airfield']);
const hides=n=>!!n&&n.kind==='land'&&(!!n.landform||!!n.buildSite||!!n.building&&!LOW_AHEAD.has(n.building));
const hidden=(s,x,y)=>[[1,0,2],[0,1,2],[1,1,3],[2,2,1],[2,1,.6],[1,2,.6]].reduce((n,[dx,dy,cost])=>n+(hides(s.tile(x+dx,y+dy))?cost:0),0);
const openWater=t=>!!t&&t.kind==='water'&&!t.building;
// Somewhere to stand for each moment. Null when this island has no such place.
export function centuryPlace(s,where,salt=0){
 const pick=(list,near=null)=>list.map(t=>({t,n:(near?Math.hypot(t.x-near.x,t.y-near.y):0)+ageHash(s.seed,t.x*31+salt,t.y)*3})).sort((a,b)=>a.n-b.n)[0]?.t||null;
 if(where==='sea'){
  // In front of the island, with open water all around and a shore to watch from.
  const spots=[];
  for(const t of s.land)for(const [dx,dy] of DIRS){
   const sea=s.tile(t.x+dx*2,t.y+dy*2);if(t.landform||!openWater(sea))continue;let clear=true;
   for(let x=-1;x<=2&&clear;x++)for(let y=-1;y<=2&&clear;y++)if(!openWater(s.tile(sea.x+x,sea.y+y)))clear=false;
   if(clear)spots.push({x:sea.x,y:sea.y,shore:[t.x,t.y],dir:[dx,dy]});
  }
  return pick(spots,{x:3,y:3});
 }
 if(where==='coast'){
  const shore=s.land.filter(t=>!t.landform&&!t.buildSite&&!t.road&&!t.river&&(!t.building||t.building==='beach')&&DIRS.some(([x,y])=>openWater(s.tile(t.x+x,t.y+y))));
  return pick(shore.filter(t=>t.building==='beach'))||pick(shore,{x:3,y:3});
 }
 if(where==='field'||where==='open'){
  // Somewhere in the village with a clear view: a meadow, a crossing, a field, or else the square.
  const cost=t=>t.landform||t.river||t.buildSite||t.fire||t.foundingHome||t.reservedFor==='bridge-approach'?null:t.building==='farm'?(isPasture(t)?6:where==='field'?0:1.5):t.building?null:where==='field'?5:t.road?1:0;
  let best=null;for(const t of s.land){const own=Math.hypot(t.x,t.y-1)>10?null:cost(t);if(own==null)continue;const n=own+hidden(s,t.x,t.y)+Math.hypot(t.x,t.y-1)*.22+ageHash(s.seed,t.x*31+salt,t.y)*.8;if(!best||n<best.n)best={t,n};}
  return best&&best.n<9?best.t:s.tile(0,2);
 }
 if(where==='road'){
  // The longest straight stretch of road not too far from the square.
  let best=null;
  for(const t of s.land){
   if(!t.road||t.building||Math.hypot(t.x,t.y-1)>9)continue;
   for(const [dx,dy] of DIRS){
    const free=(x,y)=>{const n=s.tile(x,y);return n?.kind==='land'&&n.road&&!n.building&&!n.river&&!n.landform;};if(free(t.x-dx,t.y-dy))continue;
    let n=1;while(n<8&&free(t.x+dx*n,t.y+dy*n))n++;
    let behind=0;for(let i=0;i<n;i++)behind+=Math.min(3,hidden(s,t.x+dx*i,t.y+dy*i));
    const score=n-Math.hypot(t.x+dx*n/2,t.y+dy*n/2-1)*.12-behind*.3;if(n>=3&&(!best||score>best.score))best={x:t.x,y:t.y,dir:[dx,dy],length:n,score};
   }
  }
  if(best)delete best.score;return best;
 }
 return s.buildings.find(t=>t.building==='town-square')||s.tile(0,2)||s.tile(0,0);
}
export function advanceCenturies(s){
 if(!Array.isArray(s.centuries?.seen))s.centuries={seen:[],active:null};
 const c=s.centuries;if(s.ending)return;
 if(c.active&&s.year>c.active.until)c.active=null;
 const slot=planFor(s.seed).find(p=>p.year===s.year);if(!slot||s.endgameStarted)return;
 const medieval=ensureMedieval(s);if(slot.instead&&medieval.done.includes(slot.instead))return;
 const spare=CENTURY_MOMENTS.filter(m=>fits(m,s.year)&&!planFor(s.seed).some(p=>p.id===m.id));
 for(const m of [momentOf(slot.id),...spare]){
  if(c.seen.includes(m.id)||m.id==='no-screens'&&!s.land.some(t=>t.landform))continue;
  const at=centuryPlace(s,m.where,s.year%97);if(!at)continue;
  // A fair that gives up its place leaves the same good mood behind.
  if(slot.instead){medieval.done.push(slot.instead);s.prosperity=Math.min(94,s.prosperity+1.5);}
  c.seen.push(m.id);c.active={id:m.id,year:s.year,until:s.year+CENTURY_YEARS,x:at.x,y:at.y,...(at.dir?{dir:at.dir}:{}),...(at.shore?{shore:at.shore}:{}),...(at.length?{length:at.length}:{})};
  (s.collectionRecords??={})[`century:${m.id}`]??=s.year;
  s.log(m.text,'culture',{x:at.shore?.[0]??at.x,y:at.shore?.[1]??at.y});
  s.signal('celebrate',{x:at.shore?.[0]??at.x,y:at.shore?.[1]??at.y},m.label,{sound:m.sound,text:m.text.split(/(?<=[.?!]) /)[0]});return;
 }
}
export const centuryNow=s=>s.ending?null:s.centuries?.active?.id||null;
// Some moments change the light itself. Everything glides in and out over a few seconds.
const MOODS={'frozen-sea':{winter:1},'no-lanterns':{dark:1},comet:{dark:.85},fog:{mist:1}};
export function centuryLight(r,light,dt){
 const want=MOODS[centuryNow(r.sim)]||{},mood=r.mood??={dark:0,winter:0,mist:0};if(r.moodSim!==r.sim){r.moodSim=r.sim;mood.dark=want.dark||0;mood.winter=want.winter||0;mood.mist=want.mist||0;}
 for(const k of ['dark','winter','mist']){const goal=k==='dark'&&r.dayNight===false?0:want[k]||0,step=r.reduced?1:dt/3;mood[k]+=Math.max(-step,Math.min(step,goal-mood[k]));}
 r.lightsOut=centuryNow(r.sim)==='no-lanterns'&&mood.dark>.3;
 if(!mood.dark&&!mood.winter)return light;
 // Winter comes in quarters, so everything that is kept between frames is repainted only a few times.
 const frost=Math.round(mood.winter*4)/4,darkness=Math.max(light.darkness,mood.dark),rest=1-frost;
 return{...light,darkness,dusk:light.dusk*(1-mood.dark),night:darkness>.5,...(frost>.5?{season:3,seasonName:'winter'}:{}),winter:Math.max(light.winter,frost),spring:light.spring*rest,summer:light.summer*rest,autumn:light.autumn*rest};
}
export const seaFrozen=r=>centuryNow(r.sim)==='frozen-sea'&&(r.mood?.winter||0)>.5;
// Flat plates of ice around the island, with a few cracks and an edge that broke off.
export function drawSeaIce(r){
 const s=r.sim,near=new Map();
 for(const t of s.tiles.values())if(t.kind!=='water')for(let x=-2;x<=2;x++)for(let y=-2;y<=2;y++){const far=Math.max(Math.abs(x),Math.abs(y)),n=s.tile(t.x+x,t.y+y);if(!far||Math.abs(x)+Math.abs(y)>3||n&&n.kind!=='water')continue;const id=`${t.x+x},${t.y+y}`,known=near.get(id);if(!known||known.far>far)near.set(id,{x:t.x+x,y:t.y+y,far});}
 // The ice reaches out to the stall and the skaters as well.
 const at=s.centuries.active;for(let x=-2;x<=2;x++)for(let y=-2;y<=2;y++){const n=s.tile(at.x+x,at.y+y),id=`${at.x+x},${at.y+y}`;if(Math.abs(x)+Math.abs(y)<=2&&!near.has(id)&&(!n||n.kind==='water'))near.set(id,{x:at.x+x,y:at.y+y,far:1});}
 const c=r.ctx,plates=(dy,grow,color)=>{c.beginPath();for(const t of near.values()){const p=r.p(t.x,t.y),w=(t.far===2?25+ageHash(s.seed,t.y,t.x)*8:33)+grow;c.moveTo(p.x+w,p.y+dy);c.ellipse(p.x,p.y+dy,w,w/2,0,0,Math.PI*2);}c.fillStyle=color;c.fill('nonzero');};
 plates(0,5,'#cfe1e0');plates(3,0,'#a9c6cb');plates(0,0,'#dfeaea');
 for(const t of near.values()){const v=ageHash(s.seed,t.x+90,t.y);if(v>.34)continue;const p=r.p(t.x,t.y);if(v<.16)r.line([[p.x-15,p.y+2],[p.x-5,p.y-1],[p.x+1,p.y+3],[p.x+13,p.y]],'#c2d6d9',.8);else r.ellipse(p.x+v*20-5,p.y,8,2.6,'#f1f6f4');}
}
const WEAR=['#6d8b96','#b9705a','#857599','#5f7f6c','#c79a4e','#a65f6d','#4f7f8b'];
const waver=(r,x,y,i,side=1)=>{const up=r.reduced?0:Math.sin(r.time*5+i*1.7)*1.6;r.lifesize(x,y,()=>{r.person(x,y,WEAR[i%WEAR.length],i);r.line([[x+side*1.9,y-7],[x+side*5,y-11.5+up]],WEAR[i%WEAR.length],1.1);});};
// The onlookers on the shore, looking at whatever is out there.
function onlookers(r,a,count){
 if(!a.shore)return;const p=r.p(a.shore[0]+a.dir[0]*.34,a.shore[1]+a.dir[1]*.34),sx=a.dir[0]?-1:1;
 for(let i=0;i<count;i++){const u=(i-(count-1)/2)*8,x=p.x+u,y=p.y+u*.5*sx;r.enqueueActor(y+9,()=>waver(r,x,y,i,i%2?1:-1));}
}
const along=(r,a,u,side=0)=>r.p(a.x+a.dir[0]*u-a.dir[1]*side,a.y+a.dir[1]*u-a.dir[0]*side);
const ARRIVAL=9;
const SCENES={
 'frozen-sea'(r,a,p,t){
  if(!seaFrozen(r))return;
  // A stall with something hot, two fishers at their holes, and skaters around them.
  r.enqueueActor(p.y+2,()=>{r.ellipse(p.x-14,p.y+1,13,4.6,'#b9ced1');r.rect(p.x-22,p.y-11,16,10,'#c0885a');r.rect(p.x-22,p.y-11,16,3,'#e8d9b8');r.poly([[p.x-25,p.y-11],[p.x-14,p.y-19],[p.x-3,p.y-11]],'#c9604c');for(let k=0;k<3;k++){const f=(t*.3+k/3)%1;r.ellipse(p.x-9+Math.sin(f*5)*2,p.y-19-f*13,1.4+f*2.4,1.1+f*1.6,`rgba(255,255,255,${((1-f)*.7).toFixed(3)})`);}r.person(p.x-14,p.y-1,'#8a5f76',1);});
  for(const [i,dx,dy] of [[0,15,-5],[1,24,3]])r.enqueueActor(p.y+dy+3,()=>{const x=p.x+dx,y=p.y+dy;r.ellipse(x+8,y+1.5,3.4,1.5,'#5f8791');r.rect(x-2.4,y-3,5,1.4,'#8a6a4c');r.line([[x-2,y-2],[x-2,y+1]],'#8a6a4c',.8);r.line([[x+2,y-2],[x+2,y+1]],'#8a6a4c',.8);r.lifesize(x,y+1,()=>{r.person(x,y-1.4,WEAR[i+3],i+2);r.line([[x+2,y-7],[x+8,y-10],[x+8,y+1]],'#6e5a44',.6);});});
  for(let i=0;i<5;i++){const w=(r.reduced?i:t*(.5+i*.05))+i*1.26,x=p.x+4+Math.cos(w)*(26+i*3),y=p.y+10+Math.sin(w)*(9+i);r.enqueueActor(y+4,()=>{const c=r.ctx,right=-Math.sin(w)>0;c.save();c.translate(x,y);c.rotate((right?1:-1)*.18);r.lifesize(0,0,()=>{r.person(0,0,WEAR[i],i);r.line([[right?-1.4:1.4,-7.6],[right?-6:6,-8.6+Math.sin(t*6+i)*.8]],['#c9604c','#d8a94e','#5f8a99'][i%3],1.2);r.line([[-2.6,1.7],[2.2,1.7]],'#8fa4ad',.7);});c.restore();});}
 },
 'lost-whale'(r,a,p,t,stage=null){
  // First it swims in from the sea; the coast fills up while it asks around, and waves when it leaves.
  const out=a.dir?r.p(a.dir[0],a.dir[1]):{x:23,y:11.5};
  if(stage){
   const far=stage.going!=null?stage.going*stage.going*.055:Math.pow(Math.max(0,1-stage.age/ARRIVAL),1.6)*6;
   if(stage.age>3)onlookers(r,a,Math.min(6,1+Math.floor((stage.age-3)/2.2)));
   if(stage.age<ARRIVAL||stage.going!=null){r.enqueueActor(p.y+6,()=>drawPassing(r,p.x,p.y,out,far,stage.going??stage.age,stage.going!=null));return;}
  }else onlookers(r,a,4);
  r.enqueueActor(p.y+6,()=>{
   const c=r.ctx,bob=Math.sin(t*.9)*1.3,turn=Math.sin(t*.16)>=0?1:-1;c.save();c.translate(p.x,p.y+bob);
   r.ellipse(0,3,34,9,'#a9cfca');c.scale(turn,1);
   r.line([[-20,-2],[-29,-9]],'#4f6b7c',6);const flap=Math.sin(t*1.6)*2;r.poly([[-28,-7],[-39,-15+flap],[-33,-7],[-37,-3+flap*.5]],'#4f6b7c');
   r.ellipse(0,-3,24,10,'#5b7a8c');r.ellipse(6,1,18,5.6,'#d9e2dd');r.ellipse(4,-3.6,20,7,'#5b7a8c');r.ellipse(-5,-8,10,2.4,'#6f8d9d');
   r.ellipse(16,-3.4,1.3,1.5,'#22313a');r.ellipse(16.4,-3.9,.45,.45,'#fff');r.line([[23,-.2],[17.5,1.4],[12.5,.6]],'#40596a',1);r.poly([[2,1],[-5,9],[8,4]],'#4f6b7c');
   for(const x of [-18,18])r.ellipse(x,5.4,9,2,'#cfe5df');c.restore();
   const f=(t*.34)%1;if(f<.55){const u=f/.55,x=p.x+turn*8;for(let k=-2;k<=2;k++)r.line([[x,p.y-12+bob],[x+k*3.2*u,p.y-12-20*Math.min(1,u*2)+Math.abs(k)*3+bob],[x+k*5.6*u,p.y-12-20*Math.min(1,u*2)+12*u+Math.abs(k)*2+bob]],`rgba(240,250,250,${((1-u)*.9).toFixed(3)})`,1.5);}
   // It asks the way.
   if((t*.12)%1>.5){r.ellipse(p.x+turn*26,p.y-23,7,5.6,'#f7f4e8');r.poly([[p.x+turn*21,p.y-19.5],[p.x+turn*19,p.y-13],[p.x+turn*25.5,p.y-18]],'#f7f4e8');c.fillStyle='#4a5f66';c.font='bold 8px Georgia, serif';c.textAlign='center';c.fillText('?',p.x+turn*26,p.y-20.2);}
  });
 },
 'cheese-quarrel'(r,a,p,t){
  const round=(x,y,n=1)=>{for(let k=0;k<n;k++){r.ellipse(x,y-k*3.4,5,2.5,'#c99b3c');r.rect(x-5,y-k*3.4-2.4,10,2.4,'#d9ac4a');r.ellipse(x,y-k*3.4-2.4,5,2.5,'#f0cd73');}},square=(x,y,n=1)=>{for(let k=0;k<n;k++){const q=y-k*4;r.poly([[x-5,q-4],[x,q-1.5],[x,q+2.5],[x-5,q]],'#e2b955');r.poly([[x,q-1.5],[x+5,q-4],[x+5,q],[x,q+2.5]],'#c99b3c');r.poly([[x-5,q-4],[x,q-6.5],[x+5,q-4],[x,q-1.5]],'#f3d684');}};
  r.enqueueActor(p.y-9,()=>r.line([[p.x-15,p.y-8.5],[p.x-3,p.y-2],[p.x+4,p.y+1.4],[p.x+18,p.y+8.6]],'#fbf8ee',1.6));
  r.enqueueActor(p.y+7,()=>{round(p.x-17,p.y+4,4);round(p.x-9,p.y+7,3);});r.enqueueActor(p.y+3,()=>{square(p.x+15,p.y-3,3);square(p.x+22,p.y+1,2);});
  for(const [i,dx,dy,side] of [[0,-24,1,1],[1,-14,9,1],[2,-4,8,1],[3,8,-8,-1],[4,24,-6,-1],[5,28,3,-1]])r.enqueueActor(p.y+dy+3,()=>waver(r,p.x+dx,p.y+dy,i,side));
  // The debate has reached the throwing stage.
  if(!r.reduced){const f=(t*.45)%2,u=f%1,back=f>=1,x=p.x+(back?14-u*26:-12+u*26),y=p.y+(back?-4+u*8:4-u*8)-6-Math.sin(u*Math.PI)*22;r.enqueueActor(p.y+16,()=>back?square(x,y,1):round(x,y,1));}
 },
 geese(r,a,p,t){
  const n=a.length-1,count=26;
  for(let i=0;i<count;i++){
   const u=((r.reduced?0:t*.022)+i/count*.92+ageHash(i,5)*.02)%1,side=(i%3-1)*.15+ageHash(i,9)*.05,q=along(r,a,-.4+u*(n+.8),side),right=a.dir[0]>0,step=r.reduced?0:Math.sin(t*9+i)*.8;
   r.enqueueActor(q.y+4,()=>{const x=q.x,y=q.y,d=right?1:-1;r.ellipse(x+1,y+1,3.6,1.3,'#3d4a3a24');r.line([[x-.8,y-1.6],[x-.8-step,y+.8]],'#e08b3e',.8);r.line([[x+.8,y-1.6],[x+.8+step,y+.8]],'#e08b3e',.8);r.ellipse(x,y-3,3.4,2.1,'#fbfaf2');r.poly([[x-d*2.6,y-4],[x-d*5.4,y-5],[x-d*2.6,y-2.4]],'#e9e6d8');r.line([[x+d*2.4,y-3.6],[x+d*3.4,y-8]],'#fbfaf2',1.5);r.ellipse(x+d*3.8,y-8.4,1.3,1.1,'#fbfaf2');r.poly([[x+d*4.8,y-8.9],[x+d*7,y-8.1],[x+d*4.8,y-7.7]],'#e08b3e');if(i===0)r.poly([[x+d*2.6,y-9.3],[x+d*5,y-9.3],[x+d*3.8,y-12.4]],'#c9604c');});
  }
  // Two residents and a cart wait until it is over.
  const q=along(r,a,Math.floor(n/2),.42);r.enqueueActor(q.y+6,()=>{r.person(q.x,q.y,WEAR[2],3);r.person(q.x+6,q.y+2,WEAR[4],1);});
 },
 'long-table'(r,a,p,t){
  const from=along(r,a,-.3),to=along(r,a,a.length-.7),steps=a.length*3;
  for(let i=0;i<steps;i++){
   const u0=-.3+(a.length-.4)*i/steps,u1=-.3+(a.length-.4)*(i+1)/steps,m=along(r,a,(u0+u1)/2),A=along(r,a,u0,.13),B=along(r,a,u1,.13),C=along(r,a,u1,-.13),D=along(r,a,u0,-.13);
   for(const side of [.27,-.27])if(ageHash(i,side>0?1:2)<.86){const q=along(r,a,(u0+u1)/2,side);r.enqueueActor(q.y+3,()=>{r.person(q.x,q.y,WEAR[(i*2+(side>0?1:0))%WEAR.length],i+(side>0?3:0));});}
   r.enqueueActor(m.y+3,()=>{const h=5;r.poly([[A.x,A.y-h],[B.x,B.y-h],[C.x,C.y-h],[D.x,D.y-h]],'#f8f3e6');const front=D.y>A.y?[D,C]:[A,B];r.poly([[front[0].x,front[0].y-h],[front[1].x,front[1].y-h],[front[1].x,front[1].y-h+3.4],[front[0].x,front[0].y-h+3.4]],i%2?'#d98a78':'#f1e7d2');
    if(i%3===0){r.ellipse(m.x,m.y-h-.6,2.6,1.3,'#8f6a48');r.ellipse(m.x,m.y-h-1.3,1.8,1,['#c9604c','#e2b955','#7f9c62'][i%9/3|0]);}else r.ellipse(m.x,m.y-h-.2,1.6,.8,'#dfe6e2');});
  }
  // The salt, on its way.
  const f=r.reduced?.4:Math.abs((t*.04)%2-1),q={x:from.x+(to.x-from.x)*f,y:from.y+(to.y-from.y)*f};r.enqueueActor(q.y+5,()=>{r.rect(q.x-1.3,q.y-9.4,2.6,4,'#8fb3bf');r.rect(q.x-1.3,q.y-10.4,2.6,1.2,'#5f6f75');});
 },
 pumpkin(r,a,p,t){
  const age=r.sim.year-a.year+1,g=Math.min(1,.35+age*.13);
  r.enqueueActor(p.y+5,()=>{const c=r.ctx;c.save();c.translate(p.x,p.y+3);r.ellipse(2,1,25*g,8*g,'rgba(50,60,40,.18)');c.scale(g,g);
   r.line([[-22,0],[-28,4],[-34,1]],'#7f9c62',1.6);r.ellipse(-31,-1,5,2.6,'#8caf6b');
   r.ellipse(-14,-13,10,13,'#cf7a35');r.ellipse(14,-13,10,13,'#c06d2e');r.ellipse(-7,-13.5,10,14.5,'#df8b40');r.ellipse(8,-13.5,10,14.5,'#d27f38');r.ellipse(0,-13.5,9,15.5,'#e99a4c');
   r.poly([[-2,-27],[-3.4,-34],[1.4,-35.5],[2.4,-27]],'#7a8c52');
   r.poly([[-4,1.6],[-4,-7],[0,-10.4],[4,-7],[4,1.6]],'#6d4a34');r.poly([[-3,1.6],[-3,-6.6],[0,-9.2],[3,-6.6],[3,1.6]],'#8d6243');r.ellipse(1.8,-2.6,.6,.6,'#f0cd73');
   for(const x of [-11,11]){r.ellipse(x,-14,3,3.2,'#6d4a34');r.ellipse(x,-14,2.2,2.4,(r.light?.darkness||0)>.3?'#ffe09a':'#f7e2a6');r.line([[x,-16.4],[x,-11.6]],'#6d4a34',.6);}
   r.rect(9,-31,3.4,7,'#9a6b52');for(let k=0;k<3;k++){const f=(t*.25+k/3)%1;r.ellipse(10.7+Math.sin(f*5)*3,-32-f*15,1.4+f*2.4,1.1+f*1.7,`rgba(250,248,240,${((1-f)*.6).toFixed(3)})`);}
   c.restore();});
  for(const [i,dx,dy,side] of [[1,-23,9,1],[4,22,8,-1],[2,29,5,-1]])r.enqueueActor(p.y+dy+3,()=>waver(r,p.x+dx,p.y+dy,i,side));
 },
 elephant(r,a,p,t){
  r.enqueueActor(p.y+7,()=>{
   const c=r.ctx,ear=r.reduced?0:Math.sin(t*1.8)*1.1,trunk=r.reduced?0:Math.sin(t*1.1)*3,skin='#9aa09f',dark='#838a8a';c.save();c.translate(p.x-3,p.y+3);
   r.ellipse(1,1,20,5.4,'rgba(50,60,40,.18)');for(const x of [-8,6])r.rect(x-2.4,-9,5,10,dark);for(const x of [-12,2])r.rect(x-2.4,-8,5,10,skin);
   r.ellipse(-4,-15,14,9.6,skin);r.ellipse(-4,-19,10,4.4,'#a8aeac');r.line([[-17.4,-15],[-20,-8]],dark,1.1);
   r.rect(-11,-24,13,5,'#c9604c');r.rect(-11,-20.4,13,1.8,'#e2c26a');
   r.line([[14,-17],[19.4,-13],[20.4,-6],[23+trunk*.4,-3-Math.abs(trunk)]],skin,3.6);r.ellipse(11,-19,7.4,7,skin);r.ellipse(6.6+ear*.3,-18,4.6+ear*.4,6.2,'#b3a5a1');r.ellipse(14.2,-20.4,1,1.2,'#2d3535');r.line([[15,-14],[19,-11.4]],'#f6f1e2',1.4);
   if(!r.reduced&&(t*.16)%1>.72){const u=((t*.16)%1-.72)/.28;for(let k=0;k<6;k++)r.ellipse(24+k*2.4*u,-6-Math.sin(u*Math.PI*.9)*(16-k*1.8),1,1,'#bfe0e2');}
   c.restore();});
  for(const [i,dx,dy,side] of [[0,-24,3,1],[5,-30,0,1]])r.enqueueActor(p.y+dy+4,()=>waver(r,p.x+dx,p.y+dy,i,side));
 },
 tubs(r,a,p,t){
  onlookers(r,a,5);
  for(let i=0;i<3;i++){
   // The first one has lost its plug, the third one wins.
   const pace=[.3,.55,1][i],u=r.reduced?.5:Math.min(1,((t*.055*pace)+i*.02)%1.15),x=p.x-34+u*66,y=p.y-6+i*9,sink=i===0?Math.min(7,u*16):0;
   r.enqueueActor(y+4,()=>{const c=r.ctx,bob=Math.sin(t*2.4+i*2)*.9;c.save();c.translate(x,y+bob);r.ellipse(0,1.6,11,3,'#d9ece7');c.beginPath();c.rect(-20,-40,40,41.6);c.clip();c.translate(0,sink);
    r.person(0,-1.4,WEAR[i*2],i+1);const row=r.reduced?0:Math.sin(t*5+i);r.line([[-2,-6],[-8,0+row*2]],'#8a6a4c',1);r.poly([[-8.4,-4.4],[8.4,-4.4],[6.6,2.2],[-6.6,2.2]],'#f7f5ee');r.rect(-9.2,-5.6,18.4,1.7,'#e1e4df');r.rect(-7.4,-1.4,14.8,1.2,['#c9604c','#5f8a99','#e2b955'][i]);
    r.line([[7,-5],[7,-13]],'#8a6a4c',.7);r.poly([[7,-13],[12.4,-11.4],[7,-9.8]],['#c9604c','#5f8a99','#e2b955'][i]);c.restore();if(i===0)for(let k=0;k<2;k++){const f=(t*.8+k*.5)%1;r.ellipse(x-3+k*6,y-f*4,1+f,.7+f*.5,`rgba(250,255,252,${((1-f)*.8).toFixed(3)})`);}});
  }
  // The finish: two buoys with a flag.
  for(const dy of [-12,20])r.enqueueActor(p.y+dy+3,()=>{const x=p.x+38,y=p.y+dy+Math.sin(t*2+dy)*.7;r.ellipse(x,y+1.4,6,2.2,'#d9ece7');r.poly([[x-3.6,y+1],[x+3.6,y+1],[x+1.6,y-6],[x-1.6,y-6]],'#c9604c');r.rect(x-2.6,y-3.4,5.2,1.8,'#fbf8ee');r.line([[x,y-6],[x,y-14]],'#8a6a4c',.8);for(let k=0;k<6;k++)r.rect(x+k%3*2.4,y-14+(k/3|0)*2.4,2.4,2.4,k%2?'#2f3a3e':'#fbf8ee');});
 },
 'no-screens'(r,a,p,t){
  const peak=r.sim.land.filter(l=>l.landform).sort((x,y)=>(y.relief||0)-(x.relief||0))[0];if(!peak)return;const q=r.p(peak.x,peak.y),side=q.x>=p.x?1:-1;
  for(let i=0;i<9;i++){const x=p.x+(i%3-1)*13+(i/3|0)*4-4,y=p.y+(i/3|0)*6-5+(i%3-1)*2;r.enqueueActor(y+4,()=>r.lifesize(x,y,()=>{r.person(x,y,WEAR[i%7],i);const lift=r.reduced?0:Math.sin(t*2+i)*.6;if(i%2)r.line([[x+side*1.9,y-7],[x+side*6.4,y-12+lift]],WEAR[i%7],1.1);else r.rect(x-side*2.8-1,y-3.8,2,3,'#3c464c');}));}
  if((t*.25)%1<.7)r.enqueueActor(p.y+20,()=>{const c=r.ctx,x=p.x+side*4,y=p.y-27+Math.sin(t*2)*.8;r.ellipse(x,y,9,6.4,'#f7f4e8');r.poly([[x-3,y+4.6],[x,y+11],[x+3,y+4.6]],'#f7f4e8');r.poly([[x-6,y+3],[x-1.4,y-4],[x+1,y-.6],[x+2.6,y-2.4],[x+6,y+3]],'#8a9b86');});
 },
 'nothing-day'(r,a,p,t){
  for(let i=0;i<8;i++){const w=i/8*Math.PI*2+.3,x=p.x+Math.cos(w)*(19+i%2*9),y=p.y+Math.sin(w)*(9+i%2*4);r.enqueueActor(y+2,()=>{
    const d=i%2?1:-1,coat=WEAR[i%7];r.poly([[x-9,y],[x,y-4],[x+9,y],[x,y+4]],['#e8d5b0','#c7d8d2','#e3bfb1'][i%3]);r.ellipse(x-d*.4,y-1.6,4.4,1.7,coat);r.line([[x+d*3,y-1.2],[x+d*6.6,y+.4]],'#5d6670',1.4);r.ellipse(x-d*5,y-2.2,1.7,1.6,'#e0b48e');r.ellipse(x-d*5.4,y-3,1.7,1,i%3?'#5a4030':'#e2c26a');
    const f=((r.reduced?.3:t*.18)+i*.23)%1,c=r.ctx;c.save();c.globalAlpha=Math.min(1,(1-f)*1.4)*.8;c.fillStyle='#5b6d66';c.font=`italic ${(5+f*3).toFixed(1)}px Georgia, serif`;c.fillText('z',x-d*5+f*6,y-6-f*13);c.restore();});}
 },
 'long-scarf'(r,a,p,t){
  const steps=a.length*7,span=a.length-.6,grown=r.reduced?1:Math.min(1,.4+(r.sim.year-a.year)*.05),wave=u=>Math.sin(u*2.3+1)*.15,colors=['#c8503f','#f6eedb','#4a7f96','#e6b23f'];
  for(let i=0;i<steps*grown;i++){const u0=-.3+span*i/steps,u1=-.3+span*(i+1)/steps,A=along(r,a,u0,wave(u0)+.11),B=along(r,a,u1,wave(u1)+.11),C=along(r,a,u1,wave(u1)-.11),D=along(r,a,u0,wave(u0)-.11);r.enqueueActor(Math.min(A.y,D.y)-8,()=>{r.poly([[A.x,A.y+1.2],[B.x,B.y+1.2],[C.x,C.y+1.2],[D.x,D.y+1.2]],'rgba(60,60,40,.2)');r.poly([[A.x,A.y],[B.x,B.y],[C.x,C.y],[D.x,D.y]],colors[(i>>1)%4]);});}
  const end=-.3+span*grown,q=along(r,a,end+.16,wave(end));
  r.enqueueActor(q.y+5,()=>r.lifesize(q.x,q.y+1,()=>{const k=r.reduced?0:Math.sin(t*9);r.rect(q.x-3.4,q.y-4,7,1.4,'#8a6a4c');r.line([[q.x-2.8,q.y-3],[q.x-2.8,q.y+1]],'#8a6a4c',.9);r.line([[q.x+2.8,q.y-3],[q.x+2.8,q.y+1]],'#8a6a4c',.9);r.person(q.x,q.y-1.6,'#857599',4);r.ellipse(q.x,q.y-12.4,2,1.2,'#d9d6cc');r.line([[q.x-3.4,q.y-6+k*.7],[q.x+2,q.y-8-k*.7]],'#e9e4d2',.7);r.line([[q.x+3.4,q.y-6-k*.7],[q.x-2,q.y-8+k*.7]],'#e9e4d2',.7);r.ellipse(q.x+7,q.y+.4,2.4,2,colors[(r.sim.year>>1)%4]);}));
  const m=along(r,a,span*.3,.3);r.enqueueActor(m.y+4,()=>r.person(m.x,m.y,WEAR[3],2));
 }
};
export function drawCenturies(r){
 const a=r.sim.centuries?.active,guest=seaFrozen(r)?r.guest=null:guestStage(r,a);
 if(guest){SCENES['lost-whale'](r,guest.a,r.p(guest.a.x,guest.a.y),r.time,guest);if(a?.id==='lost-whale')return;}
 else if(a?.id==='lost-whale'&&!r.reduced)return;
 if(!a||r.sim.ending||!SCENES[a.id])return;
 if(momentOf(a.id)?.where==='sea'&&r.sim.tile(a.x,a.y)?.kind!=='water')return;
 SCENES[a.id](r,a,r.p(a.x,a.y),r.reduced?2:r.time);
}
// In the sky, above the dark: a comet with a flat, fanned tail, or every star there is. The island itself stays free.
export function drawCenturySky(r){
 const id=centuryNow(r.sim),k=r.mood?.dark||0;if(k<.05||id!=='comet'&&id!=='no-lanterns')return;
 const c=r.ctx,W=r.width,H=r.height,t=r.reduced?0:r.time;c.save();c.setTransform(r.dpr,0,0,r.dpr,0,0);
 if(id==='comet'){
  const small=W<700,x=W*(small?.17:.13)+Math.sin(t*.05)*8,y=H*(small?.32:.3),L=Math.min(300,W*(small?.5:.3));c.globalAlpha=k;
  for(const [len,spread,color] of [[1,.15,'rgba(214,232,240,.2)'],[.8,.1,'rgba(226,240,244,.3)'],[.55,.055,'rgba(250,250,236,.5)']]){const a=-.5+Math.sin(t*.4)*.012;c.beginPath();c.moveTo(x-3,y-5);c.lineTo(x+Math.cos(a-spread)*L*len,y+Math.sin(a-spread)*L*len);c.lineTo(x+Math.cos(a+spread*.5)*L*len*.93,y+Math.sin(a+spread*.5)*L*len*.93);c.lineTo(x+2,y+6);c.closePath();c.fillStyle=color;c.fill();}
  for(const [q,color] of [[13,'rgba(250,246,220,.25)'],[8,'rgba(253,248,226,.6)'],[5,'#fffdf2']]){c.beginPath();c.ellipse(x,y,q,q,0,0,Math.PI*2);c.fillStyle=color;c.fill();}
 }else{
  const o=r.outline,z=r.zoom,X=v=>r.origin.x+v*z,Y=v=>r.origin.y+v*z,cx=o?X((o.left+o.right)/2):0,cy=o?Y((o.top+o.bottom)/2):0,rx=o?(o.right-o.left)*z*.53+20:0,ry=o?(o.bottom-o.top)*z*.53+16:0;
  const peaks=r.sim.land.filter(l=>l.landform).map(l=>{const p=r.p(l.x,l.y);return[X(p.x),Y(p.y),(l.relief||55)*z];});
  const free=(x,y)=>((x-cx)/rx)**2+((y-cy)/ry)**2>1&&!peaks.some(([px,py,h])=>Math.abs(x-px)<34*z&&y>py-h*2.1&&y<py+10);
  // The Milky Way as a loose band of dots, and stars everywhere else.
  for(let i=0;i<620;i++){const u=ageHash(917,i,1),band=i<380,spread=(ageHash(917,i,2)+ageHash(917,i,3)+ageHash(917,i,4)-1.5)*.34,x=W*(u*1.1-.05),y=H*(band?.62-u*.66+spread:ageHash(917,i,6)),size=.8+ageHash(917,i,5)**3*2.6;if(!free(x,y))continue;const tw=.7+.3*Math.sin(t*1.6+i);c.fillStyle=`rgba(${i%5?'255,250,228':'206,224,250'},${(k*tw*(band?.8:.95)).toFixed(3)})`;c.fillRect(x,y,size,size);}
 }
 c.restore();
}
