import test from 'node:test';
import assert from 'node:assert/strict';
import {Civilization} from '../src/simulation.js';
import {IslandRenderer} from '../src/renderer.js';
import {windForce,windAt,gustAt,washingSpots,hatTour} from '../src/wind.js';
import {whaleRise,WHALE_VISIT} from '../src/whale.js';
import {GUEST_STAY,GUEST_LEAVE} from '../src/stages.js';
import {figureOf,paceOf} from '../src/people.js';

globalThis.matchMedia=()=>({matches:false});
globalThis.window={devicePixelRatio:2};
globalThis.ResizeObserver=class{observe(){} disconnect(){}};
const canvas=(width=1200,height=700)=>{
 const context=new Proxy({createRadialGradient:()=>({addColorStop(){}}),createLinearGradient:()=>({addColorStop(){}}),measureText:t=>({width:t.length*5})},{get:(t,k)=>k in t?t[k]:(...args)=>{for(const a of args)if(typeof a==='number')assert.ok(Number.isFinite(a),String(k));},set:(t,k,v)=>{t[k]=v;return true;}});
 return{getContext:()=>context,getBoundingClientRect:()=>({width,height})};
};
const s=new Civilization(31);while(s.year<700)s.tick();const before=s.serialize();
const calm=()=>{s.storm=0;s.weather=null;};

test('gusts travel over the island and never touch the simulation',()=>{
 calm();const r=new IslandRenderer(canvas(),s);r.dayClock=375;const here=[],there=[];
 for(let i=0;i<400;i++){r.draw(16+i*50);here.push(gustAt(r,-200,0));there.push(gustAt(r,200,0));assert.ok(Math.abs(windAt(r,0,0))<3);}
 assert.ok(Math.max(...here)>.5&&Math.min(...here)<.05,'it blows and it rests');
 assert.ok(here.some((g,i)=>g>.4&&there[i]<.1),'not everywhere at once');
 r.reduced=true;r.draw(30000);assert.equal(windAt(r,0,0),0);assert.equal(hatTour(r,8),null);
});
test('storms pull harder than a summer evening, and the washing stays in',()=>{
 calm();const r=new IslandRenderer(canvas(),s);r.dayClock=375;r.draw(16);const day=windForce(r);r.light={...r.light,darkness:.7};assert.ok(windForce(r)<day);
 s.storm=2;assert.ok(windForce(r)>day);s.storm=0;assert.ok(washingSpots(r).length>2);for(const {t} of washingSpots(r))assert.equal(t.kind,'land');
});
test('trades have their own shape and their own pace',()=>{
 const own=work=>{for(let i=0;i<400;i++){const f=figureOf(s,i,work);if(!['parent','elder','dog','child'].includes(f.kind))return f;}};
 const baker=own('bakker'),farmer=own('akkerbouwer'),fisher=own('visser'),teacher=own('onderwijzer');
 assert.equal(baker.head,'toque');assert.equal(farmer.tool,'fork');assert.equal(fisher.tool,'rod');assert.equal(new Set([baker.build,farmer.build,teacher.build]).size,3);
 assert.ok(paceOf(baker)>paceOf(teacher)&&paceOf(teacher)>paceOf(farmer));
 const r=new IslandRenderer(canvas(),s),paces=new Set();for(let i=0;i<r.walkerCount();i++){r.sampleWalker(i,0);paces.add(r.walkerTrips.get(i)?.pace);}assert.ok(paces.size>4);
});
test('people are drawn larger when the camera is far away, and only once',()=>{
 calm();const r=new IslandRenderer(canvas(),s);r.draw(16);assert.ok(r.lifeScale>=.95&&r.lifeScale<=1.2,'nobody is as tall as a house');
 let deep=0,most=0;r.sized=false;r.lifesize(5,5,()=>{deep++;r.lifesize(5,5,()=>{deep++;most=r.sized?1:0;});});assert.equal(deep,2);assert.equal(most,1);assert.equal(r.sized,false);
});
test('a whale takes at least half a minute, from shadow to tail, on the wall clock',()=>{
 calm();const r=new IslandRenderer(canvas(),s);r.dayClock=375;r.draw(16);r.whale={sim:s,next:0,turn:0,visit:null};let seen=0;
 for(let i=1;i<1400;i++){r.dayClock=375;r.draw(16+i*50);if(r.whale.visit)seen+=.05;else if(seen)break;}
 assert.ok(seen>=30&&seen<=WHALE_VISIT+1,`${seen}`);assert.equal(whaleRise(0),0);assert.ok(whaleRise(9)>.9);assert.ok(whaleRise(17)<.1);
});
test('the whale that lost its way is not chased off by fast years',()=>{
 calm();const r=new IslandRenderer(canvas(),s),spot=[...s.tiles.values()].find(t=>t.kind==='water'&&!t.building&&s.tile(t.x-1,t.y)?.kind==='land');
 const keep=s.centuries;s.centuries={seen:['lost-whale'],active:{id:'lost-whale',year:s.year,until:s.year+18,x:spot.x,y:spot.y,dir:[1,0],shore:[spot.x-1,spot.y]}};
 r.dayClock=375;r.draw(16);assert.ok(r.guest);s.centuries.active=null;let stay=0;for(let i=1;i<1200&&r.guest;i++){r.dayClock=375;r.draw(16+i*50);stay+=.05;}
 assert.ok(stay>=30&&stay<=GUEST_STAY+GUEST_LEAVE+1,`${stay}`);r.draw(90000);assert.equal(r.guest,null);s.centuries=keep;
});
test('nothing of this changes the island',()=>{s.storm=JSON.parse(before).storm;s.weather=JSON.parse(before).weather;assert.equal(s.serialize(),before);});
