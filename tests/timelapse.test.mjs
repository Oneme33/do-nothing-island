import test from 'node:test';
import assert from 'node:assert/strict';
import { Civilization } from '../src/simulation.js';
import { recordFilm, filmReady, FILM_STEP, FILM_SECONDS } from '../src/filmlog.js';
import { IslandFilm, filmPosition, filmRecorder } from '../src/timelapse.js';
import { drawMedal, medalOn } from '../src/medal.js';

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
test('the film is as sharp as the screen, and only gets softer where a device cannot keep up',()=>{
 const sheet=canvas(),film=new IslandFilm(sheet,Civilization.restore(s.serialize()),{width:1200,height:700,dpr:2,adapt:true});assert.equal(sheet.width,2400);assert.equal(film.stage.width,2400);
 film.at=undefined;for(let i=0;i<30;i++)film.keepUp(i*16);assert.equal(film.dpr,2,'smooth stays sharp');for(let i=0;i<30;i++)film.keepUp(1000+i*50);assert.equal(film.dpr,1.5);assert.equal(sheet.width,1800);assert.equal(film.renderer.dpr,1.5);
 for(let i=0;i<200;i++)film.keepUp(4000+i*50);assert.equal(film.dpr,1,'never below one');assert.equal(film.renderer.width,1200,'the picture itself stays the same');film.close();
});
test('the medal shows the score in the colours of the island',()=>{
 const said=[],fills=new Set(),c=new Proxy({},{get:(t,k)=>k==='fillText'?text=>said.push(text):k in t?t[k]:(...a)=>{for(const v of a)if(typeof v==='number')assert.ok(Number.isFinite(v),String(k));},set:(t,k,v)=>{t[k]=v;if(k==='fillStyle'){assert.ok(!String(v).includes('NaN'));fills.add(v);}return true;}});
 for(const score of [0,74,100])drawMedal(c,{color:'#e2b84a',score,main:'#4f7f96',second:'#fbf7ec',top:score===100});assert.deepEqual([...new Set(said)],['0','74','100'],'only the score itself');assert.ok(fills.has('#4f7f96')&&fills.has('#e2b84a'));
 const sheet=canvas();assert.equal(medalOn(sheet,{score:50}),true);assert.ok(sheet.width>=240);assert.equal(medalOn({},{score:50}),false);
});
