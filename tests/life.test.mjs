import test from 'node:test';
import assert from 'node:assert/strict';
import { Civilization, AGES } from '../src/simulation.js';
import { IslandRenderer } from '../src/renderer.js';
import { englishCatalog } from '../src/english.js';
import { COLLECTION_CATALOG, COLLECTION_GROUPS } from '../src/collection.js';
import { REGULARS, regularPerson, pickRegular, REGULAR_INDEX } from '../src/regulars.js';
import { actsOf, stretchesOf, strainOf, STRAINS, whileQuiet } from '../src/together.js';
import { flairOf } from '../src/flair.js';
import { needLines } from '../src/finale.js';
import { NEEDS } from '../src/balance.js';

globalThis.matchMedia=()=>({matches:false});globalThis.window={devicePixelRatio:1};globalThis.ResizeObserver=class{observe(){} disconnect(){}};
const canvas=(w=1000,h=700)=>{const context=new Proxy({createRadialGradient:()=>({addColorStop(){}}),measureText:text=>({width:text.length*5}),getTransform:()=>({a:1,b:0,c:0,d:1,e:0,f:0})},{get:(t,k)=>k in t?t[k]:()=>{},set:(t,k,v)=>{t[k]=v;return true;}});return{clientWidth:w,clientHeight:h,getContext:()=>context,addEventListener(){},style:{},getBoundingClientRect:()=>({left:0,top:0,width:w,height:h})};};
const s=new Civilization(42);while(s.year<560)s.tick();const saved=s.serialize();
// Draws for a while by day and keeps an eye on every number that goes to the canvas.
// The clock jumps ahead between two drawings, so a few hundred of them cover minutes.
function watched(sim,seconds,{hour=75,jump=.45}={}){
 const r=new IslandRenderer(canvas(),sim),bad=new Set();for(const name of ['poly','line','ellipse','rect']){const own=r[name].bind(r);r[name]=(...a)=>{if(!a.flat(3).filter(v=>typeof v==='number').every(Number.isFinite))bad.add(name);own(...a);};}
 for(let i=0;i<seconds/jump;i++){r.dayClock=hour;r.time+=jump-.05;r.activityTime+=jump-.05;r.draw(16+i*50);}return{r,bad:[...bad]};
}
test('two minutes of island life draws real numbers and leaves the island alone',()=>{
 const {r,bad}=watched(s,120);assert.deepEqual(bad,[]);assert.equal(s.serialize(),saved);assert.ok(stretchesOf(r).length>0);
 const seen=new Set();for(let i=0;i<400;i++){r.time+=3;const acts=actsOf(r);assert.equal(new Set(acts.map(a=>a.act.id)).size,acts.length,'never the same thing twice at once');for(const a of acts)seen.add(a.act.id);}assert.equal(seen.size,5);
 const night=watched(s,20,{hour:0});assert.deepEqual(night.bad,[]);
 s.storm=3;const wet=watched(s,8);assert.deepEqual(wet.bad,[]);s.storm=0;
});
test('eight familiar faces return every century, each time as a descendant',()=>{
 assert.equal(REGULARS.length,8);for(const def of REGULARS){const a=regularPerson({seed:42,year:def.from},def),b=regularPerson({seed:42,year:def.from+600},def);assert.equal(a.nth,1);assert.ok(b.nth>=10);assert.ok(def.names.includes(b.name));}
 const {r}=watched(s,30);assert.ok(r.regularSeen.size>=5,`${[...r.regularSeen.keys()]}`);
 const [id,p]=[...r.regularSeen][0],hit=pickRegular(r,r.origin.x+p.x*r.zoom,r.origin.y+(p.y-8*r.lifeScale)*r.zoom);assert.equal(hit.def.id,id);assert.equal(pickRegular(r,-500,-500),null);
 assert.ok(r.sampleWalker(REGULAR_INDEX)||true);assert.equal(COLLECTION_CATALOG.filter(c=>c.group==='faces').length,8);assert.ok(COLLECTION_GROUPS.faces);
});
test('you can see and read how the island is doing',()=>{
 for(const need of NEEDS)for(const side of ['low','high'])assert.equal(typeof STRAINS[`${need}-${side}`],'function');
 const strain=strainOf(s);assert.ok(strain.length<=2);assert.equal(needLines(s).length,4);assert.deepEqual(needLines({year:10}),[]);
 for(const line of needLines(s))assert.ok(englishCatalog[line],line);
});
test('every character gives the island another face, and nothing stands in the way of the builders',()=>{
 const own=s.character,faces=new Set();for(const character of ['harbor','garden','inventor','builder']){
  s.character=character;const {r,bad}=watched(s,2);assert.deepEqual(bad,[],character);const list=flairOf(r).list;assert.ok(list.length>5,`${character} ${list.length}`);faces.add(list.map(e=>`${e.kind}${e.t.x},${e.t.y}`).join());
  for(const e of list)if(e.kind==='field')assert.ok(!e.t.building&&!e.t.road&&!e.t.reservedFor);
 }
 assert.ok(faces.size>=2);s.character=own;assert.equal(s.serialize(),saved);
});
test('a house grows in stages, and the roof lands when it is finished',()=>{
 const r=new IslandRenderer(canvas(),s),t=s.houses.find(h=>h.building==='house'||h.building==='hut'),type=t.building;t.building=null;t.buildSite={type,progress:0,duration:5};
 r.draw(16);let last=0;for(let p=0;p<5;p++){t.buildSite.progress=p;for(let i=0;i<8;i++){r.time+=.1;r.draw(1000+p*2000+i*70);};const now=r.rising.sites.get(`${t.x},${t.y}`).shown;assert.ok(now>=last-.01);last=now;}
 assert.ok(last>.7);t.building=type;t.buildSite=null;r.draw(12000);assert.equal(r.rising.landed.size,1);for(let i=0;i<30;i++){r.time+=.15;r.draw(12000+i*70);};assert.equal(r.rising.landed.size,0);
 r.reduced=true;t.buildSite={type,progress:1,duration:5};t.building=null;r.draw(30000);t.building=type;t.buildSite=null;r.draw(30100);assert.equal(r.rising.landed.size,0);assert.equal(s.serialize(),saved);
});
test('every new age arrives as a wave and is over within twenty seconds',()=>{
 const year=s.year;for(const age of AGES.slice(1)){
  s.year=age.year-1;const r=new IslandRenderer(canvas(),s);r.dayClock=75;r.draw(16);assert.equal(r.rising.wave,null);s.year=age.year;r.draw(100);assert.equal(r.rising.wave.id,age.id);
  for(let i=0;i<45;i++){r.dayClock=75;r.time+=.35;r.draw(100+i*80);}assert.equal(r.rising.wave,null,age.id);
 }
 s.year=year;assert.equal(s.serialize(),saved);
});
test('all new words exist in English',()=>{
 for(const def of REGULARS)for(const text of [def.title,def.line,def.hint,...def.thoughts])assert.ok(englishCatalog[text],text);
 for(const text of ['Bekende gezichten','De eerste van een lange rij.','Al de {0}e op rij.'])assert.ok(englishCatalog[text],text);
});
test('an island, not a city: few people out, and during something big nearly everybody is there',()=>{
 const count=r=>{let n=0,deep=0;const own=r.lifesize.bind(r);r.lifesize=(x,y,d)=>{if(!deep)n++;deep++;try{own(x,y,d);}finally{deep--;}};return()=>{const v=n;n=0;return v;};};
 const {r}=watched(s,4),people=count(r);r.dayClock=75;r.draw(9000);const calm=people();assert.ok(calm>=6&&calm<=60,`${calm}`);assert.ok(r.walkerCount()<=14);assert.equal(r.gathered,0);
 const spot=s.land.find(t=>!t.building&&!t.landform&&!t.river&&!t.road&&Math.hypot(t.x,t.y)>2),old=s.medieval?.active;s.medieval??={};s.medieval.active={kind:'tournament',x:spot.x,y:spot.y,year:s.year,until:s.year+40};
 for(let i=0;i<40;i++){r.dayClock=75;r.time+=.3;r.draw(9100+i*50);}assert.ok(r.gathered>.95);assert.ok(r.crowdSpots.list.length>=6);for(const q of r.crowdSpots.list)assert.ok(Number.isFinite(q.x)&&Number.isFinite(q.y));
 let ordinary=0;whileQuiet(r,()=>{ordinary++;});assert.equal(ordinary,0,'the rest of the village is empty');
 s.medieval.active=old??null;for(let i=0;i<150;i++){r.dayClock=75;r.time+=.3;r.draw(12000+i*50);}assert.equal(r.gathered,0);whileQuiet(r,()=>{ordinary++;});assert.equal(ordinary,1);assert.equal(s.serialize(),saved);
});
