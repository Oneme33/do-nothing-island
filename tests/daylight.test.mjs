import test from 'node:test';
import assert from 'node:assert/strict';
import { Civilization } from '../src/simulation.js';
import { IslandRenderer } from '../src/renderer.js';
import { daylightAt, seasonalLeaf, DAY_SECONDS, SEASON_DAYS } from '../src/daylight.js';

globalThis.matchMedia=()=>({matches:false});
globalThis.window={devicePixelRatio:2};
globalThis.ResizeObserver=class{observe(){} disconnect(){}};
function canvasHarness(){
 // This sheet keeps track of where things are drawn, so a mountain only hides what is really behind it.
 let m=[1,0,0,1,0,0];const kept=[],mul=(a,b,c,d,e,f)=>{const [A,B,C,D,E,F]=m;m=[A*a+C*b,B*a+D*b,A*c+C*d,B*c+D*d,A*e+C*f+E,B*e+D*f+F];};
 const moves={save(){kept.push(m);},restore(){m=kept.pop()||m;},translate(x,y){mul(1,0,0,1,x,y);},scale(x,y){mul(x,0,0,y,0,0);},rotate(a){mul(Math.cos(a),Math.sin(a),-Math.sin(a),Math.cos(a),0,0);},setTransform(...v){m=v;},getTransform:()=>({a:m[0],b:m[1],c:m[2],d:m[3],e:m[4],f:m[5]})};
 const fills=[],context=new Proxy({globalAlpha:1,createRadialGradient:()=>({addColorStop(){}}),measureText:text=>({width:text.length*5}),...moves},{get:(t,k)=>k in t?t[k]:k==='fill'?()=>fills.push(t.fillStyle):()=>{},set:(t,k,v)=>{if(typeof v==='number')assert.ok(Number.isFinite(v));t[k]=v;return true;}});
 return{canvas:{getContext:()=>context,getBoundingClientRect:()=>({width:1200,height:575})},context,fills};
}
test('a day turns from midnight to noon and back; seasons follow each other softly',()=>{
 assert.ok(daylightAt(0).night);assert.equal(daylightAt(DAY_SECONDS*.5).darkness,0);assert.ok(daylightAt(DAY_SECONDS*.25).dusk>.6,'sunrise glows');
 const names=[0,1,2,3].map(i=>daylightAt((i+.5)*DAY_SECONDS*SEASON_DAYS).seasonName);assert.deepEqual(names,['lente','zomer','herfst','winter']);
 const middle=daylightAt(2.5*DAY_SECONDS*SEASON_DAYS);assert.equal(middle.autumn,1);assert.equal(middle.winter,0);
 const edge=daylightAt(3*DAY_SECONDS*SEASON_DAYS);assert.ok(edge.autumn>0&&edge.winter>0,'autumn fades into winter');
 const off=daylightAt(0,false);assert.equal(off.darkness,0);assert.equal(off.seasonName,'zomer');
});
test('leaves keep their colour in summer, turn warm in autumn and keep transparency',()=>{
 const summer=daylightAt(1.5*DAY_SECONDS*SEASON_DAYS),autumn=daylightAt(2.5*DAY_SECONDS*SEASON_DAYS);
 assert.equal(seasonalLeaf('#6f8752',summer),'#6f8752');
 const turned=seasonalLeaf('#6f8752',autumn);assert.notEqual(turned,'#6f8752');assert.ok(parseInt(turned.slice(1,3),16)>0x6f,'more red');
 assert.match(seasonalLeaf('#a7b97755',autumn),/^#[0-9a-f]{6}55$/);
});
test('the island draws safely by night and in winter, with lit windows, and never changes the simulation',()=>{
 const sim=new Civilization(31);while(sim.year<300)sim.tick();const before=sim.serialize();
 const {canvas,fills}=canvasHarness(),renderer=new IslandRenderer(canvas,sim);
 renderer.dayClock=3.5*DAY_SECONDS*SEASON_DAYS+DAY_SECONDS*.02;renderer.draw(16);
 assert.ok(renderer.light.night);assert.equal(renderer.light.seasonName,'winter');
 assert.ok(fills.some(f=>/^rgba\(255,214,130,/.test(f)),'real windows light up at night');assert.ok(renderer.litWindows.length>0);assert.ok(fills.some(f=>/^rgba\(244,246,247,/.test(f)),'snow lies on the ground');
 renderer.dayNight=false;fills.length=0;renderer.draw(32);assert.equal(renderer.light.darkness,0);assert.ok(!fills.some(f=>/^rgba\(255,214,130,/.test(f)));assert.equal(renderer.litWindows.length,0);
 assert.equal(sim.serialize(),before);
});
import {randomDaylightStart} from '../src/daylight.js';
test('a visit starts on a morning in any of the four seasons',()=>{
 const seasons=[0,.3,.6,.99].map(roll=>daylightAt(randomDaylightStart(roll)));
 assert.deepEqual(seasons.map(l=>l.seasonName),['lente','zomer','herfst','winter']);
 for(const l of seasons){assert.equal(l.darkness,0);assert.ok(l.phase>.3&&l.phase<.35);}
});
import {lightHidden,lightBlocked} from '../src/daylight.js';
test('a window behind a house in front of it stays dark',()=>{
 const s=new Civilization(31),back=s.tile(4,-4),front=s.tile(5,-3);
 back.building='house';front.building=null;front.landform=null;front.buildSite=null;assert.equal(lightHidden(s,back),false);
 front.building='house';assert.equal(lightHidden(s,back),true);
 front.building='farm';assert.equal(lightHidden(s,back),false,'a field in front hides nothing');
});
test('a lit window behind a tree canopy is hidden by the recorded silhouette',()=>{
 const w={baseY:100,points:[[50,50],[70,50],[70,70],[50,70]]};
 assert.equal(lightBlocked({lightBlockers:[{x:60,y:60,rx:18,ry:16,depth:130}]},w),true,'tree in front covers the window');
 assert.equal(lightBlocked({lightBlockers:[{x:60,y:60,rx:18,ry:16,depth:90}]},w),false,'tree behind does not');
 assert.equal(lightBlocked({lightBlockers:[{x:160,y:160,rx:18,ry:16,depth:130}]},w),false,'tree beside it does not');
});
test('seasonal customs and night life draw safely in every season and at night',()=>{
 const s=new Civilization(31);while(s.year<400)s.tick();const before=s.serialize();
 for(const season of [0,1,2,3])for(const phase of [.02,.5]){const {canvas}=canvasHarness(),r=new IslandRenderer(canvas,s);r.dayClock=(season*SEASON_DAYS+phase)*DAY_SECONDS;r.time=30;assert.doesNotThrow(()=>r.draw(16));}
 assert.equal(s.serialize(),before);
});

test('lighthouse beam stays centered on its drawn lantern while growing, panning and zooming',async()=>{
 const {drawDaylight}=await import('../src/daylight.js');
 for(const age of [0,1,2,3,100])for(const zoom of [.68,1,1.55]){
  let m=[1,1,0,0],stack=[],lantern,beam;
  const point=(x,y)=>[m[0]*x+m[2],m[1]*y+m[3]];
  const ctx=new Proxy({
   save(){stack.push([...m]);},restore(){m=stack.pop();},
   setTransform(a,b,c,d,e,f){m=[a,d,e,f];},
   translate(x,y){m[2]+=x*m[0];m[3]+=y*m[1];},scale(x,y){m[0]*=x;m[1]*=y;},
   moveTo(x,y){beam??=point(x,y);}
  },{get:(t,k)=>k in t?t[k]:()=>{}});
  const tile={x:2,y:3,kind:'land',building:'lighthouse',builtYear:100};
  const r={ctx,sim:{year:100+age,age:{id:'classical'}},light:{darkness:1},dpr:2,width:800,height:600,zoom,origin:{x:340,y:210},dayClock:12,visibleTiles:[tile],p:()=>({x:46,y:57}),
   ellipse(x,y,rx,ry,color){if(color==='#fff6cf')lantern=point(x,y);},poly(){},line(){},diamond(){}};
  r.lighthouse=()=>IslandRenderer.prototype.lighthouse.call(r);
  ctx.setTransform(2,0,0,2,0,0);ctx.translate(r.origin.x,r.origin.y);ctx.scale(zoom,zoom);
  IslandRenderer.prototype.drawBuilding.call(r,tile);
  drawDaylight(r,r.light);
  assert.ok(lantern);assert.ok(beam);
  assert.ok(Math.abs(lantern[0]-beam[0])<1e-8&&Math.abs(lantern[1]-beam[1])<1e-8,`age ${age}, zoom ${zoom}: beam originates at lantern`);
 }
});
test('a mountain hides the lit windows behind it, not the ones in front',()=>{
 globalThis.matchMedia??=()=>({matches:false});globalThis.window??={devicePixelRatio:1};globalThis.ResizeObserver??=class{observe(){}disconnect(){}};
 const r=Object.create(IslandRenderer.prototype);r.ctx={getTransform:()=>({a:1,b:0,c:0,d:1,e:0,f:0})};r.screenPoint=(x,y)=>[x+200,y+300];r.lightBlockers=[];r.recordPeak(80);assert.equal(r.lightBlockers.length,3);
 const at=(x,y,baseY)=>({baseY,points:[[x-2,y-2],[x+2,y-2],[x+2,y+2],[x-2,y+2]]});
 assert.equal(lightBlocked(r,at(197,262,290)),true);assert.equal(lightBlocked(r,at(197,262,330)),false);assert.equal(lightBlocked(r,at(250,262,290)),false);
});
test('a statue is lit softly at night: no beam with an edge, and no lamp shining through the house in front',()=>{
 const sim=new Civilization(31);while(sim.year<60)sim.tick();const pools=[];
 const night=place=>{pools.length=0;const {canvas,context}=canvasHarness(),r=new IslandRenderer(canvas,sim);r.dayClock=DAY_SECONDS*(SEASON_DAYS+5.98);
  const own=context.createRadialGradient;context.createRadialGradient=(...a)=>{const light=own(...a);if(a[5]===1)pools.push(light);return{addColorStop:(stop,color)=>light.stops=[...(light.stops||[]),[stop,color]]};};place?.();r.draw(16);return pools.length;};
 const t=sim.land.find(t=>!t.building&&!t.landform&&!t.river&&[[1,0],[0,1],[1,1],[2,1],[1,2],[2,2]].every(([x,y])=>{const n=sim.tile(t.x+x,t.y+y);return n?.kind==='land'&&!n.building&&!n.landform;}));assert.ok(t);
 const before=night();t.building='statue';t.variant=.5;const lit=night();assert.ok(lit>before,'the statue has its own light');
 for(const light of pools)assert.match(light.stops?.at(-1)?.[1]||'rgba(0,0,0,0)',/,0\)$/,'every pool of light fades to nothing');
 sim.tile(t.x+2,t.y+1).building='house';sim.tile(t.x+1,t.y+2).building='house';assert.ok(night()<lit,'both lamps stand behind a house');
});
