// A soundscape that grows with the island, synthesised in the browser: no audio files.
// The music never repeats a tune: each age has its own instrument, chords and scale, and a phrase now and then.
export const ERA_MUSIC=[
 {name:'begin',root:130.81,scale:[0,2,4,7,9],chords:[[0,7],[5,12],[-3,4],[0,7]],pad:'sine',lead:'flute',octave:2,gap:1.25},
 {name:'oude wereld',root:146.83,scale:[0,2,3,5,7,9,10],chords:[[0,3,7],[5,9,12],[3,7,10],[-2,5,10]],pad:'triangle',lead:'lute',octave:2,gap:1},
 {name:'stoomtijd',root:174.61,scale:[0,2,4,5,7,9,11],chords:[[0,4,7],[5,9,12],[-3,4,9],[7,11,14]],pad:'triangle',lead:'musicbox',octave:3,gap:.9},
 {name:'moderne tijd',root:155.56,scale:[0,2,4,7,9,11],chords:[[0,4,7,11],[-3,4,7,12],[5,9,12,16],[7,11,14,17]],pad:'sine',lead:'epiano',octave:2,gap:1.1},
 {name:'toekomst',root:110,scale:[0,2,4,6,7,9,11],chords:[[0,7,14],[2,9,14],[5,12,16],[4,11,16]],pad:'sine',lead:'glass',octave:3,gap:1.3}
];
const semis=(root,n)=>root*Math.pow(2,n/12);
const HEARD={beach:'beach',forest:'woods',tree:'woods',park:'woods','original-tree':'woods','royal-garden':'woods','castle-garden':'woods',market:'market',shop:'market',bakery:'market',cafe:'market','town-square':'market',fairground:'market',farm:'fields',garden:'fields','petting-farm':'fields',hut:'town',house:'town',townhouse:'town',tower:'town',school:'town',dock:'water',harbor:'water'};
// What lies around the middle of the view, from 0 to 1 per kind of place. The nearest tiles count most.
export function soundPlaces(tile,cx,cy,reach){
 const sum={beach:0,woods:0,market:0,fields:0,town:0,water:0};let total=0;
 for(let dx=-reach;dx<=reach;dx++)for(let dy=-reach;dy<=reach;dy++){
  const d=Math.hypot(dx,dy);if(d>reach+.3)continue;const w=1/(1+d*.55),t=tile(cx+dx,cy+dy),kind=!t||t.kind==='water'&&!t.building?'water':HEARD[t.building];total+=w;if(kind)sum[kind]+=w;
 }
 for(const k in sum)sum[k]=Math.min(1,sum[k]/total*({market:3,beach:2.4,woods:2,fields:1.6,town:1.3,water:1.1}[k]));
 return sum;
}
export class Soundscape{
 constructor(){
  const Audio=window.AudioContext||window.webkitAudioContext;if(!Audio)throw new Error('unavailable');
  this.ctx=new Audio();this.master=this.ctx.createGain();this.master.gain.value=.9;
  // Everything passes a soft top, so nothing is sharp, and a little of it lingers in a small wooden room.
  const soft=this.ctx.createBiquadFilter();soft.type='highshelf';soft.frequency.value=2600;soft.gain.value=-7;this.master.connect(soft).connect(this.ctx.destination);
  try{const room=this.ctx.createConvolver(),wet=this.ctx.createGain();room.buffer=this.room(1.5);wet.gain.value=.22;soft.connect(room).connect(wet).connect(this.ctx.destination);}catch{/* Without the room it is simply a drier island. */}
  // Two buses: effects and ambience on one, music (softened by a gentle low-pass) on the other.
  this.sfx=this.ctx.createGain();this.sfx.connect(this.master);
  this.musicBus=this.ctx.createGain();this.musicBus.gain.value=.5;const warm=this.ctx.createBiquadFilter();warm.type='lowpass';warm.frequency.value=2400;this.musicBus.connect(warm).connect(this.master);
  this.musicStep=0;this.melody=0;
  this.enabled=false;this.next={};this.brown=this.noise(4,true);this.white=this.noise(2,false);this.sea();
 }
 noise(seconds,brown){
  const b=this.ctx.createBuffer(1,this.ctx.sampleRate*seconds,this.ctx.sampleRate),d=b.getChannelData(0);let last=0;
  for(let i=0;i<d.length;i++){const w=Math.random()*2-1;if(brown){last=(last+.02*w)/1.02;d[i]=last*3.5;}else d[i]=w;}
  return b;
 }
 room(seconds){
  const rate=this.ctx.sampleRate,b=this.ctx.createBuffer(2,Math.floor(rate*seconds),rate);
  for(let ch=0;ch<2;ch++){const d=b.getChannelData(ch);let last=0;for(let i=0;i<d.length;i++){last+=.32*((Math.random()*2-1)-last);d[i]=last*Math.pow(1-i/d.length,3.2);}}
  return b;
 }
 sea(){
  const c=this.ctx,src=c.createBufferSource(),filter=c.createBiquadFilter(),gain=c.createGain(),lfo=c.createOscillator(),depth=c.createGain();
  src.buffer=this.brown;src.loop=true;filter.type='lowpass';filter.frequency.value=420;gain.gain.value=.11;this.seaGain=gain;
  lfo.frequency.value=.13;depth.gain.value=.028;lfo.connect(depth).connect(gain.gain);src.connect(filter).connect(gain).connect(this.sfx);src.start();lfo.start();
 }
 async start(){await this.ctx.resume();this.enabled=true;}
 async stop(){await this.ctx.suspend();this.enabled=false;}
 pause(){if(this.ctx.state==='running')this.ctx.suspend();}
 resume(){if(this.enabled)this.ctx.resume();}
 // Volumes from 0 to 1; music sits well under the island's own sounds.
 setVolumes({music=.5,effects=1}={}){const now=this.ctx.currentTime;this.musicBus.gain.setTargetAtTime(Math.max(0,Math.min(1,music))*.9,now,.3);this.sfx.gain.setTargetAtTime(Math.max(0,Math.min(1,effects)),now,.3);}
 tone(freq,duration,{type='sine',volume=.05,delay=0,to=null,bus=null}={}){
  const c=this.ctx,t=c.currentTime+delay,o=c.createOscillator(),g=c.createGain();o.type=type;o.frequency.setValueAtTime(freq,t);if(to)o.frequency.exponentialRampToValueAtTime(to,t+duration);
  g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(volume,t+Math.min(.035,duration*.22));g.gain.exponentialRampToValueAtTime(.0001,t+duration);o.connect(g).connect(bus||this.sfx);o.start(t);o.stop(t+duration+.05);
 }
 hiss(duration,{volume=.05,delay=0,filter='lowpass',frequency=800,attack=.02}={}){
  const c=this.ctx,t=c.currentTime+delay,s=c.createBufferSource(),f=c.createBiquadFilter(),g=c.createGain();s.buffer=this.white;f.type=filter;f.frequency.value=frequency;
  g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(volume,t+attack);g.gain.exponentialRampToValueAtTime(.0001,t+duration);s.connect(f).connect(g).connect(this.sfx);s.start(t,Math.random());s.stop(t+duration+.05);
 }
 // A slow swell for chords: long attack and release, two slightly detuned voices.
 pad(freq,duration,{type='sine',volume=.012,delay=0,attack=2.4}={}){
  const c=this.ctx,t=c.currentTime+delay,g=c.createGain();g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(volume,t+attack);g.gain.setValueAtTime(volume,t+Math.max(attack,duration-2.5));g.gain.linearRampToValueAtTime(0,t+duration);g.connect(this.musicBus);
  for(const detune of [-4,4]){const o=c.createOscillator();o.type=type;o.frequency.value=freq;o.detune.value=detune;o.connect(g);o.start(t);o.stop(t+duration+.1);}
 }
 // One melody note, in the voice of the age.
 lead(kind,freq,{delay=0,volume=.02}={}){
  const c=this.ctx,t=c.currentTime+delay,bus=this.musicBus;
  if(kind==='flute'){const o=c.createOscillator(),g=c.createGain(),lfo=c.createOscillator(),depth=c.createGain();o.frequency.value=freq;lfo.frequency.value=5;depth.gain.value=freq*.006;lfo.connect(depth).connect(o.frequency);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(volume,t+.18);g.gain.linearRampToValueAtTime(volume*.7,t+.8);g.gain.linearRampToValueAtTime(0,t+1.4);o.connect(g).connect(bus);o.start(t);lfo.start(t);o.stop(t+1.5);lfo.stop(t+1.5);}
  else if(kind==='lute'){this.tone(freq,1.3,{type:'triangle',volume,delay,bus});this.tone(freq*2,.5,{volume:volume*.25,delay,bus});}
  else if(kind==='musicbox'){this.tone(freq,1.6,{volume,delay,bus});this.tone(freq*4,.4,{volume:volume*.18,delay,bus});}
  else if(kind==='epiano'){this.tone(freq,2.2,{volume,delay,bus});this.tone(freq*2,1,{volume:volume*.3,delay,bus});this.tone(freq*1.003,2,{volume:volume*.5,delay,bus});}
  else{this.pad(freq,2.6,{volume:volume*.9,delay,attack:.5});this.tone(freq*2,1.8,{volume:volume*.25,delay:delay+.05,bus});}
 }
 // Every chord change: a soft pad and, now and then, a short wandering phrase. Night plays less and lower.
 music(era,night){
  const now=this.ctx.currentTime;if((this.next.music||0)>now)return;
  const m=ERA_MUSIC[Math.max(0,Math.min(ERA_MUSIC.length-1,era))],chord=m.chords[this.musicStep%m.chords.length],length=(7.5+Math.random()*2.5)*m.gap;
  this.next.music=now+length;this.musicStep++;
  const quiet=night?.45:1;
  for(const n of chord)this.pad(semis(m.root,n),length+2.5,{type:m.pad,volume:.016*quiet});
  if(Math.random()<(night?.2:.62)){
   const notes=3+Math.floor(Math.random()*3),step=(.42+Math.random()*.3)*m.gap;
   for(let i=0;i<notes;i++){this.melody=Math.max(0,Math.min(m.scale.length*2-1,this.melody+[-2,-1,-1,1,1,2][Math.floor(Math.random()*6)]));
    const degree=this.melody%m.scale.length,octave=Math.floor(this.melody/m.scale.length)+m.octave;
    this.lead(m.lead,semis(m.root,m.scale[degree]+12*(octave-1)),{delay:1.2+i*step,volume:.026*quiet});}
  }
 }
 // Called a few times a second with the island's state; each layer keeps its own loose rhythm.
 // close: 0 when the whole island is in view, 1 when zoomed right in. Closer means more town and less sea.
 update({night=false,year=1,building=false,close=0,era=0,storm=false,place={},winter=false,summer=false}={}){
  if(!this.enabled)return;
  this.music(era,night);
  const now=this.ctx.currentTime,quiet=night?.4:1,due=(key,gap)=>{if((this.next[key]||0)>now)return false;this.next[key]=now+gap*(.6+Math.random()*.8);return true;};
  // What you look at is what you hear: near the beach more sea, in the woods more birds, at the market more people.
  const {beach=0,woods=0,market=0,fields=0,town=0,water=0}=place,near=.35+close*.65,shore=Math.max(beach,water);
  this.master.gain.setTargetAtTime(night?.42:.9,now,2.5);this.seaGain?.gain.setTargetAtTime(.11*(1-.65*close*(1-shore))*(night?.8:1)*(1+shore*.35),now,1.2);
  if(!night&&!storm&&due('birds',(winter?11:4.5)-close*2-woods*1.6))this.bird(close,woods,shore);
  if(beach>.1&&due('wash',5.2)){this.hiss(3.4,{volume:.027*beach*near*quiet,filter:'bandpass',frequency:620,attack:1.3});this.hiss(2.2,{volume:.011*beach*near*quiet,filter:'highpass',frequency:1900,attack:.5,delay:1.5});}
  if(beach>.2&&!night&&summer&&due('play',9))for(let i=0;i<3;i++)this.tone(640+Math.random()*260,.16,{volume:.008*near,delay:i*.21+Math.random()*.08,to:520+Math.random()*320});
  if(woods>.15&&due('leaves',4.6))this.hiss(2.6,{volume:.013*woods*near*quiet,filter:'bandpass',frequency:winter?900:2100,attack:1.1});
  if(market>.08&&!night&&due('murmur',1.5)){for(let i=0;i<3;i++)this.hiss(.5+Math.random()*.5,{volume:.012*market*near,delay:i*.34+Math.random()*.2,filter:'bandpass',frequency:320+Math.random()*420,attack:.12});if(Math.random()<.4)this.tone(1700+Math.random()*500,.14,{volume:.007*market*near,delay:.4});}
  if(fields>.18&&!night&&due('herd',10)){const low=Math.random()<.5;this.tone(low?165:300,low?.9:.42,{type:'triangle',volume:.02*fields*near,to:low?128:262});if(!low)this.tone(292,.36,{type:'triangle',volume:.016*fields*near,delay:.5,to:258});}
  if(fields>.18&&summer&&!night&&due('bees',6))this.tone(196,1.8,{type:'triangle',volume:.006*fields*near,to:214});
  if(town>.25&&!night&&year>=1880&&close>.35&&due('bicycle',17)){this.tone(1865,.3,{volume:.011*near});this.tone(1865,.4,{volume:.011*near,delay:.17});}
  if(night&&due('owl',26-woods*10)){this.tone(350,.45,{volume:.02,to:330});this.tone(350,.7,{volume:.02,delay:.7,to:306});}
  if(close>.25&&!night&&due('voices',2.2))this.hiss(1.6,{volume:.012*close*quiet,filter:'bandpass',frequency:500+Math.random()*500,attack:.4});
  if(close>.3&&!night&&due('steps',1.4+(1-town)*1.2)){if(year>=600&&year<1920){for(let i=0;i<4;i++)this.hiss(.04,{volume:.05*close,delay:i*.18,filter:'bandpass',frequency:1100,attack:.002});}else for(let i=0;i<3;i++)this.hiss(.03,{volume:.03*close,delay:i*.25,filter:'highpass',frequency:2400,attack:.002});}
  if(close>.3&&year>=1955&&due('cars',3))this.hiss(1.8,{volume:.02*close*quiet,frequency:200,attack:.7});
  if(building&&!night&&due('hammer',3))for(let i=0;i<2;i++)this.hiss(.06,{volume:.07,delay:i*.32,filter:'bandpass',frequency:1800,attack:.003});
  if(year>=600&&due('bell',50))for(const [f,v] of [[523,.05],[1046,.02],[784,.015]])this.tone(f,3,{volume:v*quiet});
  if(year>=1860&&year<1990&&!night&&due('tram',35)){this.tone(880,.35,{volume:.035});this.tone(1175,.35,{volume:.03,delay:.18});}
  if(year>=1920&&due('traffic',7))this.hiss(2.4,{volume:.014*quiet,frequency:260,attack:.9});
  if(storm&&due('wind',3))this.hiss(3.4,{volume:.026,filter:'bandpass',frequency:380+Math.random()*200,attack:1.2});
  if(night&&!winter&&due('crickets',4.5))for(let i=0;i<3;i++)this.tone(3900,.05,{type:'triangle',volume:.0045,delay:i*.09});
 }
 // A cheerful little tune, once at the start of each party.
 festive(key){
  if(!this.enabled||this.lastParty===key)return;this.lastParty=key;
  const tune=[523,659,784,659,698,880,784,659,587,698,659,523];tune.forEach((f,i)=>this.tone(f,.28,{type:'triangle',volume:.025,delay:i*.26}));
  for(let i=0;i<6;i++)this.tone(131,.18,{volume:.03,delay:i*.52});
 }
 bird(close,woods=0,shore=0){
  const flock=['song','blackbird','sparrow'];if(woods>.12||close<=.5)flock.push('cuckoo','woodpecker');if(shore>.15||close<=.5)flock.push('gull','gull');
  const kind=flock[Math.floor(Math.random()*flock.length)];
  if(kind==='song'){const b=2600+Math.random()*900;for(let i=0;i<7;i++)this.tone(i%2?b*1.18:b,.06,{volume:.025,delay:i*.07});}
  else if(kind==='blackbird'){[1568,1760,1397,1975,1568].forEach((f,i)=>this.tone(f*(.95+Math.random()*.1),.16,{volume:.025,delay:i*.18,to:f*1.08}));}
  else if(kind==='sparrow'){for(let i=0;i<3;i++)this.tone(3200+Math.random()*600,.05,{volume:.022,delay:i*.11});}
  else if(kind==='cuckoo'){this.tone(659,.28,{volume:.03});this.tone(523,.4,{volume:.03,delay:.34});}
  else if(kind==='woodpecker'){for(let i=0;i<9;i++)this.hiss(.02,{volume:.05,delay:i*.045,filter:'bandpass',frequency:900,attack:.001});}
  else{for(let i=0;i<2;i++)this.tone(1080,.34,{type:'triangle',volume:.012,delay:i*.4,to:690});}
 }
 play(type){
  if(!this.enabled)return;
  if(type==='rain'){
   // A shower: soft hiss rising and falling, a lower patter underneath, and drops that land on leaves and roofs.
   this.hiss(3.6,{volume:.06,filter:'highpass',frequency:1800,attack:.9});this.hiss(3.2,{volume:.04,filter:'bandpass',frequency:700,attack:1.1});
   for(let i=0;i<18;i++){const f=2400+Math.random()*1600;this.tone(f,.06,{volume:.008+Math.random()*.008,delay:.2+Math.random()*3,to:f*.6});}
  }
  else if(type==='rumble'){
   // A deep thud, a rolling growl and two small aftershocks.
   this.tone(55,2.2,{volume:.13,to:30});this.tone(82,1.2,{type:'triangle',volume:.05,to:41});this.hiss(2,{volume:.07,frequency:120,attack:.08});
   for(const d of [1.4,2.1])this.tone(46,.5,{volume:.07,delay:d,to:34});for(let i=0;i<6;i++)this.hiss(.05,{volume:.03,delay:.3+Math.random()*1.4,filter:'bandpass',frequency:1400,attack:.002});
  }
  else if(type==='fire'){
   // A whoosh as it catches, then crackles and pops.
   this.hiss(.9,{volume:.05,filter:'bandpass',frequency:500,attack:.15});this.hiss(2.6,{volume:.03,filter:'bandpass',frequency:1100,attack:.5});
   for(let i=0;i<22;i++)this.hiss(.02+Math.random()*.03,{volume:.03+Math.random()*.04,delay:.2+Math.random()*2.4,filter:'highpass',frequency:2000+Math.random()*2500,attack:.001});
  }
  else if(type==='nudge'||type==='repair'){for(let i=0;i<3;i++)this.hiss(.05,{volume:.06,delay:i*.14,filter:'bandpass',frequency:1100,attack:.002});[659,784,988].forEach((f,i)=>this.tone(f,.6,{volume:.025,delay:.45+i*.09}));}
  else if(type==='wish'){this.tone(1319,.5,{volume:.018});this.tone(1976,.7,{volume:.014,delay:.16});}
  else if(type==='flood'){this.hiss(3,{volume:.07,frequency:320,attack:.6});this.hiss(2.4,{volume:.03,filter:'bandpass',frequency:900,attack:.8,delay:.4});}
  else if(type==='treasure'){[1047,1319,1568,2093].forEach((f,i)=>this.tone(f,.4,{type:'triangle',volume:.025,delay:i*.07}));}
  else if(type==='rustle'){this.hiss(.5,{volume:.03,filter:'bandpass',frequency:3200,attack:.08});this.hiss(.6,{volume:.02,filter:'bandpass',frequency:2300,attack:.1,delay:.28});}
  else if(type==='bell'){for(let i=0;i<3;i++){this.tone(523,2.4,{volume:.032,delay:i*1.05});this.tone(1244,1.2,{volume:.01,delay:i*1.05});this.tone(262,2,{volume:.014,delay:i*1.05});}}
  else if(type==='flutter'){for(let i=0;i<7;i++)this.hiss(.05,{volume:.022,delay:i*.07,filter:'bandpass',frequency:1300+i*90,attack:.01});}
  else if(type==='gulls'){for(let i=0;i<3;i++)this.tone(1250-i*60,.26,{type:'triangle',volume:.014,delay:i*.24,to:780});}
  else if(type==='knock'){for(const d of [0,.16])this.hiss(.05,{volume:.06,delay:d,filter:'bandpass',frequency:420,attack:.002});this.tone(660,.35,{volume:.012,delay:.5,to:740});}
  else if(type==='shutter'){for(const [d,f] of [[0,2600],[.09,1500]])this.hiss(.045,{volume:.09,delay:d,filter:'bandpass',frequency:f,attack:.002});}
  else if(type==='chime-soft'){[1568,2093].forEach((f,i)=>this.tone(f,.8,{volume:.01,delay:i*.14}));}
  else if(type==='animal'){this.tone(196,.7,{type:'triangle',volume:.03,to:150});this.tone(392,.5,{volume:.008,to:300});}
  else if(type==='echo'){[0,.75,1.5].forEach((d,i)=>{this.tone(440,.22,{volume:.024/(1+i*1.4),delay:d});this.tone(349,.34,{volume:.024/(1+i*1.4),delay:d+.2});});}
  else if(type==='splash'){this.hiss(.35,{volume:.035,filter:'bandpass',frequency:1500,attack:.01});this.tone(620,.12,{volume:.014,delay:.05,to:980});this.hiss(.4,{volume:.03,filter:'bandpass',frequency:1100,attack:.01,delay:.85});}
  else if(type==='horn'){this.tone(98,2.2,{type:'triangle',volume:.03,to:92});this.tone(147,2,{type:'triangle',volume:.014,to:139});}
  else if(type==='whistle'){for(const [d,l] of [[0,.5],[.7,1.3]])for(const f of [698,831,1047])this.tone(f,l,{type:'triangle',volume:.016,delay:d,to:f*.97});this.hiss(1.8,{volume:.03,filter:'highpass',frequency:2400,attack:.1});for(let i=0;i<6;i++)this.hiss(.12,{volume:.03,delay:2+i*.34,filter:'bandpass',frequency:520,attack:.02});}
  else if(type==='toot'){for(const d of [0,.32]){this.tone(392,.2,{type:'triangle',volume:.03,delay:d});this.tone(494,.2,{type:'triangle',volume:.02,delay:d});}}
  else if(type==='whoosh'){this.hiss(2.4,{volume:.05,filter:'bandpass',frequency:600,attack:.8});}
  else if(type==='chime'){[1319,1568,1976].forEach((f,i)=>this.tone(f,1.4,{volume:.02,delay:i*.22}));}
  else if(type==='fanfare'){[[523,0],[659,.12],[784,.24],[1047,.4]].forEach(([f,d])=>this.tone(f,d===.4?.7:.18,{type:'triangle',volume:.03,delay:d}));}
  else if(type==='century'){for(let i=0;i<4;i++){this.tone(392,2.2,{volume:.045,delay:i*1.1});this.tone(784,1.6,{volume:.015,delay:i*1.1});}}
  else if(type==='age'){[392,523,659,784].forEach((f,i)=>this.tone(f,1.1,{type:'triangle',volume:.03,delay:i*.28}));}
 }
}
