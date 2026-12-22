import test from 'node:test';
import assert from 'node:assert/strict';
import { Civilization } from '../src/simulation.js';
import { recordFilm, filmReady, FILM_STEP, FILM_SECONDS } from '../src/filmlog.js';
import { IslandFilm, filmPosition, filmRecorder } from '../src/timelapse.js';

globalThis.matchMedia=()=>({matches:false});globalThis.window={devicePixelRatio:1};globalThis.ResizeObserver=class{observe(){} disconnect(){}};
const canvas=()=>{const context=new Proxy({createRadialGradient:()=>({addColorStop(){}}),measureText:text=>({width:text.length*5}),getTransform:()=>({a:1,b:0,c:0,d:1,e:0,f:0})},{get:(t,k)=>k in t?t[k]:()=>{},set:(t,k,v)=>{t[k]=v;return true;}});return{getContext:()=>context,getBoundingClientRect:()=>({width:1280,height:720})};};
globalThis.document={createElement:()=>canvas()};
const s=new Civilization(31);while(s.year<700)s.tick();

test('the diary is small, regular and survives saving',()=>{
 const years=s.film.frames.map(f=>f[0]);assert.equal(years[0],1);for(let i=1;i<years.length;i++)assert.equal(years[i]-years[i-1],FILM_STEP);
 assert.ok(filmReady(s));assert.ok(JSON.stringify(s.film).length<20000);
 const again=Civilization.restore(s.serialize());for(let i=0;i<60;i++){s.tick();again.tick();}assert.deepEqual(again.film,s.film);assert.equal(recordFilm(s),false);
});
test('an island from before the diary simply starts one now',()=>{
 const old=JSON.parse(s.serialize());delete old.film;const sim=Civilization.restore(JSON.stringify(old));sim.tick();assert.equal(sim.film.frames.length,1);assert.equal(filmReady(sim),false);
});
test('the film grows from the first home to exactly today, without touching the island',()=>{
 const before=s.serialize(),film=new IslandFilm(canvas(),Civilization.restore(before)),houses=()=>film.sim.land.filter(t=>['hut','house'].includes(t.building)).length;
 film.draw(0);assert.equal(film.sim.year,1);const first=houses();film.draw(9);const half=houses(),middle=film.sim.year;assert.ok(middle>100&&middle<600,String(middle));film.draw(FILM_SECONDS);
 assert.equal(film.sim.year,s.year);assert.ok(first<half&&half<houses(),`${first} ${half} ${houses()}`);
 for(const t of s.land)assert.equal(film.sim.tile(t.x,t.y).building||null,t.building||null,`${t.x},${t.y}`);
 film.rewind();film.draw(0);assert.equal(film.sim.year,1);assert.equal(houses(),first);film.close();assert.equal(s.serialize(),before);
});
test('time only runs forward, and a browser without a recorder still shows the film',()=>{
 let last=-1;for(let t=0;t<=FILM_SECONDS;t+=.5){const at=filmPosition(t,108);assert.ok(at>=last&&at<=107);last=at;}assert.equal(last,107);assert.equal(filmRecorder(canvas()),null);
});
