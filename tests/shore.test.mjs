import test from 'node:test';
import assert from 'node:assert/strict';
import { Civilization } from '../src/simulation.js';
import { IslandRenderer } from '../src/renderer.js';
import { openSea, onShore, roundCorners, plotOutline, coastExtras } from '../src/shore.js';

globalThis.matchMedia=()=>({matches:false});globalThis.window={devicePixelRatio:1};globalThis.ResizeObserver=class{observe(){} disconnect(){}};
const canvas=()=>{const context=new Proxy({createRadialGradient:()=>({addColorStop(){}}),measureText:text=>({width:text.length*5})},{get:(t,k)=>k in t?t[k]:()=>{},set:(t,k,v)=>{t[k]=v;return true;}});return{getContext:()=>context,getBoundingClientRect:()=>({width:1200,height:700})};};
const s=new Civilization(31);while(s.year<1900)s.tick();

test('land at the edge of the map has a coast like any other',()=>{
 const edge=s.land.filter(t=>[[1,0],[-1,0],[0,1],[0,-1]].some(([x,y])=>!s.tile(t.x+x,t.y+y)));assert.ok(edge.length,'this island reaches the edge');
 for(const t of edge)assert.equal(onShore(s,t),true);assert.equal(openSea(undefined),true);
 const r=new IslandRenderer(canvas(),s);r.draw(16);
});
test('only corners that stick out are rounded, and never where a street turns',()=>{
 let round=0;for(const t of s.land){const c=roundCorners(s,t);round+=c.filter(Boolean).length;if(c[2])assert.ok(!(t.road&&t.roadLinks?.length));if(!onShore(s,t))assert.deepEqual(c,[false,false,false,false]);}
 assert.ok(round>4);assert.equal(plotOutline(0,0,23,11.5,[false,false,false,false]).length,4);
 const soft=plotOutline(0,0,23,11.5,[true,true,true,true]);assert.ok(soft.every(([x,y])=>Number.isFinite(x+y)&&Math.abs(x)/23+Math.abs(y)/11.5<=1.0001));assert.ok(Math.max(...soft.map(p=>p[0]))<20);
});
test('jetty and sandbank lie in open water and stay put',()=>{
 for(const year of [300,1900]){const q=new Civilization(7);while(q.year<year)q.tick();const r=new IslandRenderer(canvas(),q);r.draw(16);const {jetty,bank}=coastExtras(r);
  if(jetty)assert.ok(openSea(q.tile(jetty.x+jetty.dx,jetty.y+jetty.dy)));if(bank)assert.ok(openSea(q.tile(bank.x,bank.y)));assert.ok(jetty||bank);assert.equal(coastExtras(r).bank,bank);}
});
