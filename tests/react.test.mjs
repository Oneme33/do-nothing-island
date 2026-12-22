import test from 'node:test';
import assert from 'node:assert/strict';
import { Civilization } from '../src/simulation.js';
import { IslandRenderer } from '../src/renderer.js';
import { react, reactionKind, shakeOf } from '../src/react.js';
import { grazerOn } from '../src/animals.js';
import { isPasture } from '../src/fields.js';

globalThis.matchMedia=()=>({matches:false});globalThis.window={devicePixelRatio:1};globalThis.ResizeObserver=class{observe(){} disconnect(){}};
const canvas=()=>{const context=new Proxy({createRadialGradient:()=>({addColorStop(){}}),measureText:text=>({width:text.length*5})},{get:(t,k)=>k in t?t[k]:()=>{},set:(t,k,v)=>{t[k]=v;return true;}});return{getContext:()=>context,getBoundingClientRect:()=>({width:1200,height:700})};};
const grazing=s=>t=>isPasture(t)&&grazerOn(t,s.year);

test('touching the island gives small answers and changes nothing about it',()=>{
 const s=new Civilization(31);while(s.year<900)s.tick();const before=s.serialize(),r=new IslandRenderer(canvas(),s);let now=0;const run=n=>{for(let i=0;i<n;i++)r.draw(now+=16);};run(5);
 const kinds=new Set();for(const t of s.tiles.values()){const kind=reactionKind(s,t,grazing(s));if(!kind||kinds.has(kind))continue;kinds.add(kind);assert.ok(react(r,t,{x:10,y:10},grazing(s)),kind);run(12);}
 for(const kind of ['water','tree','home','animal','meadow','echo','bell','pigeons'])assert.ok(kinds.has(kind),kind);
 run(260);assert.equal(r.reactions.length,0,'and then it is quiet again');assert.equal(s.serialize(),before);
});
test('a touched tree shakes, calms down, and is not shaken again halfway',()=>{
 const s=new Civilization(31);while(s.year<200)s.tick();const r=new IslandRenderer(canvas(),s);r.draw(16);
 const tree=s.land.find(t=>['tree','original-tree','forest'].includes(t.building)&&!t.fire&&!t.buildSite);assert.equal(shakeOf(r,tree),0);assert.equal(react(r,tree),'rustle');assert.equal(react(r,tree),null);
 r.draw(100);assert.ok(Math.abs(shakeOf(r,tree))>.3);r.draw(2500);assert.equal(shakeOf(r,tree),0);r.reduced=true;assert.equal(shakeOf(r,tree),0);
 assert.equal(react(r,undefined,{x:0,y:0}),'splash');assert.equal(react(r,{...tree,fire:2}),null,'a fire is no joke');
});
