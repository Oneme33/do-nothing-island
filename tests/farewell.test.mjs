import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {Civilization} from '../src/simulation.js';
import {IslandRenderer} from '../src/renderer.js';
import {startCinema} from '../src/spectacle.js';
import {FAREWELL_FILM,RELEASE,JETTY,farewellAt,farewellSeconds,farewellWords,farewellWave,farewellPlan,farewellShot,folkAt,openFarewell,pickFarewellIsle} from '../src/farewell.js';
import {COLLECTION_CATALOG,missedThings,shadowOf,readCollection} from '../src/collection.js';
globalThis.matchMedia=()=>({matches:false});globalThis.window={devicePixelRatio:1};globalThis.ResizeObserver=class{observe(){}disconnect(){}};
const canvas=(w,h)=>{const ctx=new Proxy({measureText:t=>({width:t.length*6}),createLinearGradient:()=>({addColorStop(){}}),createRadialGradient:()=>({addColorStop(){}})},{get:(t,k)=>k in t?t[k]:(...a)=>{for(const v of a)if(typeof v==='number')assert.ok(Number.isFinite(v),String(k));},set:(t,k,v)=>(t[k]=v,true)});return{getContext:()=>ctx,getBoundingClientRect:()=>({width:w,height:h})};};
const ended=seed=>{const s=new Civilization(seed);while(!s.ending)s.tick();return s;};
const islands=[31,7].map(ended);
test('the last evening runs through its parts in order, with the film only when there is one',()=>{
 for(const film of [true,false]){const seen=[],d=farewellSeconds(film);assert.ok(d<=60);let clock=-1;for(let t=0;t<=d;t+=.5){const at=farewellAt({film,elapsed:t});if(seen.at(-1)!==at.stage)seen.push(at.stage);assert.ok(at.clock>=clock);clock=at.clock;}
  assert.deepEqual(seen,[...(film?['film']:[]),'dusk','lanterns','words','horizon']);}
 assert.equal(farewellSeconds(true)-farewellSeconds(false),FAREWELL_FILM);
});
test('everybody walks over land to a jetty in open water and is there before the lanterns go',()=>{
 for(const s of islands){const plan=farewellPlan(s);assert.ok(plan,'there is a place for the jetty');const [dx,dy]=plan.dir;
  for(let k=1;k<=Math.ceil(JETTY);k++){const t=s.tile(plan.spot.x+dx*k,plan.spot.y+dy*k);assert.ok(!t||t.kind!=='land');}
  assert.equal(plan.folk.length,10);for(const who of plan.folk){for(const [x,y] of who.route.slice(0,-2)){const t=s.tile(x,y);assert.equal(t.kind,'land');assert.ok(!t.landform);}const there=folkAt(who,RELEASE-3);assert.equal(there.moving,false);assert.equal(there.x,who.x);}}
});
test('one sentence tells what you did, one names who waves',()=>{
 const s=islands[0];s.outcome.interferences=0;assert.match(farewellWords(s),/deed niets/);s.outcome.interferences=30;assert.match(farewellWords(s),/niet laten/);assert.match(farewellWave(s),new RegExp(s.family.lastName));
});
test('the evening draws safely from the first minute to the crossing, on desktop and phone',()=>{
 for(const [w,h] of [[1400,860],[390,844]])for(const s of islands){
  const r=new IslandRenderer(canvas(w,h),s);startCinema(s,s.outcome.id);r.draw(16);const f=r.farewell=openFarewell(s);let now=16;
  for(const stage of ['dusk','lanterns','words','horizon','rest']){const shot=farewellShot(r,stage);assert.ok(shot.points.every(p=>[p.x,p.y,p.zoom].every(Number.isFinite)));f.clock={dusk:3,lanterns:15,words:25,horizon:36,rest:45}[stage];r.flyTo(shot.points,.05,{dip:0});for(let i=0;i<5;i++)r.draw(now+=40);}
  assert.ok(f.at.y<r.outline.peak,'the next island lies beyond the coast');assert.ok(pickFarewellIsle(r,r.origin.x+f.at.x*r.zoom,r.origin.y+f.at.y*r.zoom));
  f.cross={t:0,length:.5};for(let i=0;i<20;i++)r.draw(now+=40);assert.equal(f.cross.t,.5);
 }
});
test('the card shows a handful of things you never met, each with a shadow and a hint',()=>{
 const none=missedThings(readCollection(null),5);assert.equal(none.seen,0);assert.equal(none.list.length,5);assert.equal(new Set(none.list).size,5);for(const e of none.list){assert.ok(e.hint);assert.match(shadowOf(e),/^M/);}
 const all={entries:Object.fromEntries(COLLECTION_CATALOG.map(e=>[e.id,{seed:1,year:1}]))};assert.equal(missedThings(all,5).list.length,0);
});
test('no page asks another server for its letters',()=>{for(const file of ['index.html','styles.css'])assert.doesNotMatch(readFileSync(file,'utf8'),/googleapis|gstatic/);});
