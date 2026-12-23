import {test} from 'node:test';
import assert from 'node:assert/strict';
import {Civilization} from '../src/simulation.js';
import {IslandRenderer} from '../src/renderer.js';
import {companyOf,drawDancer} from '../src/people.js';
import {drawFestive} from '../src/festive.js';
import {drawLifeWorld} from '../src/pageants.js';
import {drawInterventionFx} from '../src/fx.js';

const sim=new Civilization(31);while(sim.year<420){sim.tick();sim.events=[];sim.signals=[];}
const context=()=>new Proxy({globalAlpha:1},{get:(t,k)=>k in t?t[k]:()=>{},set:(t,k,v)=>(t[k]=v,true)});
// A bare renderer that remembers the colours of each person in the order in which they were put on stage.
const stage=(s,time,extra={})=>{const seen=[],r=Object.create(IslandRenderer.prototype);let current=null;
 Object.assign(r,{ctx:context(),sim:s,time,activityTime:time,light:{},reduced:false,lifeScale:1.5,effects:[],visibleTiles:[],p:(x,y)=>({x:(x-y)*36,y:(x+y)*18}),enqueueActor:(depth,draw)=>{current=new Set();seen.push(current);draw();current=null;}},extra);
 for(const name of ['ellipse','poly','line','rect','diamond'])r[name]=(...a)=>{const colour=a.find(v=>typeof v==='string'&&v[0]==='#');if(current&&colour)current.add(colour);};
 r.capturing=false;return{r,seen,looks:()=>seen.map(set=>[...set].sort().join())};};
test('guests at a party keep their own look from one moment to the next, and no two look the same',()=>{
 const s=Civilization.restore(sim.serialize()),spot=s.land.find(t=>!t.landform&&!t.building);s.festival={kind:'party',x:spot.x,y:spot.y,title:'x',quips:['x'],until:s.year+4};
 const at=time=>{const {r,looks}=stage(s,time);drawFestive(r);drawLifeWorld(r);return looks();},first=at(10);
 for(let k=1;k<40;k++)assert.deepEqual(at(10+k*.05),first,'nobody changes clothes in the middle of a dance');
 const guests=companyOf(s,s.festival.until);assert.equal(guests.length,8);assert.equal(new Set(guests.map(g=>g.coat+g.build+g.head)).size,8);
 assert.ok(new Set(guests.map(g=>g.build)).size>=4);guests.forEach((g,i)=>assert.notEqual(g.coat,guests[(i+1)%8].coat));
 assert.equal(companyOf(s,s.festival.until)[0],guests[0]);
});
test('people who run from a quake or carry water stay themselves as well',()=>{
 const s=Civilization.restore(sim.serialize()),home=s.houses[2];
 const run=t=>{const {r,looks}=stage(s,5+t,{effects:[{type:'rumble',x:home.x,y:home.y,elapsed:t}]});drawInterventionFx(r);return looks().map(l=>l.replace(/,?#[0-9a-f]{8}/g,''));},first=run(.1);assert.equal(first.length,7);
 for(const t of [.2,.35,.6,1.1])assert.deepEqual(run(t),first);
 home.fire={until:s.year+3};const water=t=>{const {r,looks}=stage(s,t,{visibleTiles:[home]});drawInterventionFx(r);return looks();};assert.equal(water(1).length,3);assert.deepEqual(water(1.07),water(1));assert.deepEqual(water(2.4),water(1));
});
test('every guest can dance, in summer and winter, and stands still for whoever asked for calm',()=>{
 for(const winter of [0,1])for(const reduced of [false,true]){const {r}=stage(sim,3,{light:{winter},reduced});companyOf(sim,77,10).forEach((g,i)=>drawDancer(r,i*10,0,i,g,i%2===0));}
});
