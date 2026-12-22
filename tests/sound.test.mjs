import test from 'node:test';
import assert from 'node:assert/strict';
import { Civilization } from '../src/simulation.js';
import { Soundscape, soundPlaces } from '../src/sound.js';

// A pretend audio card that keeps the books: which sounds started, how loud, and whether every number was usable.
function pretendAudio(){
 const log=[],bad=[];let now=0;
 const param=()=>{const check=(...n)=>{if(!n.every(Number.isFinite))bad.push(n);};return{value:0,setValueAtTime:check,linearRampToValueAtTime(v,t){check(v,t);this.peak=Math.max(this.peak||0,v);},exponentialRampToValueAtTime(v,t){check(v,t);if(v<=0)bad.push(['exp',v]);},setTargetAtTime(v,t,c){check(v,t,c);this.target=v;}};};
 const node=kind=>({kind,gain:param(),frequency:param(),detune:param(),connect(n){return n;},start(){log.push(this);},stop(){}});
 class Ctx{constructor(){this.sampleRate=8000;this.state='running';this.destination=node('out');}get currentTime(){return now;}createGain(){return node('gain');}createOscillator(){return node('tone');}createBiquadFilter(){return node('filter');}createBufferSource(){return node('noise');}createConvolver(){return node('room');}createBuffer(channels,length){const d=Array.from({length:channels},()=>new Float32Array(length));return{getChannelData:c=>d[c]};}async resume(){}async suspend(){}}
 return{Ctx,log,bad,go(seconds){now+=seconds;}};
}
const s=new Civilization(31);while(s.year<900)s.tick();

test('what lies in the middle of the view decides what you hear',()=>{
 const tile=(x,y)=>s.tile(x,y),beach=s.land.find(t=>t.building==='beach'),square=s.land.find(t=>t.building==='town-square'),farm=s.land.filter(t=>t.building==='farm').at(-1);
 const at=t=>soundPlaces(tile,t.x,t.y,2);assert.ok(at(beach).beach>at(square).beach);assert.ok(at(square).market>at(beach).market);assert.ok(at(farm).fields>.2);
 const sea=soundPlaces(tile,90,90,3);assert.equal(sea.water,1);assert.equal(sea.town,0);for(const v of Object.values(at(square)))assert.ok(v>=0&&v<=1);
});
test('every layer and effect plays with sound numbers, and nights are quieter',async()=>{
 const audio=pretendAudio();globalThis.window={AudioContext:audio.Ctx};const sound=new Soundscape();await sound.start();audio.log.length=0;
 const all={beach:1,woods:1,market:1,fields:1,town:1,water:1},run=night=>{const from=audio.log.length;for(let i=0;i<400;i++){audio.go(.4);sound.update({night,year:1950,building:true,close:.8,era:3,storm:i>350,place:all,summer:true});}return audio.log.length-from;};
 const day=run(false),dayVolume=sound.master.gain.target,night=run(true);assert.ok(night<day*.7,`${night} tegen ${day}`);assert.ok(sound.master.gain.target<dayVolume*.6);
 for(const type of ['rain','rumble','fire','nudge','wish','flood','treasure','rustle','bell','flutter','gulls','knock','chime-soft','animal','echo','splash','horn','whoosh','chime','fanfare','century','age'])sound.play(type);
 assert.deepEqual(audio.bad,[]);
});
