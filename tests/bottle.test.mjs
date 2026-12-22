import test from 'node:test';
import assert from 'node:assert/strict';
import { Civilization } from '../src/simulation.js';
import { IslandRenderer } from '../src/renderer.js';
import { rememberIsland, readArchipelago, addToArchipelago, meetNeighbour, letterLines, bottleWaiting, bottlePoint, openBottle, pickBottle, pickNeighbour } from '../src/bottle.js';
import { collectIsland, readCollection } from '../src/collection.js';
import { islandIdentity } from '../src/identity.js';
import { translate, setLanguage } from '../src/localization.js';

globalThis.matchMedia=()=>({matches:false});globalThis.window={devicePixelRatio:1};globalThis.ResizeObserver=class{observe(){} disconnect(){}};
const canvas=(width=1200,height=700)=>{const context=new Proxy({createRadialGradient:()=>({addColorStop(){}}),measureText:text=>({width:text.length*5})},{get:(t,k)=>k in t?t[k]:()=>{},set:(t,k,v)=>{t[k]=v;return true;}});return{getContext:()=>context,getBoundingClientRect:()=>({width,height})};};
const grown=(seed,year)=>{const s=new Civilization(seed);while(s.year<year)s.tick();return s;};
const old=grown(31,400);

test('an island you leave is remembered once, small, and only when it had a life',()=>{
 let list=addToArchipelago([],new Civilization(5));assert.equal(list.length,0,'a few seconds is not a life');
 list=addToArchipelago(list,old);list=addToArchipelago(list,old);assert.equal(list.length,1);assert.equal(list[0].name,islandIdentity(old).name);assert.ok(JSON.stringify(list[0]).length<700);
 for(let i=0;i<9;i++){const s=new Civilization(100+i);s.year=80;list=addToArchipelago(list,s);}assert.equal(list.length,6);
 assert.deepEqual(readArchipelago(JSON.stringify(list)),list);assert.deepEqual(readArchipelago('kapot'),[]);assert.deepEqual(readArchipelago([{seed:1}]),[]);
});
test('the next island finds a bottle, reads the letter once and sees its neighbour from then on',()=>{
 const list=addToArchipelago([],old),s=new Civilization(7);assert.equal(meetNeighbour(new Civilization(31),list),null,'an island is not its own neighbour');
 meetNeighbour(s,list);assert.equal(bottleWaiting(s),false);while(s.year<60)s.tick();assert.equal(bottleWaiting(s),true);
 for(const [w,h] of [[1200,700],[390,780]]){const r=new IslandRenderer(canvas(w,h),s);for(let i=0;i<30;i++)r.draw(i*16);const p=bottlePoint(r),x=r.origin.x+p.x*r.zoom,y=r.origin.y+(p.y-6)*r.zoom;assert.ok(x>10&&x<w-10&&y>80&&y<h-80,`${w}: ${x},${y}`);assert.equal(pickBottle(r,x,y),true);assert.equal(pickBottle(r,x+90,y),false);assert.equal(pickNeighbour(r,x,y),false);}
 const history=s.history.length;assert.equal(openBottle(s),true);assert.equal(openBottle(s),false);assert.equal(s.history.length,history+1);assert.equal(bottleWaiting(s),false);
 const book=readCollection(null);collectIsland(book,s);assert.equal(book.entries['moment:letter'].seed,7);
 const again=Civilization.restore(s.serialize());assert.equal(again.neighbour.name,islandIdentity(old).name);assert.equal(again.neighbour.readYear,s.year);
 const r=new IslandRenderer(canvas(),again);for(let i=0;i<30;i++)r.draw(i*16);assert.equal(r.neighbourShown,1);again.storm=5;for(let i=30;i<400;i++)r.draw(i*16);assert.ok(r.neighbourShown<.05,'bad weather hides it');
});
test('the letter knows how you behaved, in both languages',()=>{
 const n=rememberIsland(old);assert.match(letterLines({...n,helped:0}).join(' '),/deed nooit iets/);assert.match(letterLines({...n,helped:4}).join(' '),/af en toe hielp/);assert.match(letterLines({...n,helped:40}).join(' '),/bemoeide/);
 setLanguage('en');for(const helped of [0,4,40])for(const ending of [null,'x'])for(const seed of [1,2,3,4,5,6,7,8])for(const line of letterLines({...n,seed,helped,ending})){const english=translate(line);assert.notEqual(english,line);assert.doesNotMatch(english,/\b(een|het|niet|onze|jullie)\b/i,english);}setLanguage('nl');
});
