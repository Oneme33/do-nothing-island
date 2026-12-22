import test from 'node:test';
import assert from 'node:assert/strict';
import { Civilization } from '../src/simulation.js';
import { IslandRenderer } from '../src/renderer.js';
import { lateHoursAt, mistAt, streetLife, awakeHome } from '../src/daytime.js';
import { figureOf } from '../src/people.js';
import { freezing, kiteDay } from '../src/pranks.js';
import { react } from '../src/react.js';

globalThis.matchMedia=()=>({matches:false});globalThis.window={devicePixelRatio:1};globalThis.ResizeObserver=class{observe(){} disconnect(){}};
const canvas=()=>{const context=new Proxy({createRadialGradient:()=>({addColorStop(){}}),measureText:text=>({width:text.length*5}),getTransform:()=>({a:1,b:0,c:0,d:1,e:0,f:0})},{get:(t,k)=>k in t?t[k]:()=>{},set:(t,k,v)=>{t[k]=v;return true;}});return{getContext:()=>context,getBoundingClientRect:()=>({width:1200,height:700})};};
const s=new Civilization(31);while(s.year<900)s.tick();
const before=s.serialize();

test('the day has a shape: mist at dawn, empty streets and dark windows at night',()=>{
 assert.equal(mistAt(.5),0);assert.equal(mistAt(.9),0);assert.ok(mistAt(.32)>.9);
 assert.equal(lateHoursAt(.78),0);let last=-1;for(let p=.78;p<1;p+=.02){assert.ok(lateHoursAt(p)>=last);last=lateHoursAt(p);}
 assert.ok(lateHoursAt(.12)>lateHoursAt(.98));assert.ok(lateHoursAt(.26)<lateHoursAt(.12),'early risers');assert.ok(Math.abs(lateHoursAt(0)-lateHoursAt(.9999))<.01,'no jump at midnight');
 assert.equal(streetLife(.5),1);assert.ok(streetLife(0)<.35);assert.ok(streetLife(0)>.2);
});
test('one home stays awake, a different one on most nights',()=>{
 const r=new IslandRenderer(canvas(),s),seen=new Set();for(let night=0;night<12;night++){r.dayClock=150*night;const home=awakeHome(r);assert.ok(s.houses.includes(home));r.dayClock+=30;assert.equal(awakeHome(r),home,'the same until morning');seen.add(home);}
 assert.ok(seen.size>6);r.dayClock=150;r.draw(16);assert.ok(r.litWindows.some(w=>w.tile===awakeHome(r)));
});
test('residents keep their looks for a lifetime and come in many kinds',()=>{
 const kinds=new Set();for(let i=0;i<64;i++){const work=i%2?'bakker':'boer',f=figureOf(s,i,work);assert.deepEqual(figureOf(s,i,work),f);kinds.add(f.kind);}
 for(const kind of ['parent','elder','dog','child','basket','hat'])assert.ok(kinds.has(kind),kind);
 const r=new IslandRenderer(canvas(),s);r.draw(16);assert.equal(r.figureAt(3),r.figureAt(3));
});
test('whoever you walk along with does not vanish at night',()=>{
 const r=new IslandRenderer(canvas(),s);r.dayClock=150;r.draw(16);const home=[...Array(r.walkerCount()).keys()].filter(i=>r.indoors(i));assert.ok(home.length>4);r.follow={index:home[0]};assert.equal(r.indoors(home[0]),false);
});
test('skaters, sandcastle and kite are pure decoration, in every season',()=>{
 const r=new IslandRenderer(canvas(),s),bad=[],check=name=>{const own=r[name].bind(r);r[name]=(...a)=>{const n=a.flat(3).filter(v=>typeof v==='number');if(!n.every(Number.isFinite))bad.push(name);own(...a);};};['poly','line','ellipse'].forEach(check);
 for(const clock of [75,375,675,975])for(let i=0;i<70;i+=7){r.dayClock=clock;r.time=i;r.draw(16+i);}
 assert.deepEqual(bad,[]);r.dayClock=975;r.draw(2000);assert.equal(freezing(r),true);assert.equal(kiteDay(r),false);r.dayClock=375;r.draw(2016);assert.equal(freezing(r),false);
 r.dayClock=675;r.draw(2032);assert.equal(kiteDay(r),true);assert.ok(r.kiteGone==null);
 const tree=s.land.find(t=>t.building==='original-tree');react(r,tree,{x:0,y:0});for(let i=0;i<8;i++){r.dayClock=675;r.draw(2100+i*40);}assert.ok(r.kiteGone!=null,'shaking the tree frees the kite');
 assert.equal(s.serialize(),before);
});
