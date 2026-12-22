import test from 'node:test';
import assert from 'node:assert/strict';
import { Civilization } from '../src/simulation.js';
import { IslandRenderer } from '../src/renderer.js';
import { residentOf, thoughtFor, THOUGHTS } from '../src/resident.js';
import { currentRelative } from '../src/family.js';
import { translate, setLanguage } from '../src/localization.js';

globalThis.matchMedia=()=>({matches:false});globalThis.window={devicePixelRatio:1};globalThis.ResizeObserver=class{observe(){} disconnect(){}};
const canvas=(width,height)=>{const context=new Proxy({createRadialGradient:()=>({addColorStop(){}}),measureText:text=>({width:text.length*5})},{get:(t,k)=>k in t?t[k]:()=>{},set:(t,k,v)=>{t[k]=v;return true;}});return{getContext:()=>context,getBoundingClientRect:()=>({width,height})};};
const s=new Civilization(31);while(s.year<500)s.tick();

test('a resident can be picked, is followed by the camera and is let go by dragging',()=>{
 const before=s.serialize(),r=new IslandRenderer(canvas(1200,700),s);let now=0;const run=n=>{for(let i=0;i<n;i++)r.draw(now+=16);};run(60);
 const index=[...Array(r.walkerCount()).keys()].find(i=>{const p=r.sampleWalker(i);return p&&Number.isFinite(p.x)&&p.alpha===1;}),p=r.sampleWalker(index);
 const picked=r.pickWalker(r.origin.x+p.x*r.zoom,r.origin.y+(p.y-5)*r.zoom);assert.notEqual(picked,null);assert.equal(r.pickWalker(-500,-500),null);
 r.followWalker(index);const zoom=r.zoom;run(400);assert.ok(r.follow);assert.ok(r.zoom>zoom);
 const x=r.origin.x+r.follow.x*r.zoom,y=r.origin.y+r.follow.y*r.zoom;assert.ok(x>300&&x<900&&y>150&&y<550,`${x},${y}`);
 r.setZoom(1.3,100,100);assert.ok(r.follow,'zooming keeps walking along');r.dragBy(20,0);assert.equal(r.follow,null);
 r.followWalker(index);r.recenter();assert.equal(r.follow,null);assert.equal(s.serialize(),before);
});
test('every resident has a steady identity and one of them holds the key',()=>{
 const people=Array.from({length:64},(_,i)=>residentOf(s,i));assert.deepEqual(people,Array.from({length:64},(_,i)=>residentOf(s,i)));
 assert.ok(new Set(people.map(p=>`${p.name} ${p.lastName}`)).size>40);for(const p of people)assert.ok(p.name&&p.lastName&&p.occupation&&p.quirk);
 const holder=people.filter(p=>/sleutel/.test(p.bond));assert.equal(holder.length,1);assert.equal(holder[0].name,currentRelative(s).name);assert.ok(people.some(p=>/Nazaat/.test(p.bond)));
});
test('thoughts fit the moment and exist in both languages',()=>{
 const step={stage:'road',target:{building:'bakery'}};assert.ok(THOUGHTS.bread.includes(thoughtFor(s,step,{turn:0})));assert.ok(THOUGHTS.watched.includes(thoughtFor(s,step,{turn:1})));
 assert.ok(THOUGHTS.fire.includes(thoughtFor(s,{stage:'road',target:{building:'house',fire:3}},{turn:4})));assert.ok(THOUGHTS.inside.includes(thoughtFor(s,{stage:'inside',target:{}},{turn:3})));
 for(let turn=0;turn<30;turn++)for(const light of [{},{night:true},{winter:1},{spring:1}])assert.ok(thoughtFor(s,step,{turn,light,index:turn}));
 setLanguage('en');for(const [kind,list] of Object.entries(THOUGHTS))for(const text of list){const full=kind==='inside'?`Sam ${text}`:text;const english=translate(full);assert.notEqual(english,full,full);assert.doesNotMatch(english,/\b(ik|niet|een|het|de)\b/,english);}setLanguage('nl');
});
