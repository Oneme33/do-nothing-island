import {test} from 'node:test';
import assert from 'node:assert/strict';
import {Civilization} from '../src/simulation.js';
import {WHISPERS,whispersOf,whisperStates,whisperNow,advanceWhispers,ensureWhispers,SECRET_WORTH} from '../src/whispers.js';
import {islandScores,SCORE_MAX} from '../src/finale.js';
import {translate,setLanguage} from '../src/localization.js';

test('every island keeps five secrets of its own: looking, doing and knowing when',()=>{
 const sets=new Set(),used=new Set();
 for(let seed=1;seed<80;seed++){const five=whispersOf({seed});assert.equal(five.length,5);assert.deepEqual(five.map(w=>w.kind),['look','look','do','do','when']);assert.equal(new Set(five.map(w=>w.id)).size,5);sets.add(five.map(w=>w.id).sort().join());five.forEach(w=>used.add(w.id));}
 assert.ok(sets.size>30,`${sets.size} combinations`);assert.equal(used.size,WHISPERS.length,'every secret turns up somewhere');assert.equal(SCORE_MAX.geheimen,5*SECRET_WORTH);
});
test('a secret counts once it is found, stays found, and without them the top is out of reach',()=>{
 const s=new Civilization(31);while(s.year<130)s.tick();const own=whispersOf(s),before=islandScores(s);assert.equal(before.values.geheimen,0);assert.equal(before.secrets.length,5);
 const quick=own.find(w=>!w.live&&['portrait','company','guests'].includes(w.id));assert.ok(quick);
 if(quick.id==='portrait')ensureWhispers(s).portrait=true;else if(quick.id==='company')ensureWhispers(s).walked=60;else s.collectionRecords={...s.collectionRecords,'quiet:deer':90,'quiet:fox':95};
 advanceWhispers(s);assert.equal(s.whispers.found[quick.id],s.year);assert.match(s.history.map(e=>e.text).join(),/Een geheim van het eiland/);
 const after=islandScores(s);assert.equal(after.values.geheimen,SECRET_WORTH);assert.equal(after.total-before.total,SECRET_WORTH);
 delete s.whispers.portrait;s.whispers.walked=0;const again=Civilization.restore(s.serialize());assert.equal(islandScores(again).values.geheimen,SECRET_WORTH);
 assert.equal(100-SCORE_MAX.geheimen,80);
});
test('the residents whisper one hint at a time, without numbers, and tell what you did only afterwards',()=>{
 const s=new Civilization(7);const hints=new Set();for(let year=1;year<1200;year+=60){s.year=year;hints.add(whisperNow(s));}assert.equal(hints.size,5);for(const w of WHISPERS)assert.doesNotMatch(w.hint,/\d/);
 s.whispers={found:Object.fromEntries(whispersOf(s).map(w=>[w.id,5])),walked:0};if(whisperStates(s).every(w=>w.found))assert.match(whisperNow(s),/alles al/);
 setLanguage('en');try{for(const w of WHISPERS)for(const text of [w.title,w.told,w.hint])assert.notEqual(translate(text),text,text);}finally{setLanguage('nl');}
});
test('patience and letting go are judged at the very end',()=>{
 const by=id=>WHISPERS.find(w=>w.id===id),s=new Civilization(3);s.watch={total:900,slow:800};assert.equal(by('patience').done(s),true);s.watch.slow=400;assert.equal(by('patience').done(s),false);
 s.wishes={version:1,serial:9,active:null,history:[],tally:{helped:6},nextAt:9999};s.interventionLedger=[{type:'rain',year:1500}];s.year=1700;assert.equal(by('letgo').done(s),false);s.year=1800;assert.equal(by('letgo').done(s),true);
 s.wishes.first=false;assert.equal(by('first').done(s),false);s.wishes.first=true;assert.equal(by('first').done(s),true);
});
