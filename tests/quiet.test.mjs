import test from 'node:test';
import assert from 'node:assert/strict';
import { Civilization } from '../src/simulation.js';
import { IslandRenderer } from '../src/renderer.js';
import { advanceQuiet, QUIET_CATALOG } from '../src/quiet.js';
import { COLLECTION_CATALOG, collectIsland, readCollection } from '../src/collection.js';
import { translate, setLanguage } from '../src/localization.js';

globalThis.matchMedia=()=>({matches:false});globalThis.window={devicePixelRatio:1};globalThis.ResizeObserver=class{observe(){} disconnect(){}};
const canvas=(width,height)=>{const context=new Proxy({createRadialGradient:()=>({addColorStop(){}}),measureText:text=>({width:text.length*5})},{get:(t,k)=>k in t?t[k]:()=>{},set:(t,k,v)=>{t[k]=v;return true;}});return{getContext:()=>context,getBoundingClientRect:()=>({width,height})};};
const at=(seed,year)=>{const s=new Civilization(seed);while(s.year<year)s.tick();return s;};

test('silence brings a deer, then a fox, then seals; one touch sends them all away',()=>{
 const s=at(31,900),r=new IslandRenderer(canvas(1200,700),s);r.draw(16);const before=s.serialize();
 const wait=(from,to)=>{const seen=[];for(let still=from;still<=to;still++){r.time+=1;seen.push(...advanceQuiet(r,still));r.draw(r.lastFrame+16);}return seen;},here=()=>[...r.guests].filter(([,g])=>!g.away).map(([id])=>id);
 assert.deepEqual(wait(0,59),[]);assert.deepEqual(here(),[]);
 assert.deepEqual(wait(60,170),['deer']);const next=wait(180,290);assert.ok(next.includes('fox')&&!next.includes('seals'));assert.ok(wait(300,400).includes('seals'));
 for(let still=401;still<700&&here().length<2;still++)wait(still,still);assert.ok(here().length>=2);
 r.time+=.1;advanceQuiet(r,0);assert.ok([...r.guests.values()].filter(g=>!g.away).every(g=>g.startled));
 r.time+=3;advanceQuiet(r,2);assert.deepEqual(here(),[],'gone within moments');assert.equal(s.serialize(),before,'the island never noticed');
});
test('there is room for quiet guests on young and old islands, on a desktop and on a phone',()=>{
 for(const [seed,year] of [[31,400],[7,1500],[42,2050]]){const s=at(seed,year);for(const [w,h] of [[1200,700],[390,780]]){
  const r=new IslandRenderer(canvas(w,h),s);for(let i=0;i<40;i++)r.draw(i*16);const found=new Set();
  for(let i=0;i<40;i++){r.time+=5;advanceQuiet(r,900);for(const [id,g] of r.guests)if(!g.away){found.add(id);assert.equal(s.tile(g.x,g.y).kind,'land');const p=r.point(g.x,g.y);assert.ok(p.x>0&&p.x<w&&p.y>0&&p.y<h);}}
  assert.ok(found.size>=2,`${seed} ${year} ${w}: ${[...found]}`);
 }}
});
test('what you saw is kept in the collection, in both languages',()=>{
 const s=at(12,30),book=readCollection(null);s.collectionRecords={...s.collectionRecords,'quiet:fox':28};assert.equal(collectIsland(book,s),true);assert.deepEqual(book.entries['quiet:fox'],{seed:12,year:28});
 setLanguage('en');for(const q of QUIET_CATALOG){assert.ok(COLLECTION_CATALOG.some(c=>c.id===`quiet:${q.id}`&&c.group==='quiet'));for(const text of [q.title,q.description,q.hint,q.seen].filter(Boolean))assert.notEqual(translate(text),text,text);}setLanguage('nl');
});
