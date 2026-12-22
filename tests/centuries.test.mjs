import test from 'node:test';
import assert from 'node:assert/strict';
import { Civilization } from '../src/simulation.js';
import { IslandRenderer } from '../src/renderer.js';
import { MEDIEVAL } from '../src/medieval.js';
import { CENTURY_MOMENTS, CENTURY_YEARS, centuryPlan, centuryPlace, centuryNow, seaFrozen } from '../src/centuries.js';
import { COLLECTION_CATALOG, COLLECTION_GROUPS, readCollection } from '../src/collection.js';
import { englishCatalog } from '../src/english.js';

globalThis.matchMedia=()=>({matches:false});globalThis.window={devicePixelRatio:1};globalThis.ResizeObserver=class{observe(){} disconnect(){}};
const canvas=()=>{const context=new Proxy({createRadialGradient:()=>({addColorStop(){}}),measureText:text=>({width:text.length*5}),getTransform:()=>({a:1,b:0,c:0,d:1,e:0,f:0})},{get:(t,k)=>k in t?t[k]:()=>{},set:(t,k,v)=>{t[k]=v;return true;}});return{clientWidth:900,clientHeight:560,getContext:()=>context,addEventListener(){},style:{},getBoundingClientRect:()=>({left:0,top:0,width:900,height:560})};};

test('every island gets its own moments, at most one per century and each in its own time',()=>{
 const plans=new Set(),used=new Set();
 for(let seed=1;seed<=120;seed++){
  const plan=centuryPlan(seed*7919);assert.deepEqual(centuryPlan(seed*7919),plan);assert.ok(plan.length>=7);
  assert.equal(new Set(plan.map(p=>p.id)).size,plan.length,'never the same twice');assert.equal(new Set(plan.map(p=>Math.floor(p.year/100))).size,plan.length);
  for(const p of plan){
   const m=CENTURY_MOMENTS.find(m=>m.id===p.id);assert.ok(p.year>=m.from&&p.year<=(m.to??9999),p.id);used.add(p.id);
   const fixed=MEDIEVAL.find(e=>Math.floor(e.year/100)===Math.floor(p.year/100));if(fixed){assert.equal(p.instead,fixed.year);assert.ok(!['monastery','cathedral','printing','tulips'].includes(fixed.kind));}
  }
  plans.add(plan.map(p=>p.id).join());
 }
 assert.ok(plans.size>110);assert.equal(used.size,CENTURY_MOMENTS.length);
});
const s=new Civilization(31),lived=[];
while(s.year<1100){s.tick();const a=s.centuries.active;if(a?.year===s.year)lived.push({...a});}
test('a century moment is written down, kept in the collection and passes again',()=>{
 const plan=centuryPlan(31).filter(p=>p.year<1100);assert.equal(lived.length,plan.length);
 for(const a of lived){
  const m=CENTURY_MOMENTS.find(m=>m.id===a.id);assert.equal(a.until,a.year+CENTURY_YEARS);assert.equal(s.collectionRecords[`century:${a.id}`],a.year);
  assert.ok(s.history.some(e=>e.text===m.text&&e.year===a.year));
 }
 assert.equal(centuryNow(s),lived.at(-1).until>=s.year?lived.at(-1).id:null);
 const back=Civilization.restore(s.serialize());assert.deepEqual(back.centuries,s.centuries);
 const old=JSON.parse(s.serialize());delete old.centuries;const older=Civilization.restore(JSON.stringify(old));older.tick();assert.deepEqual(older.centuries,{seen:[],active:null});
});
test('a moment that takes the place of a fair happens instead of it, with the same good mood',()=>{
 const replaced=centuryPlan(31).filter(p=>p.instead&&p.year<1100);assert.ok(replaced.length);
 for(const p of replaced){const fair=MEDIEVAL.find(e=>e.year===p.instead);assert.ok(!s.history.some(e=>e.text===fair.text));assert.ok(s.medieval.done.includes(p.instead));}
});
test('all scenes find a place and draw with real numbers, without touching the island',()=>{
 const before=s.serialize(),r=new IslandRenderer(canvas(),s),bad=new Set();let id='';
 for(const name of ['poly','line','ellipse','rect','person']){const own=r[name].bind(r);r[name]=(...a)=>{if(!a.flat(3).filter(v=>typeof v==='number').every(Number.isFinite))bad.add(`${id}:${name}`);own(...a);};}
 const keep=s.centuries;
 for(const m of CENTURY_MOMENTS){
  id=m.id;const at=centuryPlace(s,m.where,3);assert.ok(at,m.id);
  s.centuries={seen:[m.id],active:{id:m.id,year:s.year-5,until:s.year+9,x:at.x,y:at.y,dir:at.dir,shore:at.shore,length:at.length}};
  if(m.where==='sea')assert.equal(s.tile(at.x,at.y).kind,'water');
  r.moodSim=null;for(let i=0;i<14;i++){r.time=i*2.7;r.draw(1000+i*900);}
  if(m.id==='frozen-sea'){assert.equal(seaFrozen(r),true);assert.ok(r.light.winter>.9);assert.equal(r.light.seasonName,'winter');}
  if(m.id==='no-lanterns'){assert.equal(r.lightsOut,true);assert.ok(r.light.darkness>.9);}
  if(m.id==='nothing-day')assert.ok([...Array(20).keys()].every(i=>r.indoors(i)));
  // With night switched off it stays light.
  if(m.id==='comet'){r.dayNight=false;for(let i=0;i<60;i++)r.draw(20000+i*900);assert.ok(r.light.darkness<.05);r.dayNight=true;}
 }
 s.centuries={seen:[],active:null};for(let i=0;i<60;i++)r.draw(90000+i*900);assert.equal(r.lightsOut,false);assert.equal(seaFrozen(r),false);assert.ok(r.mood.dark<.01&&r.mood.winter<.01&&r.mood.mist<.01);
 s.centuries=keep;assert.deepEqual([...bad],[]);assert.equal(s.serialize(),before);
});
test('the collection has a page for them, in both languages',()=>{
 const items=COLLECTION_CATALOG.filter(i=>i.group==='centuries');assert.equal(items.length,CENTURY_MOMENTS.length);assert.ok(COLLECTION_GROUPS.centuries);
 assert.deepEqual(readCollection({version:1,entries:{'century:geese':{seed:3,year:640}}}).entries['century:geese'],{seed:3,year:640});
 for(const m of CENTURY_MOMENTS)for(const text of [m.label,m.title,m.text,m.hint,m.text.split(/(?<=[.?!]) /)[0]])assert.ok(englishCatalog[text],text);
});
