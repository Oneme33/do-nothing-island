import {wishTally,helpWeighed} from './wishes.js';
import {COMMISSIONS} from './commissions.js';
import {NEEDS,needsOf,tasteOf,justRight} from './balance.js';
import {whisperStates,SECRET_WORTH} from './whispers.js';
const score100=n=>Math.round(Math.max(0,Math.min(100,n)));
const scoreCap=v=>Math.min(1,Math.max(0,v));
// The island inspection ('de eilandkeur'): seven parts, 100 points. Living well together is worth 80; the last 20 are secrets. Nearly everything has a middle: too little help
// costs, too much help costs more, and a town can have one bandstand too many. Where the middle lies differs per island.
const has=(s,type)=>s.land.some(t=>t.building===type);
export const ISLAND_CHECKLIST=[
 {id:'square',label:'Een dorpsplein',done:s=>!!s.square?.builtYear,at:'town-square'},
 {id:'harbor',label:'Een haven',done:s=>[...s.tiles.values()].some(t=>t.building==='harbor'||t.building==='dock')},
 {id:'lighthouse',label:'Een vuurtoren',done:s=>has(s,'lighthouse'),at:'lighthouse'},
 {id:'castle',label:'Een kasteel met slotgracht',done:s=>!!s.court,at:'palace'},
 {id:'watermill',label:'Een watermolen',done:s=>has(s,'watermill'),at:'watermill'},
 {id:'petting-farm',label:'Een kinderboerderij',done:s=>has(s,'petting-farm'),at:'petting-farm'},
 {id:'museum',label:'Een museum',done:s=>has(s,'museum'),at:'museum'},
 {id:'observatory',label:'Een sterrenwacht',done:s=>has(s,'observatory'),at:'observatory'},
 {id:'circus',label:'Een circus',done:s=>has(s,'circus'),at:'circus'},
 {id:'zoo',label:'Een dierentuin',done:s=>has(s,'zoo'),at:'zoo'},
 {id:'ice-cream',label:'Een ijssalon',done:s=>has(s,'ice-cream'),at:'ice-cream'},
 {id:'greenhouse',label:'Een kas',done:s=>has(s,'greenhouse'),at:'greenhouse'},
 {id:'station',label:'Een treinstation',done:s=>has(s,'station'),at:'station'},
 {id:'pool',label:'Een zwembad',done:s=>has(s,'pool'),at:'pool'},
 {id:'theme-park',label:'Een pretpark',done:s=>has(s,'theme-park'),at:'theme-park'},
 {id:'spaceport',label:'Een ruimtehaven',done:s=>has(s,'spaceport'),at:'spaceport'},
 {id:'beaches',label:'Drie stranden',done:s=>(s.coast?.beaches?.length||0)>=3},
 {id:'statues',label:'Drie standbeelden',done:s=>(s.monuments?.length||0)>=3},
 {id:'famous',label:'Vijf beroemde eilanders',done:s=>(s.famous?.length||0)>=5},
 {id:'islets',label:'Bewoonde buureilandjes',done:s=>!!s.islets?.list?.length&&s.islets.list.every(i=>i.houses>=i.cap)},
 {id:'finds',label:'Vier opgravingen',done:s=>(s.digs?.finds?.length||0)>=4},
 {id:'treasure',label:'Een gevonden schat',done:s=>(s.coast?.treasures?.length||0)>=1},
 {id:'green',label:'Een groene gordel',done:s=>greenShare(s)>=.1},
 {id:'commission',label:'Een cadeau van de bewoners',done:s=>(s.commissions?.built?.length||0)>=1},
 {id:'gifts',label:'Zes verschillende cadeaus',done:s=>new Set((s.commissions?.built||[]).map(g=>g.type)).size>=6},
 {id:'hand',label:'Een standbeeld voor jou',done:s=>(s.monuments||[]).some(m=>m.kind==='hand')}
];
const GREEN=new Set(['park','forest','tree','original-tree','garden','castle-garden','royal-garden','rose-garden']);
export function greenShare(s){return s.land.length?s.land.filter(t=>GREEN.has(t.building)).length/s.land.length:0;}
export function scoreInputs(s){
 const helped=wishTally(s,'helped'),missed=wishTally(s,'expired')+wishTally(s,'independent'),ledger=s.interventionLedger||[];
 return{helped,independent:wishTally(s,'independent'),missed,helpShare:helped+missed?helped/(helped+missed):0,weighed:helpWeighed(s).asked?helpWeighed(s).helped/helpWeighed(s).asked:0,unrequested:Math.max(0,(s.interferences||0)-helped),
  tests:ledger.filter(e=>!e.asked&&(e.type==='fire'||e.type==='rumble')).length,
  hungry:s.hungryYears||0,lost:s.lostBuildings||0,rescued:s.rescuedFires||0,rebuilt:s.rebuiltFires||0,abandoned:s.storyStats?.abandoned||0,ruins:s.land.filter(t=>t.building==='ruins').length,green:greenShare(s)};
}
export const SCORE_MAX={balans:25,band:20,welzijn:10,natuur:12,veerkracht:8,verzameling:5,geheimen:20};
export const SCORE_RECIPE='De keurmeester legt niet uit hoe er gerekend wordt. Wel zuchtte die een keer: “Alles met mate. Ook het met mate.” En elk eiland denkt daar anders over.';
export const SCORE_LEVELS=[
 {min:100,id:'perfect',title:'Het Perfecte Eiland',line:'Alles erop en eraan, en iedereen tevreden. Dit eiland wordt in verre landen op ansichtkaarten gezet.',color:'#c98fb0'},
 {min:85,id:'gold',title:'Een geweldig eiland',line:'Bijna alles wat een eiland kan hebben, en een gelukkig volk.',color:'#e2b84a'},
 {min:70,id:'silver',title:'Een prachtig eiland',line:'Veel om trots op te zijn, met hier en daar een gemiste kans.',color:'#b9c2c4'},
 {min:50,id:'bronze',title:'Een fijn eiland',line:'Een goed leven, met hier en daar iets te veel of te weinig.',color:'#c58b5c'},
 {min:0,id:'plain',title:'Een eiland',line:'Het staat er nog, en dat is ook wat.',color:'#9aa88f'}
];
export const scoreLevel=total=>SCORE_LEVELS.find(l=>total>=l.min);
export function islandScores(s){
 const k=scoreInputs(s),checklist=ISLAND_CHECKLIST.map(item=>({id:item.id,label:item.label,done:!!item.done(s)}));
 const done=checklist.filter(i=>i.done).length,taste=tasteOf(s),tilt={};
 // Balance: four needs that grow along with the town, and a number of presents that still feels like presents.
 const needs=needsOf(s,COMMISSIONS),presents=s.commissions?.built?.length||0;
 const fits=NEEDS.reduce((sum,need)=>sum+justRight(needs[need].ratio,1,.15,.8,.55),0)/NEEDS.length;
 const modest=presents<taste.gifts?.15+.85*justRight(presents,taste.gifts,1,taste.gifts-1,1):justRight(presents,taste.gifts,1,1,6);
 const balance=14*fits+11*modest,over=NEEDS.filter(need=>needs[need].ratio>1.12).length-NEEDS.filter(need=>needs[need].ratio<.88).length;
 tilt.balans=presents>taste.gifts+1?1:presents<taste.gifts-1?-1:Math.sign(over);
 const collected=5*done/checklist.length;
 // Wellbeing is mostly about hard times: years with too little food weigh heaviest.
 const wellbeing=10*(.3*scoreCap(s.prosperity/62)+.2*scoreCap(s.freshwater/75)+.5*scoreCap(1-k.hungry/18)-.1*scoreCap((s.unrest||0)/50));
 const nature=12*(.5*scoreCap((s.environment-55)/25)+.25*scoreCap((100-s.pollution)/66)+.25*scoreCap(k.green/.1));
 // Recovering well is five points; being put to the test by you a few times is three more, too often costs them again.
 const recovery=5*scoreCap(1-Math.max(0,k.lost-k.rebuilt*.75-4)*.03-Math.min(.3,k.abandoned*.012)-(k.ruins?.15:0));
 const trial=k.tests<1?0:k.tests<=6?3:Math.max(-4,3-(k.tests-6)*.8);
 const resilience=Math.max(0,recovery+trial);tilt.veerkracht=k.tests>6?1:-1;
 // The bond: enough wishes come right, and the residents still know how to tie their own shoelaces.
 // Help is weighed by when it came: early on it means the world, later they had the ladder out already.
 const asked=k.helped+k.missed,share=k.weighed,solved=asked?scoreCap((k.helped+k.independent)/(asked*.6)):0;
 const together=share<taste.help?.5+.5*justRight(share,taste.help,.04,taste.help-.04,1)**2:justRight(share,taste.help,.07,1,.42);
 const excess=Math.max(0,k.unrequested-Math.max(12,k.tests));
 const bond=Math.max(0,20*(.7*together+.3*solved)-Math.min(12,excess));tilt.band=excess>0||share>taste.help?1:-1;
 const secrets=whisperStates(s).map(({id,title,told,hint,found})=>({id,title,told,hint,found})),whispered=SECRET_WORTH*secrets.filter(w=>w.found).length;
 const values={balans:Math.round(balance),band:Math.round(bond),welzijn:Math.round(wellbeing),natuur:Math.round(nature),veerkracht:Math.round(resilience),verzameling:Math.round(collected),geheimen:whispered};
 const total=score100(balance+bond+wellbeing+nature+resilience+collected+whispered);
 const level=scoreLevel(total);
 return {values,maxes:SCORE_MAX,tilt,max:20,total,secrets,level:{id:level.id,title:level.title,line:level.line,color:level.color},checklist,done,items:checklist.length};
}
// While the island lives there are no numbers, only what people say about it. At most two complaints at a time.
const MUMBLES={
 rust:['Iemand zoekt al een week naar een stille hoek.','Het is zo rustig dat de raadsvergadering in slaap viel.'],
 plezier:['De kinderen vervelen zich. De ouders ook, maar die zeggen het niet.','Er is zoveel te doen dat niemand nog weet welke dag het is.'],
 kennis:['Een vraag over de maan bleef onbeantwoord. Voor de derde keer.','Iedereen weet alles beter. Het is er niet gezelliger op geworden.'],
 werk:['Wie een plank zoekt, moet een heel eind lopen.','Er wordt zo hard gewerkt dat niemand nog weet waarvoor.']
};
export function islandMood(s){
 if(s.year<90&&!s.ending)return['Er is nog bijna niets. Niemand heeft dus iets te klagen.'];
 const needs=needsOf(s,COMMISSIONS),taste=tasteOf(s),k=scoreInputs(s),asked=k.helped+k.missed,said=[];
 if(asked>=8&&k.weighed>taste.help+.2)said.push('Zodra er iets scheef hangt, kijkt iedereen naar boven.');
 if((s.commissions?.built?.length||0)>taste.gifts+1)said.push('De bewoners vragen zich af waar ze hun dank nog kwijt kunnen.');
 for(const need of [...NEEDS].sort((a,b)=>Math.abs(needs[b].ratio-1)-Math.abs(needs[a].ratio-1))){const ratio=needs[need].ratio;if(ratio<.7)said.push(MUMBLES[need][0]);else if(ratio>1.25)said.push(MUMBLES[need][1]);}
 return said.length?said.slice(0,2):['Vandaag heeft niemand iets te klagen. Dat vinden ze zelf ook verdacht.'];
}
// What each part means, in plain words, with a short verdict for the value out of twenty.
const SCORE_MEANING={
 balans:['Rust, plezier, kennis en werk die bij het eiland passen, en cadeaus die nog een cadeau zijn',['De verhoudingen zijn zoek.','Bijna in evenwicht.','Precies genoeg van alles.'],'Er staat vooral te veel.','Er mist nog het een en ander.'],
 verzameling:['Alles wat je op een eiland kunt tegenkomen',['Er viel nog veel te ontdekken.','Een mooie verzameling.','Bijna alles gezien.']],
 compleet:['Alles erop en eraan: speciale gebouwen, vondsten, beroemdheden en meer',['Er ontbrak nog veel.','Het meeste staat er.','Werkelijk alles erop en eraan.']],
 welzijn:['Genoeg eten in alle jaren, welvaart en schoon water',['Het was vaak krap of onrustig.','De meeste mensen kwamen goed rond.','Iedereen had het goed.']],
 natuur:['Schone lucht, een levend landschap en genoeg groen tussen de huizen',['Er bleef weinig natuur over.','Een redelijk groen eiland.','Een levend, schoon en groen eiland.']],
 veerkracht:['Hoe ze opstaan na een tegenslag',['Rampen lieten diepe sporen na, of ze werden nooit echt op de proef gesteld.','Ze herstelden op eigen tempo.','Beproefd en sterker opgestaan.']],
 geheimen:['Dingen die op geen enkele lijst staan',['Er werd veel gefluisterd dat je niet hoorde.','Je hoorde meer dan de meesten.','Je kent dit eiland beter dan de burgemeester.']],
 band:['Er zijn als het nodig is, en wegkijken als het niet nodig is',['Jullie vonden het midden niet.','Een fijne band, met hier en daar een misverstand.','Samen kwamen jullie overal uit.'],'Ze zijn het zelf een beetje verleerd.','Ze hadden je wel wat vaker willen zien.']
};
// `tilt` tells on which side it went wrong: too much (1) or too little (-1). Which way, but never how far.
export function explainScore(name,value,max=SCORE_MAX[name]||20,tilt=0){
 const [what,verdicts,much,little]=SCORE_MEANING[name]||['',['','','']],share=value/max,side=share>=.9?'':tilt>0?much:tilt<0?little:'';
 return{what,verdict:verdicts[share>=.75?2:share>=.45?1:0]+(side?` ${side}`:'')};
}
// Old saves stored five scores of 0–100; recompute those so every ending shows the inspection.
export const currentScores=(s,stored)=>stored?.checklist?stored:islandScores(s);
export function drawFinale(c,w,h,s,m,reduced=false){
 if(!m)return;const t=reduced?Math.floor(m.elapsed/6)*6:m.elapsed,id=m.id;
 c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,w,h);c.fillStyle='#dfebe0';c.fillRect(0,0,w,h);
 const scale=Math.min(w/600,h/320);c.save();c.translate(w/2,h*.62);c.scale(scale,scale);
 const ellipse=(x,y,a,b,color)=>{c.beginPath();c.ellipse(x,y,a,b,0,0,Math.PI*2);c.fillStyle=color;c.fill();};
 const line=(x,y,a,b,color,width=2)=>{c.beginPath();c.moveTo(x,y);c.lineTo(a,b);c.strokeStyle=color;c.lineWidth=width;c.stroke();};
 const rect=(x,y,a,b,color)=>{c.fillStyle=color;c.fillRect(x,y,a,b);};
 const poly=(points,color)=>{c.beginPath();points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.fillStyle=color;c.fill();};
 const house=(x,y,i)=>{rect(x-17,y-25,34,28,'#e8ddbd');poly([[x-22,y-24],[x,y-45],[x+22,y-24]],i%2?'#ae785d':'#98a183');rect(x-4,y-11,8,14,'#8d9b81');rect(x+7,y-19,5,6,'#a2c7bd');};
 const person=(x,y,i)=>{const bounce=Math.sin(t*3+i)*2;ellipse(x,y,7,2,'#70876d33');line(x-2,y,x-3,y-7+bounce,'#817c5b');line(x+2,y,x+4,y-7+bounce,'#817c5b');rect(x-4,y-16+bounce,8,10,['#be8f69','#8da98b','#c4ad70'][i%3]);ellipse(x,y-20+bounce,4,4,'#dfbd8d');};
 const lift=id==='independent'?Math.max(0,t-9)*3:0;
 ellipse(0,42,210,31,'#9db7a04d');c.save();c.translate(0,-lift);
 poly([[-220,9],[0,76],[220,9],[0,-64]],'#92aa77');poly([[-220,9],[0,76],[0,94],[-220,28]],'#b6a47a');poly([[0,76],[220,9],[220,28],[0,94]],'#9d9976');
 const progress=Math.min(1,t/10);
 for(let i=0;i<5;i++){const x=(i-2)*66,y=Math.abs(i-2)*-10;if(id==='phoenix'){c.save();c.translate(x,y+30*(1-progress));c.scale(1,progress||.01);house(0,0,i);c.restore();}else house(x,y,i);}
 if(id==='sanctuary')for(let i=0;i<7;i++){const x=(i-3)*49,y=-45-(i%2)*24;rect(x-3,y-30,6,35,'#9e8862');ellipse(x,y-41,17,21,'#7f9f70');ellipse(x-10,y-33,14,15,'#96ae7a');}
 if(id==='independent')for(let i=0;i<4;i++){const x=(i-1.5)*100,y=-100-Math.sin(t+i)*5;line(x,y+20,x*.8,20,'#a48c64');ellipse(x,y,24,32,['#c58b70','#d4b966','#8da99b','#c3bd83'][i]);}
 if(id==='fortress'){for(let i=0;i<5;i++){const x=(i-2)*66;rect(x-20,3,40,5,'#a7a48c');}line(-170,-78,170,-78,'#a08d66',1);for(let i=0;i<11;i++){const x=-165+i*32;poly([[x,-78],[x+17,-78],[x+8,-64]],i%2?'#b78d64':'#d1b66b');}}
 if(id==='miracles'){rect(-12,-122,24,62,'#c5a461');ellipse(0,-132,22,22,'#ddc583');for(let i=0;i<8;i++){const a=t*.2+i*Math.PI/4;line(Math.cos(a)*32,-132+Math.sin(a)*32,Math.cos(a)*42,-132+Math.sin(a)*42,'#c8ab64',3);}}
 for(let i=0;i<9;i++)person((i-4)*23,39+Math.sin(i)*6,i);
 if(id==='last-drop'){line(170,-112,170,-49,'#a1a68d',14);line(170,-112,218,-112,'#a1a68d',14);line(218,-112,218,-88,'#a1a68d',14);ellipse(218,-24,18,5,'#bcb18f');if(t<18)ellipse(218,-78+((t*.6)%1)*48,3,5,'#82b6af');else{line(204,-61,231,-49,'#aa775b',2);line(231,-61,204,-49,'#aa775b',2);}}
 c.restore();
 if(id==='retreat')for(let i=0;i<3;i++){const x=-200+((t*13+i*135)%450),y=91+i*14;poly([[x-19,y],[x+19,y],[x+10,y+10],[x-10,y+10]],'#ac9770');person(x,y-1,i);line(x,y,x,y-34,'#9f926b',1);poly([[x+1,y-32],[x+1,y-5],[x+19,y-8]],'#f1e4ba');}
 if(t>11&&id!=='last-drop')for(let i=0;i<22;i++){const x=((i*83+t*13)%500)-250,y=((i*49+t*23)%190)-180;rect(x,y,3,5,['#c89c64','#9aaf82','#ca9276'][i%3]);}
 c.restore();
}
