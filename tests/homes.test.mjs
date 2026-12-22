import test from 'node:test';
import assert from 'node:assert/strict';
import { Civilization } from '../src/simulation.js';
import { homeShape, keepsView } from '../src/homes.js';
import { fieldOf, isPasture } from '../src/fields.js';
import { IslandRenderer } from '../src/renderer.js';

globalThis.matchMedia=()=>({matches:false});globalThis.window={devicePixelRatio:1};globalThis.ResizeObserver=class{observe(){} disconnect(){}};
const canvas=()=>{const context=new Proxy({createRadialGradient:()=>({addColorStop(){}}),measureText:text=>({width:text.length*5})},{get:(t,k)=>k in t?t[k]:()=>{},set:(t,k,v)=>{t[k]=v;return true;}});return{getContext:()=>context,getBoundingClientRect:()=>({width:1200,height:700})};};
const late=new Civilization(31);while(late.year<2100)late.tick();
const homes=late.land.filter(t=>['house','townhouse'].includes(t.building));

test('a late town has many shapes of home, and none of them takes over',()=>{
 const count={};for(const t of homes){const shape=homeShape(late,t);count[shape]=(count[shape]||0)+1;assert.equal(homeShape(late,t),shape);}
 assert.ok(Object.keys(count).length>=8,JSON.stringify(count));assert.ok(Math.max(...Object.values(count))<homes.length*.4,JSON.stringify(count));
 const early=new Civilization(31);while(early.year<500)early.tick();for(const t of early.houses)assert.equal(homeShape(early,t),'plain','old times keep their own houses');
});
test('homes and towers leave the view to the mountain open',()=>{
 const front=homes.filter(t=>keepsView(late,t));assert.ok(front.length);
 for(const t of front)assert.ok(['low','court','twin','plain'].includes(homeShape(late,t)));
 assert.equal(late.land.filter(t=>t.building==='tower'&&keepsView(late,t)).length,0);
});
test('neighbouring fields agree about where they join',()=>{
 const farms=late.land.filter(t=>t.building==='farm'),opposite=[2,3,0,1],step=[[-1,0],[0,-1],[1,0],[0,1]];let joined=0;
 for(const t of farms){const f=fieldOf(late,t);assert.equal(f.crop==='pasture',isPasture(t));f.sides.forEach((on,i)=>{if(!on)return;joined++;const n=late.tile(t.x+step[i][0],t.y+step[i][1]),g=fieldOf(late,n);assert.equal(g.crop,f.crop);assert.equal(g.sides[opposite[i]],true);});}
 assert.ok(joined>farms.length*.5);assert.ok(new Set(farms.map(t=>fieldOf(late,t).crop)).size>=4);
});
test('every shape and crop can be drawn in every season without broken numbers',()=>{
 const r=new IslandRenderer(canvas(),late),bad=[];const poly=r.poly.bind(r);r.poly=(points,...rest)=>{if(!points.flat().every(Number.isFinite))bad.push(points);poly(points,...rest);};
 for(const clock of [75,375,675,975]){r.dayClock=clock;r.draw(16);}assert.equal(bad.length,0);
});
