import test from 'node:test';
import assert from 'node:assert/strict';
import {Civilization} from '../src/simulation.js';
import {IslandRenderer} from '../src/renderer.js';
import {DAY_SECONDS} from '../src/daylight.js';

globalThis.matchMedia=()=>({matches:false});
globalThis.window={devicePixelRatio:2};
globalThis.ResizeObserver=class{observe(){} disconnect(){}};
function harness(){
 const translations=[],context=new Proxy({createRadialGradient:()=>({addColorStop(){}}),measureText:t=>({width:t.length*5})},{get:(t,k)=>k in t?t[k]:k==='translate'?(x,y)=>{assert.ok(Number.isFinite(x)&&Number.isFinite(y));translations.push([x,y]);}:(...args)=>{for(const a of args)if(typeof a==='number')assert.ok(Number.isFinite(a),`${String(k)} gets finite numbers`);},set:(t,k,v)=>{t[k]=v;return true;}});
 return{canvas:{getContext:()=>context,getBoundingClientRect:()=>({width:1200,height:575})},translations};
}
test('fishing boats, gulls, fish and the occasional whale draw safely by day, night and with reduced motion',()=>{
 const s=new Civilization(31);while(s.year<700)s.tick();assert.ok([...s.tiles.values()].some(t=>t.building==='dock'||t.building==='harbor'));
 const before=s.serialize();
 for(const reduced of [false,true])for(const phase of [.1,.3,.5,.7,.9]){
  const {canvas}=harness(),r=new IslandRenderer(canvas,s);r.reduced=reduced;r.dayClock=DAY_SECONDS*(4+phase);r.time=37+phase*80;
  assert.doesNotThrow(()=>r.draw(16));
 }
 assert.equal(s.serialize(),before,'the sea is only drawn');
});
test('intervention effects and a bucket brigade draw safely and never change the island',()=>{
 const s=new Civilization(31);while(s.year<200)s.tick();s.farms[0].fire={started:s.year,until:s.year+9};const before=s.serialize();
 const {canvas}=harness(),r=new IslandRenderer(canvas,s);
 for(const type of ['rumble','rain','fire','nudge'])r.addEffect({type,x:2,y:2,title:type});
 for(let i=0;i<40;i++)assert.doesNotThrow(()=>r.draw(i*100));
 r.reduced=true;assert.doesNotThrow(()=>r.draw(5000));assert.equal(s.serialize(),before);
});
test('vehicles follow history from handcarts to modern cars',()=>{
 const s=new Civilization(31);const kinds=[];for(const y of [100,800,1800,1920,2000]){s.year=y;kinds.push(s.vehicleKind);}
 assert.deepEqual(kinds,['handcart','horse','coach','oldtimer','car']);
 const t=new Civilization(31);while(t.year<1890)t.tick();assert.equal(t.carCount,0,'no cars before 1900');
 for(const y of [300,1000,1800,1930,2050]){t.year=y;const {canvas}=harness(),r=new IslandRenderer(canvas,t);assert.doesNotThrow(()=>r.draw(16));}
});
test('animals and a treasure burst draw safely in every season without touching the island',()=>{
 const s=new Civilization(31);while(s.year<700)s.tick();s.tile(1,1).treasure={id:'coin',year:s.year};const before=s.serialize();
 for(const season of [.5,2.5,3.5]){const {canvas}=harness(),r=new IslandRenderer(canvas,s);r.dayClock=DAY_SECONDS*2*season+DAY_SECONDS*.5;r.addEffect({type:'celebrate',x:1,y:1,label:'Een schat: de onbekende munt'});for(let i=0;i<30;i++)assert.doesNotThrow(()=>r.draw(i*120));}
 assert.equal(s.serialize(),before);
});

test('boats leave from the coast, fish at sea and come home: nobody pops up or slips over land',()=>{
 const s=new Civilization(31);while(s.year<11)s.tick();const {canvas}=harness(),r=new IslandRenderer(canvas,s);r.dayClock=DAY_SECONDS*4+DAY_SECONDS*.3;r.draw(16);assert.equal(r.fleet.boats.size,0,'the first years nobody has a boat');
 const seen=new Map(),states=new Set(),before=[];let now=16,launched=0;const step=(n,watch=true)=>{for(let i=0;i<n;i++){now+=100;r.draw(now);for(const [id,b] of r.fleet.boats){if(!b.berth)continue;
  const at={x:b.berth.x+(b.berth.to.x-b.berth.x)*b.at,y:b.berth.y+(b.berth.to.y-b.berth.y)*b.at},p=r.p(at.x,at.y),old=seen.get(id);states.add(b.state);
  if(!old){if(watch){launched++;assert.equal(b.at,0,`${id} starts at the coast`);}}else if(b.seen>.05&&old.seen>.05)assert.ok(Math.hypot(p.x-old.x,p.y-old.y)<4,`${id} jumped ${Math.hypot(p.x-old.x,p.y-old.y)}`);
  if(!b.lost&&b.state!=='launch')assert.notEqual(s.tile(Math.round(at.x),Math.round(at.y))?.kind,'land',`${id} sails on water`);seen.set(id,{...p,seen:b.seen});}}};
 while(s.year<20)s.tick();step(1500);assert.ok(launched>=1);for(const state of ['launch','home','out','fish','back'])assert.ok(states.has(state),state);
 // A growing island gets more boats, one by one, always from the shore.
 while(s.year<330){for(let i=0;i<5;i++)s.tick();step(4);}assert.ok(r.fleet.boats.size>=2);assert.ok(r.fleet.boats.size<=5);
 // At night everybody lies at the coast.
 r.dayClock=DAY_SECONDS*9+DAY_SECONDS*.76;for(let i=0;i<400;i++){now+=100;r.dayClock=DAY_SECONDS*9+DAY_SECONDS*.9;r.draw(now);}assert.ok([...r.fleet.boats.values()].every(b=>!b.berth||b.state==='home'));
});
test('a photo shows the island and nothing that talks, asks or points',()=>{
 const s=new Civilization(31);while(s.year<300)s.tick();const spot=s.land.find(t=>!t.building&&!t.landform);s.wishes.active={id:'w',kind:'rain',mode:'rain',speaker:'Mo Visser',text:'Regen.',x:spot.x,y:spot.y,issuedAt:s.year,deadline:s.year+99,hidden:false};
 const said=[],{canvas}=harness(),context=canvas.getContext(),talking=new Proxy(context,{get:(t,k)=>k==='fillText'?text=>said.push(String(text)):t[k],set:(t,k,v)=>(t[k]=v,true)}),r=new IslandRenderer({...canvas,getContext:()=>talking},s);
 r.showDetails=true;r.addEffect({type:'gift',x:0,y:1,title:'Je cadeau is klaar!'});for(let i=0;i<20;i++)r.draw(i*50+16);assert.ok(said.includes('?')||said.length>0,'normally there is something to read');
 said.length=0;r.posing=true;for(let i=20;i<40;i++)r.draw(i*50);assert.deepEqual(said.filter(t=>t.length>2||t==='?'),[]);
});
