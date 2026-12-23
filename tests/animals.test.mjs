import {test} from 'node:test';
import assert from 'node:assert/strict';
import {Civilization} from '../src/simulation.js';
import {drawAnimals,rabbitPath} from '../src/animals.js';
import {daylightAt,DAY_SECONDS} from '../src/daylight.js';

const grown=new Civilization(31);while(grown.year<420){grown.tick();grown.events=[];grown.signals=[];}
const saved=grown.serialize();
const context=()=>new Proxy({globalAlpha:1},{get:(t,k)=>k in t?t[k]:()=>{},set:(t,k,v)=>(t[k]=v,true)});
const stage=sim=>({sim,reduced:false,time:0,activityTime:0,ctx:context(),light:daylightAt(DAY_SECONDS*.5),visibleTiles:sim.land.slice(),p:(x,y)=>({x:(x-y)*32,y:(x+y)*16}),
 ellipse(){},line(){},poly(){},rect(){},enqueueActor(){}});
const frame=(r,dt,clock)=>{r.time+=dt;r.activityTime+=dt;r.light=daylightAt(clock);r.visibleTiles=r.sim.land.slice();drawAnimals(r);return new Map([...r.herd.all].map(([id,a])=>[id,{x:a.x,y:a.y,alpha:a.alpha}]));};
function watch(r,seconds,change=()=>{}){
 const dt=1/20;let before=null,least=Infinity;
 for(let i=0;i<seconds/dt;i++){
  change(i*dt,r);const now=frame(r,dt,DAY_SECONDS*.5+i*dt);least=Math.min(least,now.size);
  if(before){for(const [id,a] of before){const b=now.get(id);if(!b){assert.ok(a.alpha<.1,`${id} was still visible (${a.alpha.toFixed(2)}) when it went`);continue;}
    assert.ok(Math.abs(b.alpha-a.alpha)<.1,`${id} fades instead of blinking`);assert.ok(Math.hypot(b.x-a.x,b.y-a.y)<2,`${id} jumped from ${a.x.toFixed(1)},${a.y.toFixed(1)} to ${b.x.toFixed(1)},${b.y.toFixed(1)}`);}
   for(const [id,b] of now)if(!before.has(id))assert.ok(b.alpha<.1,`${id} arrives gradually`);}
  before=now;
 }
 return{last:before,least};
}
test('animals stay through the night and every season without blinking or jumping',()=>{
 const r=stage(Civilization.restore(saved)),start=frame(r,0,DAY_SECONDS*.5);
 assert.ok(start.size>6,`${start.size} animals to follow`);assert.ok([...start.values()].every(a=>a.alpha===1),'the first picture has them all at once');
 const {last,least}=watch(r,DAY_SECONDS*8);
 assert.ok(least>=start.size,'nobody leaves');assert.ok([...last.values()].every(a=>a.alpha===1));
});
test('building on their ground makes animals leave gradually and the stray sheep walk on',()=>{
 const r=stage(Civilization.restore(saved));frame(r,0,DAY_SECONDS*.5);const old={...r.herd.stray};
 assert.ok(r.herd.all.has('stray'));
 const {last}=watch(r,60,(t)=>{if(t<5||r.built)return;r.built=true;r.sim.tile(old.tx,old.ty).building='house';for(const tile of r.sim.land)if(tile.building==='farm')tile.building='house';});
 assert.ok(!(r.herd.stray.tx===old.tx&&r.herd.stray.ty===old.ty),'it chose another meadow');assert.equal(r.herd.stray.walking,false,'and got there');
 assert.ok(![...last.keys()].some(id=>/sheep|cow|horse/.test(id)),'the pastures are empty in the end');
});
test('with reduced motion animals are simply there',()=>{
 const r=stage(Civilization.restore(saved));r.reduced=true;frame(r,0,DAY_SECONDS*.5);r.time=0;const night=frame(r,0,0);assert.ok([...night.values()].every(a=>a.alpha===1));
});
test('a rabbit turns around instead of starting over',()=>{
 let last=rabbitPath(0,.03);for(let t=.05;t<200;t+=.05){const p=rabbitPath(t,.03);assert.ok(Math.abs(p.x-last.x)<1.2,`step of ${Math.abs(p.x-last.x)} at ${t}`);assert.ok(Math.abs(p.x)<=12&&p.hop>=0);last=p;}
});
