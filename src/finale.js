import {wishTally,helpWeighed} from './wishes.js';
import {COMMISSIONS} from './commissions.js';
import {NEEDS,needsOf,tasteOf,justRight} from './balance.js';
import {whisperStates,SECRET_WORTH,tookTime} from './whispers.js';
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
export const PASS_MARK=55;
// Whoever watched at 1x gets a little leeway, so that a perfect island does not ask for perfect arithmetic.
export const PATIENCE=3;
export const SCORE_LEVELS=[
 {min:100,id:'perfect',title:'Het Perfecte Eiland',line:'Alles erop en eraan, en iedereen tevreden. Dit eiland wordt in verre landen op ansichtkaarten gezet.',color:'#c98fb0'},
 {min:85,id:'gold',title:'Een geweldig eiland',line:'Bijna alles wat een eiland kan hebben, en een gelukkig volk.',color:'#e2b84a'},
 {min:70,id:'silver',title:'Een prachtig eiland',line:'Veel om trots op te zijn, met hier en daar een gemiste kans.',color:'#b9c2c4'},
 {min:PASS_MARK,id:'bronze',title:'Een fijn eiland',line:'Een goed leven, met hier en daar iets te veel of te weinig.',color:'#c58b5c'},
 {min:0,id:'plain',title:'Een eiland',line:'Het staat er nog, en dat is ook wat.',color:'#9aa88f'}
];
export const scoreLevel=total=>SCORE_LEVELS.find(l=>total>=l.min);
export function islandScores(s){
 const k=scoreInputs(s),checklist=ISLAND_CHECKLIST.map(item=>({id:item.id,label:item.label,done:!!item.done(s)}));
 const done=checklist.filter(i=>i.done).length,taste=tasteOf(s),tilt={};
 // Balance: four needs that grow along with the town, and a number of presents that still feels like presents.
 const needs=needsOf(s,COMMISSIONS),presents=s.commissions?.built?.length||0;
 const fits=NEEDS.reduce((sum,need)=>sum+justRight(needs[need].ratio,1,.2,.8,.55),0)/NEEDS.length;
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
 const together=share<taste.help?.56+.44*justRight(share,taste.help,.04,taste.help-.04,1)**2:justRight(share,taste.help,.07,1,.42);
 const excess=Math.max(0,k.unrequested-Math.max(12,k.tests));
 const bond=Math.max(0,20*(.7*together+.3*solved)-Math.min(12,excess));tilt.band=excess>0||share>taste.help?1:-1;
 const secrets=whisperStates(s).map(({id,title,told,hint,found})=>({id,title,told,hint,found})),whispered=SECRET_WORTH*secrets.filter(w=>w.found).length;
 const values={balans:Math.round(balance),band:Math.round(bond),welzijn:Math.round(wellbeing),natuur:Math.round(nature),veerkracht:Math.round(resilience),verzameling:Math.round(collected),geheimen:whispered};
 // At the end, leaving people alone is always a pass. Failing takes effort: meddling, chaos, or far too much of a good thing.
 const gentle=s.ending&&excess===0&&k.tests<=6&&share<=taste.help+.07&&presents<=taste.gifts+1;
 const patience=tookTime(s)?PATIENCE:0;
 const total=Math.max(gentle?PASS_MARK:0,score100(balance+bond+wellbeing+nature+resilience+collected+whispered+patience));
 const level=scoreLevel(total);
 return {values,maxes:SCORE_MAX,tilt,max:20,total,patience,secrets,level:{id:level.id,title:level.title,line:level.line,color:level.color},checklist,done,items:checklist.length};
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
// One sentence per need in the book: too little, fine, or too much. Never how much.
const NEED_LINES={
 rust:['Rust: nergens. Zelfs de katten zoeken een ander eiland.','Rust: precies genoeg. Je hoort er bijna niets van.','Rust: zoveel dat iemand een wekker heeft geleend.'],
 plezier:['Plezier: er zit al een week iemand op een muurtje.','Plezier: er is genoeg te doen. Meer hoeft echt niet.','Plezier: er loopt iemand met watten in de oren.'],
 kennis:['Kennis: de kaart ligt ondersteboven en niemand ziet het.','Kennis: genoeg om het beleefd oneens te zijn.','Kennis: de boeken gaan uit lezen, de lezers niet.'],
 werk:['Werk: de winkelier slaapt op de toonbank.','Werk: het komt af. Meestal vandaag.','Werk: iedereen rent, en niemand weet waarheen.']
};
export function needLines(s){if(s.year<90&&!s.ending)return[];const needs=needsOf(s,COMMISSIONS);return NEEDS.map(need=>NEED_LINES[need][needs[need].ratio<.7?0:needs[need].ratio>1.25?2:1]);}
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
