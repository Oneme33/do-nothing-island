import {initLocalization,setLanguage,refreshLocalization,translate} from './localization.js';
import {nl} from './language.js';
import { advanceCinema, startCinema } from './spectacle.js';
import {FAREWELL_FILM,farewellAt,farewellSeconds,farewellWords,farewellWave,farewellShot,openFarewell,pickFarewellIsle,pickFarIsle,RELEASE} from './farewell.js';
import {islePicture,isleStamp,islandPortrait,nextSeed} from './crossing.js';
import {medalOn} from './medal.js';
import { eventPriority, resumeSandbox, ENDINGS } from './story.js';
import { Civilization, ERAS, PROJECT_STAGES, AGES, FULL_GROWN } from './simulation.js';
import { IslandRenderer } from './renderer.js';
import {describePlot} from './inspection.js';
import {openPeek,closePeek,ROOMS} from './peek.js';
import {islandScores,islandMood,needLines,explainScore,SCORE_RECIPE,currentScores} from './finale.js';
import {creditsFor} from './credits.js';
import {ensureFamily,currentRelative,familyLore,sentenceCase} from './family.js';
import {museumExhibits} from './museum.js';
import {ALBUM_STORAGE_KEY,readAlbum,albumMoment,albumCaption,addPhoto,snapshot} from './album.js';
import {soundPlaces,Soundscape} from './sound.js';
import {islandIdentity,flagSVG} from './identity.js';
import {CARD_STYLES,makeStyledCard,makeEndCard,downloadCanvas} from './postcard.js';
import {DAY_SECONDS} from './daylight.js';
import {feelings} from './feel.js';
import {react} from './react.js';
import {pickEdge} from './edges.js';
import {pickRegular,regularAt,regularPerson} from './regulars.js';
import {ARCHIPELAGO_KEY,readArchipelago,addToArchipelago,meetNeighbour,letterLines,bottleWaiting,openBottle,pickBottle,pickNeighbour} from './bottle.js';
import {grazerOn} from './animals.js';
import {isPasture} from './fields.js';
import {filmReady,FILM_SECONDS} from './filmlog.js';
import {IslandFilm,filmRecorder} from './timelapse.js';
import {awakeHome} from './daytime.js';
import {residentOf,thoughtFor} from './resident.js';
import {advanceQuiet,QUIET_CATALOG} from './quiet.js';
import {WEATHER,weatherActive} from './weather.js';
import {ensureCommissions,placeCommission,canCommission,COMMISSIONS,giftName,giftOffer,giftPrice,giftsLeft,helpsToGo,aimGift,settleGoal} from './commissions.js';
import {giftPicture} from './gifts.js';
import {whisperStates,whisperNow,ensureWhispers} from './whispers.js';
import {ensureWishes,dismissWish,WISH_OUTCOMES,canHelpWish,helpActiveWish} from './wishes.js';
import {ensureChallenges,CHALLENGE_CATALOG,challengeProgress} from './challenges.js';
import {chronicleChapters,chroniclePlace,CHAPTER_ILLUSTRATIONS} from './chronicle.js';
import {returnFromAway} from './away.js';
import {COLLECTION_STORAGE_KEY,COLLECTION_CATALOG,COLLECTION_GROUPS,readCollection,mergeCollections,collectIsland,missedThings,shadowOf} from './collection.js';

const $=id=>document.getElementById(id);
initLocalization();
for(const id of ['language-switch','mobile-language-switch'])$(id).addEventListener('change',event=>{setLanguage(event.target.value);updateUI();refreshLocalization(document);});
const storageKey='do-nothing-island-v1';
let storageAvailable=true;
let sim;
try {sim=Civilization.restore(localStorage.getItem(storageKey));}catch{storageAvailable=false;}
sim ||= new Civilization();
// 3.7: a shared link with ?seed= opens that same island; the previous one can be restored for ten seconds.
let sharedFrom=null;
try{const shared=Number(new URLSearchParams(location.search).get('seed'));if(Number.isInteger(shared)&&shared>0&&shared<=0xffffffff&&shared!==sim.seed){sharedFrom=sim.serialize();sim=new Civilization(shared,{...sim.config});}}catch{}
returnFromAway(sim);
let collection=readCollection(null),collectionStorageAvailable=true;
try{collection=readCollection(localStorage.getItem(COLLECTION_STORAGE_KEY));}catch{collectionStorageAvailable=false;}
const canvas=$('island');
let album={seed:sim.seed,photos:[]},albumBusy=false;try{album=readAlbum(localStorage.getItem(ALBUM_STORAGE_KEY),sim.seed);}catch{}
const renderer=new IslandRenderer(canvas,sim);renderer.mode='help';canvas.dataset.mode='help';
let paused=false,speed=[1,2,3,10].includes(sim.config.speedMultiplier)?sim.config.speedMultiplier:1,accumulator=0,lastTime=performance.now(),saveTimer=0,toastTimer,dirtyHistory=true;
let soundscape=null,soundAt=0;
let interferenceMode='help',interventionTimer,lastRemarkAt=0,shownRemark='';
// A wrong tap on a phone is easily made, so there is a whole minute to take it back.
const UNDO_MS=60000;
let previousIsland=null,undoTimer;
let introStep=0,inspectionPinned=false,nightShown=false,drawTick=0;
const introKey='do-nothing-island-intro-v1';
// One short greeting; the rest is explained the first time you meet it.
const introScreens=[['Dit is jouw eiland.','Eén huisje, een akker en een handvol mensen. Je hoeft niets te doen: kijk maar wat ze ervan maken.']];
function otherDialogOpen(){return document.querySelectorAll('dialog[open]').length>0;}
function updateIntro(){const [title,line]=introScreens[introStep];$('intro-title').textContent=title;$('intro-line').textContent=line;$('intro-step').textContent='';$('intro-next').textContent='Bekijk mijn eiland →';$('intro-back').hidden=true;}
function showIntro(){introStep=0;updateIntro();$('intro-dialog').showModal();accumulator=0;}
let momentQueue=[],seenMoments=new Set(),momentAt=-Infinity,activeMoment=null,beatHoldUntil=0,snapshotSignature='';
const motionQuery=matchMedia('(prefers-reduced-motion: reduce)'),reducedPref=typeof sim.config.reducedMotion==='boolean'?sim.config.reducedMotion:motionQuery.matches;
renderer.reduced=reducedPref;
$('reduce-motion').checked=reducedPref;
motionQuery.addEventListener?.('change',e=>{if(typeof sim.config.reducedMotion==='boolean')return;renderer.reduced=e.matches;$('reduce-motion').checked=e.matches;});
$('expansion-limit').value=String(sim.config.maxTiles);
$('rare-endings').checked=sim.config.rareEndings;
$('accelerating').checked=sim.config.accelerating;
$('story-cards').checked=sim.config.storyCards===true;
$('offline-life').checked=sim.config.offlineProgress!==false;
$('day-night').checked=sim.config.dayNight!==false;renderer.dayNight=sim.config.dayNight!==false;

function showToast(message,duration=4200){$('toast-text').textContent=nl(message);$('toast').classList.add('visible');clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('toast').classList.remove('visible'),duration);}
function dismissStory(){beatHoldUntil=0;momentQueue=[];activeMoment=null;momentAt=performance.now();$('moment-card').hidden=true;updateClock();}
function persistCollection(){
  try{const stored=readCollection(localStorage.getItem(COLLECTION_STORAGE_KEY));mergeCollections(stored,collection);collection=stored;localStorage.setItem(COLLECTION_STORAGE_KEY,JSON.stringify(collection));collectionStorageAvailable=true;}
  catch{collectionStorageAvailable=false;}
}
function syncCollection(){if(collectIsland(collection,sim))persistCollection();}
function renderCollection(){
  syncCollection();persistCollection();
  const total=COLLECTION_CATALOG.length,found=Object.keys(collection.entries).length;
  $('collection-progress').textContent=`${found} van ${total} vondsten`;
  $('collection-storage').textContent=collectionStorageAvailable?'Bewaard in deze browser, over al je eilanden heen. Nieuw eiland en Herstel vorig eiland wissen je vondsten niet.':'Bewaren lukt hier niet. Deze verzameling blijft tijdens dit bezoek in het geheugen.';
  const silhouettes={endings:'M3 17 Q3 11 7 12 L10 5 14 11 Q21 10 21 17 Z',moments:'M3 20 V10 L12 3 21 10 V20 Z',challenges:'M8 2 H16 V9 L12 14 8 9 Z M12 12 L17 21 12 18 7 21 Z',secrets:'M12 2 L15 8 22 12 15 16 12 22 9 16 2 12 9 8 Z',treasures:'M3 10 H21 V20 H3 Z M3 10 Q12 2 21 10 M10 13 H14 V16 H10 Z',quiet:'M5 21 V13 L9 11 H14 L16 6 L14 2 M16 6 L19 2 M16 6 L21 9 L17 11 V21',faces:'M8 7 A4 4 0 1 0 16 7 A4 4 0 1 0 8 7 M5 21 C5 15 8 12 12 12 S19 15 19 21 Z',odd:'M4 21 V11 H2 L11 3 16 8 V3 H19 V11 H22 V21 Z',centuries:'M6 3 H18 M6 21 H18 M7 3 V7 L12 12 7 17 V21 M17 3 V7 L12 12 17 17 V21'};
  $('collection-groups').replaceChildren(...Object.entries(COLLECTION_GROUPS).map(([group,label])=>{
    const section=document.createElement('section'),heading=document.createElement('h3'),list=document.createElement('ol'),items=COLLECTION_CATALOG.filter(item=>item.group===group);
    heading.textContent=`${label} · ${items.filter(item=>collection.entries[item.id]).length} / ${items.length}`;list.className='collection-grid';
    list.append(...items.map(definition=>{
      const record=collection.entries[definition.id],item=document.createElement('li'),stamp=document.createElement('span'),title=document.createElement('strong'),text=document.createElement('p'),source=document.createElement('small');
      item.dataset.id=definition.id;item.dataset.found=String(!!record);stamp.className='collection-stamp';stamp.setAttribute('aria-hidden','true');stamp.innerHTML=`<svg viewBox="0 0 24 24"><path d="${silhouettes[group]}"/></svg>`;
      title.textContent=record?definition.title:'Nog niet ontdekt';text.textContent=record?definition.description:definition.hint;source.textContent=record?`Seed ${record.seed} · vastgelegd in jaar ${record.year}`:'Volg een ander spoor.';
      item.append(stamp,title,text,source);return item;
    }));section.append(heading,list);return section;
  }));
}
function save(){
  sim.lastVisitAt=Date.now();sim.lastVisitPaused=paused||otherDialogOpen()||!!sim.ending;
  syncCollection();persistCollection();
  try {localStorage.setItem(storageKey,sim.serialize());storageAvailable=true;$('save-status').textContent="Je eiland is op dit apparaat opgeslagen.";}
  catch {storageAvailable=false;$('save-status').textContent="Opslaan lukt hier niet. Je kunt dit bezoek wel gewoon verder spelen.";}
}
function togglePause(){
  if(sim.ending&&!cinemaActive()){showToast("Het verhaal is klaar. Via het naschrift kun je vrij verder spelen.");return;}
  paused=!paused;updatePause();
}
function updatePause(){
  document.body.classList.toggle('is-paused',paused);
  $('pause').setAttribute('aria-label',paused?"Hervat het eiland":"Pauzeer het eiland");
  $('pause').title=paused?"Verder (spatie)":"Pauze (spatie)";
  $('pause-icon').innerHTML=paused?'<path d="m6 3 10 7-10 7Z"/>':'<path d="M6 4v12M14 4v12"/>';
  document.querySelector('.live-status').innerHTML=`<i></i> ${paused?"EVEN PAUZE":sim.ending?"EEN HELE PRESTATIE":"HET LEVEN GAAT DOOR"}`;
  $('time-caption').textContent=paused?"DE WERELD KAN WACHTEN":speed===1?"HET KOMT OP GANG":speed===2?"TWEE KEER ZOVEEL DRAMA":speed===3?"EEN BEETJE MEER AMBITIE":"GESCHIEDENIS MET HAAST";
  updateClock();
}
function updateClock(){
  const held=performance.now()<beatHoldUntil,modal=otherDialogOpen();
  const rate=speed/sim.yearDuration;
  $('pace-readout').textContent=sim.ending?"Een compleet eilandverhaal.":held?"Even kijken · Verder om over te slaan":paused?"De tijd neemt even pauze.":`${rate.toFixed(1)} jaar / seconde${sim.config.accelerating?" · steeds wat sneller":''}`;
  renderer.daySpeed=speed;renderer.activityRate=cinemaActive()?1:rate*.68;renderer.paused=paused||modal||!cinemaActive()&&(sim.ending||held);
}
const icons={origin:'◇',legacy:'✳',reform:'✧',crisis:'⚑',age:'✧',tree:'♧',farm:'♧',home:'⌂',life:'✳',dock:'⚑',technology:'✧',dike:'≋',land:'▱',district:'⌂',storm:'☂',flood:'≈',repair:'⚒',beach:'◌',abandon:'↗',interference:'✳',ending:'◉',road:'⌁',trade:'⚑',palace:'♜',culture:'♫',bridge:'⌒',protest:'⚑',endgame:'✧',volcano:'△'};
function historyItem(entry,locate=false){
  const item=document.createElement('article');item.className='history-item'+(entry.type==='family'?' family-history-item':entry.type==='interference'?' interference-history-item':'');
  const marker=document.createElement('span');marker.className='history-marker';marker.setAttribute('aria-hidden','true');marker.textContent=icons[entry.type]||'✳';
  const content=document.createElement('div'),time=document.createElement('time'),p=document.createElement('p');
  time.textContent=`JAAR ${entry.year}${entry.type==='family'?' · FAMILIE':entry.type==='interference'?' · JOUW INGREEP':(entry.priority||eventPriority(entry.type))>=82?' · MIJLPAAL':''}`;p.textContent=nl(entry.text);content.append(time,p);
  if(locate===true){const button=document.createElement('button');button.className='chronicle-show';button.textContent='Laat zien ↗';button.title=chroniclePlace(sim,entry)?'Bekijk deze plek op het huidige eiland':'Bekijk het eiland; de precieze plek is niet opgeslagen';button.addEventListener('click',()=>showChroniclePlace(entry));content.append(button);}
  item.append(marker,content);return item;
}
function updateHistory(){
  if(!dirtyHistory)return;dirtyHistory=false;
  const recent=sim.history.slice(-32).filter(e=>(e.priority||eventPriority(e.type))>=76).slice(-3).reverse();
  $('history-preview').replaceChildren(...recent.map(historyItem));
  for(let i=recent.length;i<3;i++){
    const empty=document.createElement('div');empty.className='history-empty';empty.textContent=i===1?"De geschiedenis neemt haar tijd.":"Er gaat iets gebeuren. Waarschijnlijk.";$('history-preview').append(empty);
  }
  if($('book-dialog').open&&bookPage==='journal')renderJournal();
}
function showChroniclePlace(entry){
  $('book-dialog').close();const place=chroniclePlace(sim,entry);chooseMode('help');
  if(place){inspectionPinned=true;focusPlace(place);showToast(`Plek uit de kroniek · jaar ${entry.year} · je ziet het huidige eiland.`,3200);}
  else{renderer.focus=null;renderer.recenter();inspectionPinned=false;$('tile-inspector').hidden=true;showToast(`Jaar ${entry.year} · de precieze plek is niet opgeslagen. Je ziet het hele eiland.`,3600);}
}
function renderJournal(){
  const chapters=chronicleChapters(sim),sections=[];
  const navigation=chapters.map(chapter=>{
    const section=document.createElement('section'),header=document.createElement('header'),picture=document.createElement('span'),words=document.createElement('div'),range=document.createElement('span'),title=document.createElement('h3'),note=document.createElement('small'),button=document.createElement('button');
    section.className='chronicle-chapter';section.dataset.era=chapter.id;section.dataset.current=String(chapter.current);section.setAttribute('aria-labelledby',`chapter-${chapter.id}`);
    picture.className='chapter-illustration';picture.setAttribute('aria-hidden','true');picture.innerHTML=`<svg viewBox="0 0 96 60">${CHAPTER_ILLUSTRATIONS[chapter.id]}</svg>`;
    range.className='eyebrow';range.textContent=`JAAR ${chapter.year}${chapter.until?`–${chapter.until}`:' EN VERDER'}`;title.id=`chapter-${chapter.id}`;title.textContent=chapter.title;note.textContent=`${chapter.entries.length} bewaarde berichten${chapter.current?' · huidig hoofdstuk':''}`;words.append(range,title,note);header.append(picture,words);section.append(header);
    if(chapter.entries.length)section.append(...chapter.entries.map(entry=>historyItem(entry,true)));else{const empty=document.createElement('p');empty.className='chapter-empty';empty.textContent='Nog geen bewaarde berichten in dit hoofdstuk. Het dagelijks leven ging ondertussen gewoon door.';section.append(empty);}
    sections.push(section);button.textContent=chapter.title;button.setAttribute('aria-label',`Ga naar ${chapter.title}`);if(chapter.current)button.setAttribute('aria-current','true');button.addEventListener('click',()=>section.scrollIntoView({behavior:renderer.reduced?'auto':'smooth',block:'start'}));return button;
  });
  $('journal-chapters').replaceChildren(...navigation);$('journal-entries').replaceChildren(...sections);
}
function familyMoments(person,className='family-moments'){
  const list=document.createElement('ul');list.className=className;
  list.append(...(person.moments||[]).map(moment=>{const item=document.createElement('li');item.textContent=`Jaar ${moment.year}: ${person.name} ${moment.text}`;return item;}));
  return list;
}
function renderFamily(){
  const family=ensureFamily(sim),current=currentRelative(sim);
  $('family-title').textContent=`Familie ${family.lastName}`;
  const name=document.createElement('strong'),profile=document.createElement('p');name.textContent=`${current.name} ${family.lastName} · generatie ${current.generation}`;profile.textContent=`${sentenceCase(current.occupation)}. ${current.name} ${current.quirk}.`;
  const lore=familyLore(family),told=document.createElement('p');told.className='family-lore';
  told.textContent=lore.length?`Aan tafel gaat het nog vaak over ${lore.map(m=>m.memory).join(', ').replace(/, ([^,]*)$/,' en $1')}.`:'Nog geen verhalen die aan tafel steeds terugkomen. Dat komt vanzelf.';
  $('family-current').replaceChildren(name,profile,familyMoments(current),told);
  $('family-note').textContent=family.reconstructed?'De oudste bladzijden komen uit familieoverlevering. Nieuwe generaties en hun herinneringen worden vanaf nu bijgehouden.':'Van de eerste sleutelhouder tot de huidige generatie. Namen, beroepen, eigenaardigheden en herinneringen blijven bewaard.';
  $('family-generations').replaceChildren(...family.generations.map((person,i)=>{
    const item=document.createElement('li'),heading=document.createElement('strong'),time=document.createElement('time'),line=document.createElement('p');
    item.dataset.relative=person.id;if(person.id===current.id)item.setAttribute('aria-current','true');
    heading.textContent=`${person.name} ${family.lastName}`;time.textContent=`Generatie ${person.generation} · sleutelhouder vanaf jaar ${person.since}${family.generations[i+1]?` tot ${family.generations[i+1].since-1}`:' · nu'}`;
    const parent=i?family.generations[i-1]:null;line.textContent=`${parent?`Kind van ${parent.name}. `:'De eerste bewoner. '}${sentenceCase(person.occupation)}. ${person.name} ${person.quirk}.`;
    item.append(heading,time,line);if(person.moments?.length)item.append(familyMoments(person));return item;
  }));
}
function renderMuseum(){
  const open=sim.buildings.some(t=>t.building==='museum'),items=museumExhibits(sim);
  $('museum-note').textContent=open?`${items.length} stukken in de vitrines. De suppoost kent ze allemaal uit het hoofd.`:'Er is nog geen museum. Rond het jaar 900 bouwt het eiland er vanzelf een; tot die tijd liggen de stukken op zolder.';
  $('museum-list').replaceChildren(...items.map(item=>{const li=document.createElement('li'),title=document.createElement('strong'),text=document.createElement('p'),meta=document.createElement('small');title.textContent=item.title;text.textContent=item.text;meta.textContent=`${item.kind}${item.year?` · jaar ${item.year}`:''}`;li.append(title,text,meta);return li;}));
}
// A big moment gets a photo a moment later, once the camera has had time to look.
function takeAlbumPhoto(entries){
  if(album.seed!==sim.seed)album={seed:sim.seed,photos:[]};
  const moment=albumBusy?null:albumMoment(album,entries);if(!moment)return;
  albumBusy=true;const seed=sim.seed;
  setTimeout(()=>{albumBusy=false;if(seed!==sim.seed)return;
    try{const src=snapshot(canvas);if(!src)return;addPhoto(album,{year:moment.year,caption:albumCaption(nl(moment.text)),src});}catch{return;}
    for(let tries=0;tries<3;tries++){try{localStorage.setItem(ALBUM_STORAGE_KEY,JSON.stringify(album));break;}catch{album.photos.splice(1,4);}}
  },1800);
}
function renderAlbum(){
  if(album.seed!==sim.seed)album={seed:sim.seed,photos:[]};
  $('album-note').textContent=album.photos.length?`${album.photos.length} foto’s van grote momenten. Iemand op het eiland heeft een heel geduldig fototoestel.`:'Nog geen foto’s. Bij grote momenten maakt het eiland vanzelf een kiekje.';
  $('album-grid').replaceChildren(...album.photos.map((photo,i)=>{const figure=document.createElement('figure'),img=document.createElement('img'),caption=document.createElement('figcaption'),year=document.createElement('strong');
    img.src=photo.src;img.alt=photo.caption;img.loading='lazy';year.textContent=`Jaar ${photo.year}`;caption.append(year,photo.caption);figure.style.setProperty?.('--tilt',`${((i*37)%5-2)*.6}deg`);figure.append(img,caption);return figure;}));
}
function renderChallenges(){
  const state=ensureChallenges(sim),keur=islandScores(sim);
  // No numbers while they are still busy living: only what the neighbours say.
  $('keur-now').replaceChildren(...islandMood(sim).map(line=>{const p=document.createElement('p');p.textContent=line;return p;}));$('keur-needs').replaceChildren(...needLines(sim).map(line=>{const li=document.createElement('li');li.textContent=line;return li;}));$('keur-found').textContent=`Al gezien op dit eiland: ${keur.done} van ${keur.items}`;
  $('keur-now-list').replaceChildren(...keur.checklist.map(item=>{const li=document.createElement('li');li.textContent=item.label;li.dataset.done=String(item.done);return li;}));
  const secrets=whisperStates(sim).filter(w=>!w.live),known=secrets.filter(w=>w.found).length,total=whisperStates(sim).length;$('whisper-dots').textContent='●'.repeat(known)+'○'.repeat(total-known);$('whisper-dots').setAttribute('aria-label',`${known} van ${total} geheimen gevonden`);$('whisper-now').textContent=whisperNow(sim);
  $('challenge-note').textContent=state.trackingSince>1?`Bijhouden begonnen in jaar ${state.trackingSince}. Voorbijgegane doelen zijn niet achteraf beoordeeld.`:'Deze ideeën horen bij de seed van je eiland. Je hoeft ze niet te volgen.';
  $('challenge-list').replaceChildren(...state.goals.map(goal=>{
    const definition=CHALLENGE_CATALOG.find(d=>d.id===goal.id),item=document.createElement('li'),title=document.createElement('strong'),description=document.createElement('p'),status=document.createElement('span'),progress=document.createElement('small');
    item.dataset.status=goal.status;title.textContent=definition?.title||'Een idee uit een andere versie';description.textContent=definition?.description||'';
    status.textContent=goal.status==='completed'?`✓ Gelukt in jaar ${goal.completedAt}`:goal.status==='missed'?'Afgesloten · het eiland koos een ander verhaal':goal.status==='unavailable'?'Niet bijgehouden in deze oude save':'Vrijblijvend · nog mogelijk';
    progress.textContent=goal.status==='active'?challengeProgress(sim,goal.id):goal.status==='completed'?'Deze mijlpaal blijft bewaard, ook als het eiland verder verandert.':'Je kunt rustig verder spelen.';
    item.append(title,description,status,progress);return item;
  }));
}
let wishHeard=null;
let bubbleTimer=null,bubbleQuiet=null;
function updateWishBubble(){
  const wish=ensureWishes(sim).active;
  // The cloud shows a new wish for ten seconds, then only the question mark on the island stays.
  if(wish&&!wish.hidden&&wish.id!==wishHeard){clearTimeout(bubbleTimer);const id=wish.id;bubbleTimer=setTimeout(()=>{bubbleQuiet=id;$('wish-bubble').hidden=true;},10000);}
  // A soft ping when someone starts asking for something.
  if(wish&&!wish.hidden&&wish.id!==wishHeard){if(wishHeard!==null)soundscape?.play('wish');wishHeard=wish.id;hintOnce('wish','Iemand heeft een vraag. Tik op het vraagteken als je wilt helpen; het mag ook niet.');}else if(!wish&&wishHeard===null)wishHeard='';
  $('book-tab-wishes').dataset.pending=String(!!wish&&!sim.ending);
  $('wish-bubble').hidden=!wish||wish.hidden||sim.config.wishBubbles!==true||!!sim.ending||bubbleQuiet===wish.id;
  if(wish){$('wish-speaker').textContent=wish.speaker;$('wish-text').textContent=wish.text;}
}
function renderWishes(){
  const state=ensureWishes(sim),wish=state.active;
  $('wish-bubbles').checked=sim.config.wishBubbles===true;
  const heading=document.createElement('strong'),line=document.createElement('p');
  heading.textContent=wish?wish.speaker:'Voorlopig geen wensen';line.textContent=wish?`“${wish.text}” · jaar ${wish.issuedAt}–${wish.deadline}`:'De inwoners gaan rustig hun gang. Af en toe vraagt iemand iets.';
  $('wish-current').replaceChildren(heading,line);$('wish-find').hidden=!wish;
  $('wish-help').hidden=!canHelpWish(sim,wish);$('wish-help').textContent=wish?`Help ${wish.speaker.split(' ')[0]}`:'Help deze inwoner';
  $('wish-history').replaceChildren(...state.history.slice().reverse().map(w=>{const item=document.createElement('li'),name=document.createElement('strong'),text=document.createElement('p');name.textContent=`${WISH_OUTCOMES[w.status]} · jaar ${w.closedAt}`;text.textContent=`${w.speaker}: “${w.text}”`;item.append(name,text);return item;}));
}
const bookPages=['journal','family','wishes','challenges','museum','album','collection'];
let bookPage='journal';
function renderBookPage(name){
  if(name==='journal')renderJournal();
  else if(name==='family')renderFamily();
  else if(name==='wishes'){renderWishes();renderCommissions();}
  else if(name==='challenges'){ensureChallenges(sim).revealed=true;renderChallenges();}
  else if(name==='museum')renderMuseum();
  else if(name==='album')renderAlbum();
  else renderCollection();
}
// One book instead of five windows: every page pauses the island the same way.
function openBook(name=bookPage){
  bookPage=bookPages.includes(name)?name:'journal';
  for(const page of bookPages){const selected=page===bookPage,tab=$(`book-tab-${page}`);$(`book-${page}`).hidden=!selected;tab.setAttribute('aria-selected',String(selected));tab.tabIndex=selected?0:-1;}
  renderBookPage(bookPage);
  if(!$('book-dialog').open)$('book-dialog').showModal();
  if(bookPage==='family')$('family-generations').scrollTop=$('family-generations').scrollHeight;
  if(bookPage==='challenges')save();
  updatePause();
}
// A question mark leads straight to whoever asks.
function openWishes(){if(canHelpWish(sim,ensureWishes(sim).active))openHelp();else openBook('wishes');}
// Presents: first you pick one, then you help. When there is enough to thank you for, they build it on a spot of their own choice.
let commissionChoice=null,giftHidden='';
const giftKey=c=>`${c.goal||''}:${c.offer?.year||0}:${c.earned}`;
// A small button, never a story: only when a present has been earned and nobody has picked one yet.
function offerGift(){
  const c=ensureCommissions(sim),show=c.available>0&&(!!c.offer||!!c.goal&&c.byHand)&&giftKey(c)!==giftHidden&&!commissionChoice&&!sim.ending&&!farewell&&!photoOn&&!renderer.follow;
  if($('gift-card').hidden===show){$('gift-card').hidden=!show;if(show){$('gift-note').textContent=c.goal?'Wijs een plek aan':'Kies je cadeau';drawGiftIcon($('gift-icon'));}}
  // A minute to think about it, however fast the years go by.
  if(show&&c.offer&&!c.offer.shown){c.offer.shown=true;c.offer.until=Math.max(c.offer.until||0,sim.year+60*speed);}
}
function drawGiftIcon(target){
  const c=target.getContext?.('2d');if(!c)return;const box=(x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(x,y,w,h);},loop=x=>{c.fillStyle='#e2b84a';c.beginPath();c.ellipse(x,10,7,4.4,0,0,Math.PI*2);c.fill();};
  c.clearRect(0,0,52,52);box(8,22,36,24,'#d4644f');box(5,14,42,10,'#c64a42');box(23,14,6,32,'#f2d36b');loop(19);loop(33);
}
$('gift-later').addEventListener('click',()=>{giftHidden=giftKey(ensureCommissions(sim));offerGift();});
$('gift-open').addEventListener('click',()=>{const c=ensureCommissions(sim);if(c.goal&&c.byHand)pointOutSpot(c.goal);else openHelp(false);});
let helpFor=null;
// One window for all help: what somebody asks, the present you help for, and only then the button.
function openHelp(withWish=true){
  const wish=withWish?ensureWishes(sim).active:null;if(sim.ending||withWish&&!wish)return;
  helpFor=wish?.id||null;$('book-dialog').close();giftOffer(sim);renderHelp();if(!$('help-dialog').open)$('help-dialog').showModal();updatePause();
}
function renderHelp(){
  const c=ensureCommissions(sim),wish=helpFor&&ensureWishes(sim).active?.id===helpFor?ensureWishes(sim).active:null,first=wish?wish.speaker.split(' ')[0]:'',choose=!c.goal&&!!c.offer?.types.length;
  $('help-title').textContent=wish?wish.speaker:'';$('help-wish').textContent=wish?`“${wish.text}”`:'';
  $('help-pick').hidden=!choose;$('help-pick').classList.remove('is-asking');$('help-step').textContent=wish?'Kies eerst een cadeau':'Kies je cadeau';
  $('help-choices').replaceChildren(...(choose?c.offer.types.map(type=>{const button=document.createElement('button'),picture=document.createElement('canvas'),name=document.createElement('strong'),effect=document.createElement('small');picture.width=420;picture.height=350;button.id=`gift-${type}`;name.textContent=giftName(type);effect.textContent=COMMISSIONS[type].effect;button.append(picture,name,effect);button.addEventListener('click',()=>pickGift(type));giftPicture(renderer,type,picture);return button;}):[]));
  const goal=c.goal&&c.goal!=='none'?c.goal:null,left=helpsToGo(sim);$('help-goal').hidden=!goal;
  if(goal){$('help-goal-name').textContent=giftName(goal);$('help-goal-left').textContent=left===1?'Nog 1 keer helpen':`Nog ${left} keer helpen`;$('help-dots').textContent='●'.repeat(Math.max(0,Math.ceil(giftPrice(c))-left))+'○'.repeat(left);giftPicture(renderer,goal,$('help-picture'));}
  $('help-go').hidden=!wish||!canHelpWish(sim,wish);$('help-go').textContent=wish?`Help ${first}`:'';$('help-go').classList.toggle('is-waiting',choose);
}
function pickGift(type){
  const c=ensureCommissions(sim),ready=c.available>0;if(!aimGift(sim,type))return;save();
  if(ready){const spot=settleGoal(sim);if(c.goal&&c.byHand){$('help-dialog').close();pointOutSpot(c.goal);return;}if(!helpFor){$('help-dialog').close();if(spot)showGift(spot,true);offerGift();updateUI();return;}if(spot)showGift(spot,false);giftOffer(sim);}
  renderHelp();offerGift();
}
$('help-none').addEventListener('click',()=>pickGift('none'));
$('help-go').addEventListener('click',()=>{
  const c=ensureCommissions(sim),wish=ensureWishes(sim).active;
  // No present chosen yet? Then that comes first.
  if(!c.goal&&c.offer?.types.length){const pick=$('help-pick');pick.classList.remove('is-asking');void pick.offsetWidth;pick.classList.add('is-asking');return;}
  if(!wish||wish.id!==helpFor||!helpActiveWish(sim,helpFor)){$('help-dialog').close();showToast('Deze wens is veranderd. Er is geen ingreep gedaan.');return;}
  $('help-dialog').close();const point=renderer.point(wish.x,wish.y);showIntervention(point.x,point.y);
  const spot=settleGoal(sim);if(spot)giftSoon={spot,at:performance.now()+3200};else if(c.goal&&c.byHand&&c.available)offerGift();save();
});
// Help first, and then the camera shows where they start building.
let giftSoon=null;
function showGift(spot,look){
  renderer.giftNews={x:spot.x,y:spot.y,until:renderer.time+12};soundscape?.play('chime');dirtyHistory=true;
  if(look&&!renderer.reduced&&!renderer.follow&&!photoOn&&!farewell){renderer.stopCamera?.();renderer.dive(spot.x,spot.y,7);}
}
function pointOutSpot(type){
  const name=giftName(type).toLowerCase();commissionChoice=type;$('book-dialog').close();chooseMode('nudge');$('interaction-hint').textContent=`Klik op een vrije plek voor je ${name}. ${COMMISSIONS[type].effect}`;showToast(`Kies een plek voor je ${name}.`,3600);offerGift();
}
function renderCommissions(){
  const c=ensureCommissions(sim);$('commission-auto').checked=!c.byHand;
  $('commission-note').textContent=c.built.length?'Tik op een cadeau om te zien waar het staat.':'Kies een cadeau, help een bewoner, en ze bouwen het voor je. Er staat nog niets. Dat is geen verwijt.';
  $('commission-list').replaceChildren(...c.built.map(gift=>{const li=document.createElement('li'),button=document.createElement('button');button.textContent=`${giftName(gift.type)} ↗`;button.addEventListener('click',()=>{$('book-dialog').close();renderer.giftNews={x:gift.x,y:gift.y,until:renderer.time+9};renderer.focusTile(sim.tile(gift.x,gift.y));});li.append(button);return li;}));
  $('commission-choose').hidden=!!sim.ending||!!c.goal||!giftsLeft(sim)&&!c.available;
}
$('commission-choose').addEventListener('click',()=>openHelp(false));
$('commission-auto').addEventListener('change',()=>{const c=ensureCommissions(sim);c.byHand=!$('commission-auto').checked;if(!c.byHand)commissionChoice=null;renderCommissions();save();});
function updateAwayReport(){
  const report=sim.awayReport;$('away-summary').hidden=!report||report.dismissed;
  if(!report||report.dismissed)return;
  $('away-heading').textContent=report.focused?'Het grootste moment':'Terwijl je weg was…';$('away-show').hidden=!!report.focused;
  $('away-text').textContent=report.focused?nl(report.biggest.text):report.summary;$('away-range').textContent=report.focused?`Jaar ${report.biggest.year}`:`Jaar ${report.from}–${report.to}${report.limited?' · maximaal drie eeuwen bijgewerkt':''}`;
}
const seasonLines={lente:'Lente. Alles loopt uit, ook de vergaderingen.',zomer:'Zomer. Iedereen weet een beter strand.',herfst:'Herfst. De bladeren nemen ontslag.',winter:'Winter. Sneeuw op de bergen, soep in de pannen.'};
function ambienceLine(){
  const light=renderer.light,weather=weatherActive(sim);
  if(weather)return WEATHER[weather].line;
  if(renderer.rainbowShowing)return 'Een regenboog! Iedereen wijst tegelijk.';
  if(sim.config.dayNight===false||!light)return sim.era>=3?"Stijgende zee. Optimistische ingenieurs.":"Kalme zee. Kleine ambities.";
  if(light.night)return sim.power>0?'Nacht. De straatlantaarns doen het werk.':'Nacht. Een paar ramen houden de wacht.';
  if(light.dusk>.6)return light.phase<.5?'Ochtendgloren. De eerste bakker is al op.':'Avondrood. Iemand roept dat het eten klaar is.';
  return seasonLines[light.seasonName];
}
// 3.4: a short title card, a warm wash over the island and a little motif whenever a new age begins.
const AGE_LINES={classical:'Zuilen. Scholen. Meningen over zuilen.',medieval:'Torens. Kerken. Meningen.',renaissance:'Molens, gevels en een gewaagd idee: de zee wegpompen.',industrial:'Stoom! Iedereen praat ineens wat harder.',modern:'Auto’s. Niemand weet nog waar ze heen moeten.',contemporary:'Zon, wind en een vergadering over de wind.',future:'De toekomst. Hij wacht nog op een bouwvergunning.'};
let shownAge=null,ageTimer;
// Now and then the camera glides in close to something happening, but never while you are busy yourself.
let lastUserActivity=-Infinity,lastDive=-Infinity,idleSince=performance.now(),idleShown=false;
for(const type of ['pointerdown','wheel','keydown'])window.addEventListener(type,()=>{lastUserActivity=performance.now();idleSince=lastUserActivity;idleShown=false;},{capture:true,passive:true});
// On slow phones, dragging and pinching may briefly hide the people and boats. The animals always stay.
const lowDetailWhileMoving=()=>typeof window!=='undefined'&&window.innerWidth<700;
// Texts drawn on the canvas use the same letters as the page; ask for them early, so no card is made without.
for(const weight of [400,600,700])document.fonts?.load?.(`${weight} 16px "DM Sans"`).catch(()=>{});
let lastCameraMove=-Infinity,wasMoving=false,lighten=false;
// Window mode: after half a minute without a movement only the island remains. Any movement brings the controls back.
const WINDOW_MODE_MS=30000;
let windowSince=performance.now(),windowMode=false,windowPointer='';
function setWindowMode(on){
  if(windowMode===on)return;
  windowMode=on;renderer.quiet=on;
  document.body.classList.toggle('window-mode',on);
}
function wakeWindow(){windowSince=performance.now();setWindowMode(false);}
for(const type of ['wheel','keydown'])window.addEventListener(type,wakeWindow,{capture:true,passive:true});
// Browsers also report a resting mouse when the page changes below it; only a new position counts.
window.addEventListener('pointermove',e=>{const at=`${e.screenX},${e.screenY}`;if(at!==windowPointer){windowPointer=at;wakeWindow();}},{capture:true,passive:true});
// The tap that wakes the controls does nothing else: you cannot see which tool you are holding.
let wakingTap=false;
window.addEventListener('pointerdown',e=>{wakingTap=windowMode;wakeWindow();if(wakingTap)e.stopPropagation();},{capture:true});
window.addEventListener('keydown',()=>{wakingTap=false;},{capture:true,passive:true});
window.addEventListener('click',e=>{if(!wakingTap)return;wakingTap=false;e.stopPropagation();e.preventDefault();},{capture:true});
window.addEventListener('pointermove',e=>{if(e.buttons||e.pointerType==='touch'){lastUserActivity=performance.now();idleSince=lastUserActivity;if(e.buttons&&Math.hypot(e.movementX||0,e.movementY||0)>1)lastCameraMove=lastUserActivity;}},{capture:true,passive:true});
// Scrolling only changes the zoom; it does not hide the residents. Dragging and pinching still do.
// Automatic camera dives are off by default on phones; the setting can switch them on.
const autoZoomOn=()=>sim.config.autoZoom??!(typeof window!=='undefined'&&window.innerWidth<700);
function maybeDive(x,y,important=false,seconds=6){
  const now=performance.now();
  // While the island hangs there as a window, the camera may float along with what happens, on a phone as well.
  const allowed=autoZoomOn()||windowMode&&sim.config.autoZoom!==false;
  if(!allowed||farewell||photoOn||renderer.follow||paused||renderer.reduced||otherDialogOpen()||now-lastUserActivity<20000||!important&&now-lastDive<90000)return;
  lastDive=now;renderer.dive(x,y,seconds);
}
// Stillness only counts while the island is really on show; a paused or hidden island teaches the deer nothing.
let quietSeen=[],quietAt=performance.now();
function meetQuietly(id){
  sim.collectionRecords??={};const first=!collection.entries[`quiet:${id}`];
  if(!Number.isInteger(sim.collectionRecords[`quiet:${id}`]))sim.collectionRecords[`quiet:${id}`]=sim.year;
  syncCollection();return first;
}
function watchQuiet(now,modal){
  const gap=now-quietAt;quietAt=now;
  if(gap>1500||paused||modal||photoOn||document.hidden||sim.ending||cinemaActive())idleSince=Math.min(now,idleSince+gap);
  const still=sim.ending||cinemaActive()?0:(now-idleSince)/1000;
  for(const id of advanceQuiet(renderer,still))if(meetQuietly(id))quietSeen.push(id);
  // What you missed by looking away is told afterwards, once.
  if(quietSeen.length&&still<1&&!modal){const guest=QUIET_CATALOG.find(q=>q.id===quietSeen.at(-1));quietSeen=[];if(guest?.seen&&sim.config.storyCards===true)showToast(guest.seen,5200);}
}
// Walk along with one resident: the camera keeps up and a small card tells who it is and what they are thinking.
let companion=null;
function walkAlong(index){
  renderer.followWalker(index);inspectionPinned=false;$('tile-inspector').hidden=true;
  companion={person:residentOf(sim,index),turn:-1,stage:'',at:-Infinity};
  $('resident-name').textContent=`${companion.person.name} ${companion.person.lastName}`;$('resident-trade').textContent=sentenceCase(companion.person.occupation);$('resident-bond').textContent=companion.person.bond;
  $('resident-card').hidden=false;advanceCompanion(performance.now());
}
// Somebody you have met before, or their great-grandparent.
function meetRegular({def,index}){
  sim.collectionRecords??={};const id=`face:${def.id}`,first=!collection.entries[id];if(!Number.isInteger(sim.collectionRecords[id]))sim.collectionRecords[id]=sim.year;syncCollection();
  const known=regularPerson(sim,def);soundscape?.play('chime-soft');
  if(index==null){showToast(`${def.title}: ${known.name}. ${def.line}`,5200);return;}
  walkAlong(index);companion.person=known;$('resident-name').textContent=known.name;$('resident-trade').textContent=def.title;$('resident-bond').textContent=known.nth>1?`Al de ${known.nth}e op rij.`:'De eerste van een lange rij.';if(first)showToast(def.line,4600);companion.at=-Infinity;advanceCompanion(performance.now());
}
function advanceCompanion(now){
  if(!companion)return;
  if(!renderer.follow||sim.ending||cinemaActive()||farewell){renderer.follow=null;companion=null;$('resident-card').hidden=true;return;}
  const step=renderer.follow.step||renderer.sampleWalker(companion.person.index),stage=step?.stage==='inside'?'inside':step?.stage==='leaving'?'leaving':'out';
  // A new thought every nine seconds, or as soon as they step in or out of a door.
  if(now-companion.at<9000&&(stage===companion.stage||stage==='out'))return;
  companion.at=now;companion.stage=stage;companion.turn++;
  const regular=regularAt(companion.person.index),thought=regular&&companion.turn%3!==2?regular.thoughts[(companion.turn-(companion.turn/3|0))%regular.thoughts.length]:thoughtFor(sim,step,{turn:companion.turn,light:renderer.light,index:companion.person.index});
  const aside=stage==='inside'?`${companion.person.name} ${thought}`:companion.turn%5===4?sentenceCase(`${companion.person.quirk}.`):'';
  $('resident-thought').classList.toggle('is-thought',!aside);$('resident-thought').textContent=aside||thought;
}
$('resident-close').addEventListener('click',()=>{renderer.recenter();advanceCompanion(performance.now());});
function announceAge(){
  const age=sim.age;if(shownAge===null||sim.ending){shownAge=age.id;return;}
  if(age.id===shownAge)return;shownAge=age.id;if(!AGE_LINES[age.id])return;
  $('age-card-year').textContent=`JAAR ${age.year}`;$('age-card-title').textContent=nl(age.name);$('age-card-line').textContent=AGE_LINES[age.id];
  $('age-card').hidden=false;$('island-window').classList.add('age-shift');soundscape?.play('age');if(['industrial','modern'].includes(age.id))setTimeout(()=>soundscape?.play(age.id==='modern'?'toot':'whistle'),2400);
  maybeDive(1,1,true);
  clearTimeout(ageTimer);ageTimer=setTimeout(()=>{$('age-card').hidden=true;$('island-window').classList.remove('age-shift');},4800);
}
let shownCentury=null;
// The timeline: one stretch per age, a marker for now and a dot for each big moment you can hover.
const TIMELINE_AGES=['Begin','Oude wereld','Stoomtijd','Moderne tijd','Toekomst'];
const TIMELINE_KINDS={delight:'good',palace:'good',famous:'good',visitor:'good',treasure:'good',lighthouse:'good',age:'good',fire:'disaster',flood:'disaster',crisis:'disaster',volcano:'disaster',interference:'you',helped:'you'};
let timelineKey='';
function timelinePosition(year){
  const starts=ERAS.map(e=>Math.max(1,e.year)),end=Math.max(sim.finaleDeadline||2200,starts.at(-1)+60);
  let i=0;while(i<starts.length-1&&year>=starts[i+1])i++;
  const from=starts[i],to=starts[i+1]??end;return Math.min(1,(i+Math.max(0,Math.min(1,(year-from)/Math.max(1,to-from))))/starts.length);
}
function renderTimeline(){
  const key=`${sim.year}|${sim.era}|${sim.history.length}`;if(key===timelineKey)return;timelineKey=key;
  const ages=TIMELINE_AGES.map((label,i)=>{const el=document.createElement('span');el.className='age';el.textContent=label;el.dataset.state=i<sim.era?'past':i===sim.era?'now':'future';return el;});
  const moments=sim.history.filter(e=>TIMELINE_KINDS[e.type]&&(e.priority||0)>=78).slice(-10).map(e=>{const dot=document.createElement('span');dot.className='moment';dot.dataset.kind=TIMELINE_KINDS[e.type];dot.style.left=`${(timelinePosition(e.year)*100).toFixed(2)}%`;dot.title=`Jaar ${e.year}: ${nl(e.text)}`;return dot;});
  const marker=document.createElement('span');marker.className='marker';marker.style.left=`${(timelinePosition(sim.year)*100).toFixed(2)}%`;
  $('timeline-track').replaceChildren(...ages,...moments,marker);
  // Now in words (on phones that is all you see), and what comes next on larger screens.
  const next=ERAS[sim.era+1],now=document.createElement('b'),later=document.createElement('span');later.className='timeline-next';
  now.textContent=sim.ending?'Het verhaal is af':`Jaar ${sim.year} · ${sim.endgameStarted?'het laatste hoofdstuk':TIMELINE_AGES[sim.era]}`;
  later.textContent=sim.ending||sim.endgameStarted?'':next?` · ${TIMELINE_AGES[sim.era+1].toLowerCase()} vanaf ongeveer ${next.year}`:' · nog even tot het laatste hoofdstuk';
  $('timeline-now').replaceChildren(now,later);
}
function updateUI(){
  renderTimeline();
  announceAge();
  const century=Math.floor(sim.year/100);if(shownCentury!==null&&century>shownCentury)soundscape?.play('century');shownCentury=century;
  updateAwayReport();
  syncCollection();
  updateWishBubble();
  $('year').textContent=sim.year;
  $('era-name').textContent=nl(sim.age.name).toUpperCase();
  const nextAge=AGES.find(age=>age.year>sim.year);
  $('age-next').textContent=nextAge?`Volgend tijdperk · jaar ${nextAge.year}`:"De toekomst krijgt vorm";
  $('chapter-status').textContent=sim.sandbox?"Vrij spelen · het verhaal is klaar":sim.ending?nl(sim.outcome.title):sim.endgameStarted?`Laatste tijdperk · ${['het overleg','het laatste project','de erfenis'][Math.max(0,sim.endgamePhase)]} · klaar uiterlijk ${sim.finaleDeadline}`:`Laatste tijdperk rond ${sim.endgameYear}`;
  $('chapter-status').classList.toggle('final-age',sim.endgameStarted);
  const identity=islandIdentity(sim),flagKey=`${identity.name}|${identity.kind}`;
  if($('geography-label').dataset.identity!==flagKey){$('geography-label').dataset.identity=flagKey;$('geography-label').innerHTML=`${flagSVG(identity,12)} <span>${identity.name.toUpperCase()} · ${nl(sim.geography?.name||'Het oorspronkelijke eiland').toUpperCase()}</span>`;document.title=`${identity.name} · Do Nothing Island`;}
  $('population').textContent=Math.floor(sim.population).toLocaleString();
  if(!shownRemark || /^Six people\./.test(shownRemark)&&Math.floor(sim.population)!==6 || performance.now()-lastRemarkAt>=6500){shownRemark=sim.populationNote;lastRemarkAt=performance.now();$('population-note').textContent=nl(shownRemark);}
  $('happiness').textContent=nl(sim.happiness);
  $('interference-count').textContent=sim.interferences;
  $('land-area').textContent=sim.land.length;
  $('start-size').textContent=sim.geographyVersion<3?'Bewaard eiland · Nieuw groot eiland geeft meer ruimte':`${sim.originalArea} natuurlijke landtegels · de ruimte is er al`;
  updateCinemaUI();
  $('land-added').textContent=sim.reclaimed.length?`+${sim.reclaimed.length} geleend van de zee`:"voorlopig allemaal natuurlijk";
  const exact=sim.config.showNumbers===true,feel=feelings(sim),numbers={food:Math.floor(sim.food).toLocaleString('nl-NL'),wood:Math.floor(sim.wood).toLocaleString('nl-NL'),prosperity:String(Math.floor(sim.prosperity))};
  $('resources').classList.toggle('feeling',!exact);
  for(const key of ['food','wood','prosperity']){$(key).textContent=exact?numbers[key]:feel[key];$(key).title=exact?feel[key]:`${numbers[key]}${key==='prosperity'?'%':''}`;}
  $('water-status').textContent=exact?`Zoetwater · ${Math.round(sim.freshwater)}%`:feel.water;
  $('environment-status').textContent=exact?`Levend landschap · ${Math.round(sim.environment)}% · vervuiling ${Math.round(sim.pollution)}%`:feel.environment;
  $('legacy-status').textContent=sim.interferences?`${sim.influence.rain} regenbuien · ${sim.influence.nudge+sim.influence.rescues} keer hulp · ${sim.influence.rumble} bevingen · ${sim.influence.fire} vuren · ${Math.round(sim.influence.dependence)}% afhankelijkheid`:"Een zelfstandige beschaving · geen hulp van buitenaf";
  $('council-status').textContent=sim.civicProject?`${nl(sim.civicProject.title)} · ${{debate:"overleg",building:"bouw"}[sim.civicProject.phase]||"uitvoering"}`:exact?`Voedsel ${sim.balance.food>=0?'+':''}${sim.balance.food.toFixed(1)} / jaar · publieke kosten ${sim.balance.expenses.toFixed(1)}`:feel.council;
  $('open-ending').hidden=!sim.outcome;
  updateSnapshotOptions();
  $('energy-source').textContent=sim.power>0?`ϟ ${nl(sim.energySource)} · ${Math.round(sim.power)} opgewekt / ${Math.ceil(sim.powerDemand)} gebruikt`:nl(sim.energySource);
  const sites=sim.land.filter(t=>t.buildSite);
  $('civic-life').textContent=sim.protestUntil>sim.year?"Een protest op het plein.":sites.length?`${sites.length} bouwplaats${sites.length===1?'':'en'} · ${sim.carCount?`${sim.carCount} auto’s op de weg`:"hun ambities achterna"}`:nl(sim.temperament.name)||"Een huisje en een kleine akker.";
  const parks=sim.buildings.filter(t=>t.building==='park').length;
  const shops=sim.buildings.filter(t=>['shop','bakery','cafe'].includes(t.building)).length;
  const fun=sim.buildings.filter(t=>['playground','fairground'].includes(t.building)).length;
  $('places-status').textContent=[parks?`${parks} park${parks===1?'':'en'}`:'',sim.beaches.length?'Strand':'',sim.forests.length?'Bos':'',shops?`${shops} winkel${shops===1?'':'s'}`:'',fun?'Vermaak':''].filter(Boolean).join(' · ');
  const facilities=['farm','factory','school','science-center'].map(type=>({type,count:sim.buildings.filter(t=>t.building===type).length}));
  const names={farm:'akkers',factory:'fabrieken',school:'scholen','science-center':"wetenschapscentra"};
  $('district-status').textContent=facilities.filter(f=>f.count).map(f=>`${f.count} ${names[f.type]}`).join(' · ');
  const ride={handcart:'Handkarren',horse:'Paard en wagen',coach:'Koetsen',oldtimer:`${Math.max(1,sim.carCount)} oldtimers`,car:`${sim.carCount} auto’s`}[sim.vehicleKind];
  $('mobility-status').textContent=sim.population<12?'Te voet over het eiland':`${ride}${sim.bikeCount?` · ${sim.bikeCount} fietsen`:''}`;
  const moods=["Een behoorlijk rustig begin","Een klein dorp. Een paar grote ideeën.","De kustlijn staat ter discussie","Een kleine wereld met heel grote plannen","Aardrijkskunde is meer een suggestie"];
  $('island-mood').textContent=sim.ending?nl(sim.outcome.consequence):sim.volcanoActiveUntil>sim.year?"De vulkaan heeft een mening":sim.storm?"De oceaan heeft iets te melden":sim.endgameStarted?"Het eiland maakt zijn laatste grote plannen":moods[sim.era];
  // One word next to the picture; the whole sentence is there for whoever points at it.
  const mood=translate(sim.storm?"Hoogwater. Bezorgde commissies.":sim.pumpBroken?"Een pomp neemt onverwacht vrij.":ambienceLine());$('weather').querySelector('span').textContent=mood.split(/(?<=[.!])\s/)[0].replace(/\.$/,'');$('weather').title=mood;
  const p=sim.project;$('project-overlay').hidden=!p||sim.ending||cinemaActive();
  if(sim.ending)$('moment-card').hidden=true;
  if(p&&!sim.ending){
    const percent=Math.min(100,Math.floor((p.stage+p.elapsed/Math.max(1,Math.round(PROJECT_STAGES[p.stage].duration*(p.manual&&p.stage===2?1.7:1)*(sim.era>=3?.6:1))))/5*100));
    $('project-name').textContent=p.isArtificial?"Een eigen eiland":p.manual?"Een beetje meer ruimte":"Onderhandelen met de zee";
    $('project-stage').textContent=sim.storm?"Wachten op rustiger water":sim.pumpBroken&&p.stage===2&&!p.manual?"De pomp herstellen":p.manual&&p.stage===2?"Met de hand droogmaken. Langzaam.":nl(PROJECT_STAGES[p.stage].name);
    $('project-percent').textContent=`${percent}%`;$('project-progress').style.width=`${percent}%`;
  }
  $('instruction').style.opacity=sim.year>90?'.5':'1';
  if(sim.ending && !sim.endingSeen&&!cinemaActive()){sim.endingSeen=true;save();openEnding();}
  updateHistory();
  updateClock();
}
function momentTarget(entry){
  if(Number.isFinite(entry.x)&&Number.isFinite(entry.y))return sim.tile(entry.x,entry.y);
  if(entry.type==='palace')return sim.tile(-1,1);
  return sim.tile(0,1);
}
function focusPlace(tile){if(!tile)return;renderer.focusTile(tile);inspectTile(tile);}
let chipAt=-Infinity,chipTimer=null,chipEntry=null;
function surfaceStory(entries){
  // Look, do not read: the stories wait in the book, unless you asked for them.
  if(sim.config.storyCards!==true)return;
  // A quiet start: no story notes in the first 150 years, and on a phone not while a wish is showing.
  const now=performance.now();if(now-chipAt<75000||sim.ending||sim.year<150||typeof window!=='undefined'&&window.innerWidth<700&&!$('wish-bubble').hidden)return;
  const pick=entries.find(e=>e.type==='family')||entries.find(e=>['famous','treasure','delight','palace'].includes(e.type));if(!pick)return;
  chipAt=now;chipEntry=pick;const text=nl(pick.text),short=text.length>90?text.slice(0,88)+'…':text;
  $('story-chip-text').textContent=short;$('story-chip').hidden=false;clearTimeout(chipTimer);chipTimer=setTimeout(()=>{$('story-chip').hidden=true;},14000);
}
function queueMoments(entries){
  if(sim.config.storyCards!==true)return;
  for(const entry of entries){if((entry.priority||eventPriority(entry.type))<76||seenMoments.has(entry.id))continue;seenMoments.add(entry.id);momentQueue.push(entry);}
  momentQueue.sort((a,b)=>(b.priority||eventPriority(b.type))-(a.priority||eventPriority(a.type))||a.year-b.year);
  if(momentQueue.length>40)momentQueue.length=40;
}
function presentMoment(now){
  if(sim.config.storyCards!==true||!momentQueue.length||now-momentAt<8500||sim.ending||cinemaActive()||otherDialogOpen())return;
  activeMoment=momentQueue.shift();momentAt=now;
  const priority=activeMoment.priority||eventPriority(activeMoment.type);
  $('moment-card').hidden=false;$('moment-year').textContent=`JAAR ${activeMoment.year} · ${priority>=90?"EEN KEERPUNT":"EILANDGESCHIEDENIS"}`;
  $('moment-title').textContent=({palace:"Het eerste huis heeft toekomst",age:nl(sim.age.name),endgame:"Het laatste hoofdstuk van het eiland",flood:"De waterkant heeft hulp nodig",reform:"Een discussie wordt een plek",legacy:"Ze herinneren zich jouw bezoek",visitor:"Bezoek van overzee",famous:"Een beroemde eilander",technology:"Een nieuwe manier van leven",interference:"Jouw hand in hun geschiedenis",crisis:"Een waarschuwing van de zee"})[activeMoment.type]||"Een beetje geschiedenis";
  $('moment-text').textContent=nl(activeMoment.text);
  updateClock();
}
function updateSnapshotOptions(){
  const signature=sim.snapshots.map(s=>s.year+':'+s.label).join('|');if(signature===snapshotSignature)return;snapshotSignature=signature;
  const select=$('history-snapshot'),value=select.value;
  select.replaceChildren(...sim.snapshots.map((snapshot,index)=>{const option=document.createElement('option');option.value=String(index);option.textContent=`${snapshot.year} · ${nl(snapshot.label)}`;return option;}));
  select.value=value&&sim.snapshots[Number(value)]?value:'0';renderer.historySnapshot=sim.snapshots[Number(select.value)];
}
function renderEnding(){
  const o=Object.fromEntries(Object.entries(sim.outcome||ENDINGS.independent).map(([key,value])=>[key,typeof value==='string'?nl(value):value]));
  // The island's own name is the title; how it ended is a sentence below it.
  $('ending-title').textContent=islandIdentity(sim).name;$('ending-quote').textContent=o.title;$('ending-description').textContent=`“${o.quote}” ${o.description}`;$('ending-consequence').textContent=o.consequence;$('ending-detail').textContent=`${o.detail}${sim.origin?` Het oudste spoor van het eiland: ${sim.origin.name.toLowerCase()}.`:''}`;
  $('ending-stats').textContent=`Jaar ${o.year||sim.year} · ${Math.round(o.population??sim.population).toLocaleString("nl-NL")} inwoners · ${o.land??sim.land.length} landtegels · ${o.interferences??sim.interferences} ingrepen`;
  try{$('ending-photo').hidden=!islandPortrait($('ending-photo'),sim);}catch{$('ending-photo').hidden=true;}
  renderMissed();$('ending-more').open=false;
  const influence=o.influence||sim.influence;
  $('ending-causes').textContent=(o.interferences??sim.interferences)?`Jouw invloed: ${influence.rain} regenbuien, ${influence.nudge+influence.rescues} keer hulp, ${influence.rumble} bevingen. ${Math.round(influence.dependence)}% afhankelijkheid; ${influence.fear} angst. ${nl(o.lastConsequence||sim.interventionLedger.at(-1)?.consequence||'')}.`:"Jij keek toe. Zij namen hun eigen beslissingen. De wegen, ruzies en prestaties zijn van hen.";
  $('ending-chronicle').replaceChildren(...(o.chronicle||sim.history.filter(e=>['palace','reform','flood','endgame','legacy'].includes(e.type)).slice(-5)).map(historyItem));
  const score=currentScores(sim,sim.outcome?.scores);$('ending-score').textContent=String(score.total);$('score-recipe').textContent=SCORE_RECIPE;
  $('keur-title').textContent=score.level.title;$('keur-line').textContent=score.level.line+(score.patience?` Plus ${score.patience} punten voor je geduld.`:'');{const flag=islandIdentity(sim);medalOn($('ending-medal'),{color:score.level.color,score:score.total,main:flag.main,second:flag.second,top:score.level.id==='perfect'},renderer.dpr);}$('keur-medal').setAttribute('aria-label',`${score.total} van 100`);
  $('keur-count').textContent=`Alles erop en eraan: ${score.done} van ${score.items}`;
  $('keur-list').replaceChildren(...score.checklist.map(item=>{const li=document.createElement('li');li.textContent=item.label;li.dataset.done=String(item.done);return li;}));
  const secrets=score.secrets||[];$('whisper-count').parentElement&&($('whisper-count').parentElement.hidden=!secrets.length);$('whisper-count').textContent=`Geheimen van dit eiland: ${secrets.filter(w=>w.found).length} van ${secrets.length}`;
  $('whisper-list').replaceChildren(...secrets.map(w=>{const li=document.createElement('li'),title=document.createElement('strong'),line=document.createElement('span');title.textContent=w.found?w.title:'Niet gevonden';line.textContent=w.found?w.told:w.hint;li.dataset.done=String(w.found);li.append(title,line);return li;}));
  $('score-breakdown').replaceChildren(...Object.entries(score.values).map(([name,value])=>{const item=document.createElement('details');item.className='score-row';const label=document.createElement('span'),number=document.createElement('strong'),bar=document.createElement('progress'),note=document.createElement('small'),info=explainScore(name,value,score.maxes?.[name]||score.max||100,score.tilt?.[name]);label.textContent=name;number.textContent=value;const max=score.maxes?.[name]||score.max||100;bar.max=max;bar.value=value;bar.setAttribute('aria-label',`${name}: ${value} van ${max}. ${info.what}. ${info.verdict}`);note.className='score-note';note.textContent=`${info.what}. ${info.verdict}`;const head=document.createElement('summary');head.append(label,bar,number);item.append(head,note);return item;}));
}
function cinemaActive(){return !!sim.cinematic&&!sim.cinematic.completed;}
// The closing scene, live on the island itself: it grows up once more, evening falls, everybody comes to the beach with
// a lantern, and the lanterns drift to the next island. That one is real: `waiting` is the island you would sail to.
let farewell=null,waiting=null;
function freshIsland(seed){
  if(seed==null){try{seed=crypto.getRandomValues(new Uint32Array(1))[0];}catch{seed=(Date.now()^Math.floor(Math.random()*0xffffffff))>>>0;}if(!seed||seed===sim.seed)seed=(sim.seed+1)>>>0||1;}
  return new Civilization(seed,{...sim.config,maxTiles:[480,560,720].includes(sim.config.maxTiles)?FULL_GROWN:sim.config.maxTiles});
}
function prepareNext(seed=nextSeed(sim.seed)){
  const next=freshIsland(seed);let picture=null;try{picture=islePicture(next,renderer.width,renderer.height,renderer.dpr);}catch{/* Without a second canvas the isle is a simple sandbank. */}
  return{next,picture,from:sim.seed};
}
// All game long the next island already lies there, far away. Painted once, a moment after this one appeared.
let horizonAt=null;
function watchHorizon(now){
  if(renderer.nextIsle?.from===sim.seed||farewell||renderer.interacting)return;
  if(horizonAt?.seed!==sim.seed){horizonAt={seed:sim.seed,at:now+1100};return;}if(now<horizonAt.at)return;
  const from=sim.seed;renderer.nextIsle={from,picture:null};renderer.isleShown=0;
  try{renderer.nextIsle.picture=isleStamp(freshIsland(nextSeed(from)),renderer.width,renderer.height);}catch{/* No second canvas, no island in the distance. */}
}
function openScene(){
  farewell={sim,stage:'',screening:null,said:''};renderer.recenter();renderer.follow=null;renderer.farewell=openFarewell(sim);
  if(waiting?.from!==sim.seed)waiting=prepareNext();renderer.farewell.isle=waiting.picture;
  $('farewell').hidden=false;$('island-window').classList.add('in-farewell');document.body.classList.add('in-film');
}
function startFarewell(){
  const movie=sim.cinematic;openScene();
  if(movie.film===undefined||movie.film&&renderer.reduced){const film=!renderer.reduced&&filmReady(sim);movie.film=film;movie.duration=farewellSeconds(film);movie.elapsed=Math.min(movie.elapsed,movie.duration-1);}
  if(!movie.film||movie.elapsed>=FAREWELL_FILM)return;
  // As sharp as the island itself; the film lowers that by itself where a device cannot keep up.
  const stage=$('finale-canvas');
  try{farewell.screening=new IslandFilm(stage,Civilization.restore(sim.serialize()),{width:Math.round(renderer.width),height:Math.round(renderer.height),dpr:renderer.dpr,adapt:true});}catch{movie.film=false;movie.duration=farewellSeconds(false);movie.elapsed=0;}
}
function endFarewell(){
  if(!farewell)return;farewell.screening?.close();const light=renderer.farewell?.dayClock;farewell=null;renderer.farewell=null;renderer.seaFlow=0;if(light)renderer.dayClock=light;renderer.recenter();
  $('farewell').hidden=true;$('finale-canvas').classList.remove('is-on');$('island-window').classList.remove('in-farewell');$('island-window').classList.remove('at-rest');document.body.classList.remove('in-film');accumulator=0;
}
// Where the film ends, the living island takes over: same place, same size.
function duskStart(){
  const shot=farewellShot(renderer,'dusk').from,film=farewell.screening?.renderer;if(!film?.origin)return shot;
  const zoom=film.zoom*renderer.width/film.width;return{x:film.center.x,y:film.center.y+renderer.height*(.62-(renderer.width<600?.54:.52))/zoom,zoom};
}
function moveCamera(stage){
  const shot=farewellShot(renderer,stage);if(!shot)return;
  if(stage==='dusk'){const from=duskStart();renderer.center={x:from.x,y:from.y};renderer.zoom=from.zoom;}
  if(!shot.seconds){const last=shot.points.at(-1);renderer.center={x:last.x,y:last.y};renderer.zoom=last.zoom;}
  renderer.flyTo(shot.points.length>1&&!shot.seconds?shot.points.slice(-1):shot.points,shot.seconds||.01,{dip:0});
}
// One short text at a time, faded by the style sheet.
function say(title,line=''){
  const key=`${title}|${line}`;if(farewell.said===key)return;farewell.said=key;const on=!!(title||line);
  if(on){$('farewell-title').textContent=title;$('farewell-line').textContent=line;}
  for(const id of ['farewell-title','farewell-line'])$(id).classList.toggle('is-on',on);
}
function showFarewell(){
  const at=farewellAt(sim.cinematic),o=sim.outcome||ENDINGS.independent,scene=renderer.farewell;scene.clock=at.clock;
  if(at.stage==='film'){
    const page=farewell.screening?.draw(at.t,{bare:true}),on=at.t>.9;$('finale-canvas').classList.toggle('is-on',on);
    if(page)$('farewell-year').textContent=`Jaar ${page.year} · ${page.population.toLocaleString('nl-NL')} inwoners`;$('farewell-year').classList.toggle('is-on',on);
    say('',at.t>1.4&&at.t<4.6?'Zo begon het.':'');
  }else{
    if(farewell.screening&&at.clock>1.6){farewell.screening.close();farewell.screening=null;}
    $('finale-canvas').classList.toggle('is-on',false);$('farewell-year').classList.toggle('is-on',false);
    if(at.stage==='dusk')say(at.t>1&&at.t<6.4?nl(o.title):'',nl(o.quote));
    else if(at.stage==='lanterns')say('',at.t>1.2&&at.t<6.6?'Op de laatste avond komt iedereen naar zee.':at.t>7.6&&at.t<14.2?farewellWave(sim):'');
    else if(at.stage==='words')say(at.t>.8&&at.t<7.4?farewellWords(sim):'');
    else say(at.t>4.2?'En daar ligt er nog een.':'');
    if(at.clock>=RELEASE&&!scene.released){scene.released=true;soundscape?.play('chime-soft');}
  }
  // The evening stands ready behind the film, painted twice in advance, so the change from one to the other never waits.
  for(const [i,left] of [2.6,1.3].entries())if(at.stage==='film'&&at.t>FAREWELL_FILM-left&&(scene.ready||0)<=i){scene.ready=i+1;const from=duskStart();renderer.center={x:from.x,y:from.y};renderer.zoom=from.zoom;renderer.flyTo([from],.01,{dip:0});renderer.draw(performance.now());}
  if(at.stage!==farewell.stage){farewell.stage=at.stage;if(at.stage!=='film')moveCamera(at.stage);}
}
function updateCinemaUI(){$('island-window').classList.toggle('cinema-playing',cinemaActive());$('cinema-pause').textContent=paused?'Verder afspelen':'Pauze';}
// The end card lies over the last picture: this coast, the lanterns, and the island in the distance.
function openEnding(){
  const glide=farewell?.sim===sim&&farewell.stage!=='film'&&farewell.stage!=='';if(!farewell||farewell.sim!==sim)openScene();const arrived=farewell.stage==='horizon'&&!!renderer.flight;
  const scene=renderer.farewell;scene.clock=Math.max(scene.clock,farewellSeconds(false));farewell.stage='horizon';say('');$('farewell-year').classList.remove('is-on');$('finale-canvas').classList.remove('is-on');
  $('island-window').classList.add('at-rest');if(!renderer.outline)renderer.draw(performance.now());
  if(!glide)moveCamera('rest');else if(!arrived)renderer.flyTo(farewellShot(renderer,'horizon').points.slice(-1),1.8,{dip:0});
  renderEnding();$('ending-dialog').showModal();updatePause();
}
function completeCinema(){
  sim.cinematic.elapsed=sim.cinematic.duration;sim.cinematic.completed=true;sim.endingSeen=true;beatHoldUntil=0;momentQueue=[];
  openEnding();updateCinemaUI();updateUI();save();
}
// Sailing across: the card goes, the island comes closer, and at the end the picture of it becomes the real one.
function sailTo(crossing){
  waiting=crossing;if(!farewell)openScene();const scene=renderer.farewell;scene.isle=crossing.picture;scene.clock=Math.max(scene.clock,farewellSeconds(false));
  scene.cross={t:0,length:renderer.reduced?.6:6.5};farewell.leaving=true;$('ending-dialog').close();say('');paused=false;updatePause();soundscape?.play('whoosh');
}
function landAshore(){
  const cover=$('finale-canvas'),picture=waiting?.picture;
  try{cover.width=canvas.width;cover.height=canvas.height;cover.getContext('2d').drawImage(canvas,0,0);cover.classList.add('is-cover');}catch{}
  endFarewell();$('farewell').hidden=false;newIsland(waiting.next);waiting=null;
  if(picture){renderer.center={...picture.center};renderer.zoom=picture.arrive.zoom;}renderer.dayClock=3.32*DAY_SECONDS;
  const done=()=>{cover.classList.remove('is-cover');if(!farewell)$('farewell').hidden=true;};setTimeout(()=>cover.classList.add('is-gone'),60);setTimeout(()=>{done();cover.classList.remove('is-gone');},1300);
}
function renderMissed(){
  const missed=missedThings(collection,sim.seed),row=$('missed-row');$('missed').hidden=!missed.list.length;$('missed-title').textContent=`Dit heb je nog niet gezien · ${missed.seen} van ${missed.all} gevonden`;
  const show=(entry,button)=>{$('missed-hint').textContent=entry.hint;for(const b of row.children)b.setAttribute('aria-pressed',String(b===button));};
  row.replaceChildren(...missed.list.map((entry,i)=>{const button=document.createElement('button');button.innerHTML=`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${shadowOf(entry)}"/></svg>`;button.setAttribute('aria-label',`Hint ${i+1}`);button.addEventListener('click',()=>show(entry,button));return button;}));
  if(missed.list.length)show(missed.list[0],row.children[0]);
}
function finishIntro(){
  try{localStorage.setItem(introKey,'done');}catch{}
  speed=1;sim.config.speedMultiplier=1;paused=false;accumulator=0;lastTime=performance.now();
  for(const button of document.querySelectorAll('[data-speed]')){const selected=Number(button.dataset.speed)===1;button.classList.toggle('active',selected);button.setAttribute('aria-pressed',String(selected));}
  $('intro-dialog').close();updateCinemaUI();updatePause();save();
}
function advanceFarewell(dt,modal){
  if(cinemaActive()){
    if(!farewell||farewell.sim!==sim){if(modal)return;endFarewell();startFarewell();}
    if(paused||modal||document.hidden)return;
    if(advanceCinema(sim,dt))completeCinema();else showFarewell();
  }else if(farewell){
    const scene=renderer.farewell;scene.clock+=dt;
    if(scene.cross){if(scene.cross.t>=scene.cross.length)landAshore();}
    else if(!$('ending-dialog').open)endFarewell();
  }
}
function frame(now){
  const dt=Math.min(.15,(now-lastTime)/1000);lastTime=now;
  const modal=otherDialogOpen();
  if(!paused && !modal && !document.hidden && !sim.ending && !cinemaActive() && now>=beatHoldUntil){
    accumulator+=dt*speed;
    let updates=0;
    while(accumulator>=sim.yearDuration && updates<12 && !sim.ending){const duration=sim.yearDuration;sim.tick();accumulator-=duration;updates++;}
    if(updates){
      if(sim.events.length){dirtyHistory=true;queueMoments(sim.events);takeAlbumPhoto(sim.events);surfaceStory(sim.events);sim.events=[];}
      updateUI();
    }
  }
  advanceFarewell(dt,modal);offerGift();watchHorizon(now);
  if(giftSoon&&now>=giftSoon.at&&!modal){const {spot}=giftSoon;giftSoon=null;showGift(spot,true);}
  if(!paused&&!modal&&!document.hidden&&!sim.ending&&!cinemaActive()){sim.watch??={total:0,slow:0};sim.watch.total+=dt;if(speed===1)sim.watch.slow+=dt;}
  watchQuiet(now,modal);advanceCompanion(now);if(renderer.follow&&!paused&&!modal&&!document.hidden&&!sim.ending)ensureWhispers(sim).walked+=dt;watchBottle();
  // Doing truly nothing for ten minutes is rewarded with something rare.
  if(!idleShown&&now-idleSince>600000&&!paused&&!modal&&!document.hidden&&!sim.ending){idleShown=true;renderer.idleEvent={kind:renderer.light?.darkness>.4?(sim.year%2?'aurora':'meteors'):'whale',start:renderer.time};meetQuietly(renderer.idleEvent.kind);showToast(renderer.light?.darkness>.4?'Omdat je zo heerlijk niets deed: kijk eens naar de lucht.':'Omdat je zo heerlijk niets deed: kijk eens naar zee.',6000);soundscape?.play('chime');}
  if(soundscape?.enabled&&now-soundAt>400){soundAt=now;const middle=renderer.screenToTile(renderer.width/2,renderer.height/2),L=renderer.light||{};soundscape.update({place:soundPlaces((x,y)=>sim.tile(x,y),middle.x,middle.y,Math.max(2,Math.min(6,Math.round(4.5/renderer.zoom)))),winter:L.winter>.6,summer:L.summer>.5,era:sim.era,storm:!!sim.storm,night:!!renderer.light?.night,year:sim.year,building:sim.land.some(t=>t.buildSite),close:Math.max(0,Math.min(1,(renderer.zoom/Math.max(.3,renderer.fitZoom||1)-1)/1.1))});}
  if(sim.signals.length){const ordered=sim.signals.slice().sort((a,b)=>(b.priority||0)-(a.priority||0));for(const signal of ordered.slice(0,8)){renderer.addEffect(signal);if(/^Een schat/.test(signal.label||''))soundscape?.play('treasure');if(signal.type==='flood')soundscape?.play('flood');if(/^(Een schat|Opening|Onthulling|Inhuldiging)/.test(signal.label||''))maybeDive(signal.x,signal.y);if(/^(Opening|Onthulling|Inhuldiging)/.test(signal.label||''))soundscape?.play('fanfare');if(signal.type==='gift')showGift(signal,now-lastUserActivity>4000&&!paused&&!modal&&!sim.ending);else if(signal.moment)maybeDive(signal.x,signal.y,true,18);if(signal.moment){soundscape?.play(signal.moment.sound);if(sim.config.storyCards===true)showToast(signal.moment.text,5200);}}sim.signals=[];}
  presentMoment(now);
  if(paused||modal||photoOn||commissionChoice||document.hidden||sim.ending||cinemaActive()){windowSince=now;setWindowMode(false);}
  else if(now-windowSince>=WINDOW_MODE_MS)setWindowMode(true);
  if(!document.hidden)saveTimer+=dt;if(saveTimer>=10){saveTimer=0;save();}
  renderer.paused=paused||modal||sim.ending&&!farewell||now<beatHoldUntil;
  // A paused island only needs half the frames, and so does a device that struggles to keep up.
  // While you touch, drag or zoom, every frame is drawn.
  if(!paused&&!modal&&!document.hidden)renderer.keepUp(now);
  drawTick=(drawTick+1)%2;const slow=(renderer.drawCost||0)>22,interacting=now-lastUserActivity<1500;
  // Whether a drag hides the small details is settled when it starts, and only on a phone that cannot keep up.
  const moving=now-lastCameraMove<500;if(moving&&!wasMoving)lighten=lowDetailWhileMoving()&&(renderer.drawCost||0)>14;wasMoving=moving;
  renderer.interacting=moving&&lighten;
  const covered=farewell?.screening&&farewell.stage==='film'&&sim.cinematic.elapsed>2.2&&sim.cinematic.elapsed<FAREWELL_FILM;
  if(!covered&&((!renderer.paused&&(!slow||interacting))||interacting||farewell&&(!modal||!slow)||drawTick===0||renderer.needsDraw)){renderer.needsDraw=false;const t0=performance.now();renderer.draw(now);renderer.drawCost=(renderer.drawCost||0)*.9+(performance.now()-t0)*.1;}
  const night=renderer.light.darkness>.3;if(night!==nightShown){nightShown=night;$('island-window').classList.toggle('is-night',night);updateUI();}
  requestAnimationFrame(frame);
}

$('pause').addEventListener('click',togglePause);
for(const button of document.querySelectorAll('[data-speed]')) button.addEventListener('click',()=>{
  speed=Number(button.dataset.speed);
  sim.config.speedMultiplier=speed;
  for(const b of document.querySelectorAll('[data-speed]')){b.classList.toggle('active',b===button);b.setAttribute('aria-pressed',String(b===button));}
  if(paused)paused=false;
  updatePause();
  save();
});
for(const button of document.querySelectorAll('[data-speed]')){const selected=Number(button.dataset.speed)===speed;button.classList.toggle('active',selected);button.setAttribute('aria-pressed',String(selected));}
// Buttons and keys zoom in on the middle of the view.
const zoomMiddle=delta=>renderer.setZoom(delta,renderer.width*.5,renderer.height*.52);
$('zoom-in').addEventListener('click',()=>zoomMiddle(1.18));
$('zoom-out').addEventListener('click',()=>zoomMiddle(1/1.18));
$('recenter').addEventListener('click',()=>renderer.recenter());
$('help').addEventListener('click',()=>$('guide-dialog').showModal());
$('settings').addEventListener('click',()=>{$('restart-confirm').hidden=true;$('restart').hidden=false;$('settings-dialog').showModal();});
$('open-journal').addEventListener('click',()=>openBook('journal'));
$('away-dismiss').addEventListener('click',()=>{if(sim.awayReport)sim.awayReport.dismissed=true;updateAwayReport();save();});
$('away-show').addEventListener('click',()=>{
  const report=sim.awayReport;if(!report)return;
  if(report.biggest.type==='ending'){report.dismissed=true;openEnding();}
  else{report.focused=true;chooseMode('help');inspectionPinned=true;focusPlace(momentTarget(report.biggest));}
  updateAwayReport();
  save();
});
$('offline-life').addEventListener('change',event=>{sim.config.offlineProgress=event.target.checked;save();});
bookPages.forEach((page,index)=>{
  const tab=$(`book-tab-${page}`);tab.addEventListener('click',()=>openBook(page));
  tab.addEventListener('keydown',e=>{
    const step=e.key==='ArrowRight'?1:e.key==='ArrowLeft'?-1:0;if(!step)return;e.preventDefault();
    const next=bookPages[(index+step+bookPages.length)%bookPages.length];openBook(next);$(`book-tab-${next}`).focus?.();
  });
});
$('book-close').addEventListener('click',()=>$('book-dialog').close());
$('wish-open').addEventListener('click',openWishes);
$('wish-dismiss').addEventListener('click',()=>{dismissWish(sim);updateWishBubble();save();});
$('wish-bubbles').addEventListener('change',event=>{sim.config.wishBubbles=event.target.checked;updateWishBubble();save();});
$('wish-find').addEventListener('click',()=>{const wish=ensureWishes(sim).active;if(!wish)return;$('book-dialog').close();chooseMode('help');focusPlace(sim.tile(wish.x,wish.y));});
$('family-oldest').addEventListener('click',()=>$('family-generations').scrollTop=0);
$('family-latest').addEventListener('click',()=>$('family-generations').scrollTop=$('family-generations').scrollHeight);
$('family-find-home').addEventListener('click',()=>{$('book-dialog').close();chooseMode('help');inspectionPinned=true;focusPlace(sim.tile(-1,1));});
$('canvas-journal').addEventListener('click',()=>openBook());
$('inspector-close').addEventListener('click',()=>{inspectionPinned=false;$('tile-inspector').hidden=true;});
$('cinema-pause').addEventListener('click',()=>{togglePause();updateCinemaUI();});
$('ending-close').addEventListener('click',()=>$('ending-dialog').close());
$('intro-dialog').addEventListener('cancel',e=>{e.preventDefault();finishIntro();});
$('intro-close').addEventListener('click',finishIntro);
$('intro-back').addEventListener('click',()=>{introStep=Math.max(0,introStep-1);updateIntro();});
$('intro-next').addEventListener('click',()=>{if(introStep<introScreens.length-1){introStep++;updateIntro();return;}finishIntro();});
$('cinema-skip').addEventListener('click',completeCinema);
// 3.6: photo mode hides the interface, offers day or night and saves a postcard.
let photoPaused=false,photoOn=false;
function setPhotoMode(on){
  photoOn=on;renderer.posing=on;
  $('island-window').classList.toggle('photo-mode',on);$('photo-bar').hidden=!on;$('photo-mode').setAttribute('aria-pressed',String(on));
  if(on){photoPaused=paused;paused=true;}else paused=photoPaused;updatePause();setCardStyle(cardStyle);
  renderer.hover=null;$('tile-inspector').hidden=true;$('photo-print').hidden=true;$('photo-flash').hidden=true;renderer.needsDraw=true;
}
function setPhotoLight(night){const day=Math.floor(renderer.dayClock/DAY_SECONDS);renderer.dayClock=(day+(night?.02:.5))*DAY_SECONDS;renderer.draw(performance.now());}
$('photo-mode').addEventListener('click',()=>setPhotoMode(!photoOn));
$('photo-mode').setAttribute('title','Maak een foto van je eiland (F)');
$('photo-done').addEventListener('click',()=>setPhotoMode(false));
$('photo-day').addEventListener('click',()=>setPhotoLight(false));
$('photo-night').addEventListener('click',()=>setPhotoLight(true));
// Four kinds of card. The view already shows roughly what the chosen one will look like.
let cardStyle=0;
function setCardStyle(n){cardStyle=(n+CARD_STYLES.length)%CARD_STYLES.length;const style=CARD_STYLES[cardStyle];$('photo-style').textContent=`Stijl: ${style.label}`;const box=$('island-window');for(const s of CARD_STYLES)box.classList.toggle(`card-${s.id}`,photoOn&&s.id===style.id&&s.id!=='card');}
$('photo-style').addEventListener('click',()=>setCardStyle(cardStyle+1));
// Click: a flash, the picture slides into view, and it is saved.
let printTimer;
function takePhoto(){
  try{
    // Drawn once more on purpose, so nothing that talks or points is left on it.
    renderer.hover=null;renderer.draw(renderer.lastFrame||performance.now());
    const id=islandIdentity(sim),style=CARD_STYLES[cardStyle].id,card=makeStyledCard(style,canvas,{identity:id,year:sim.year,line:`${Math.floor(sim.population).toLocaleString('nl-NL')} inwoners · ${nl(sim.age.name)}`});
    const print=$('photo-print'),k=420/Math.max(card.width||420,card.height||420);print.width=Math.round((card.width||420)*k);print.height=Math.round((card.height||420)*k);print.getContext('2d').drawImage(card,0,0,print.width,print.height);
    for(const name of ['photo-flash','photo-print']){$(name).hidden=true;void $(name).offsetWidth;$(name).hidden=false;}clearTimeout(printTimer);printTimer=setTimeout(()=>{$('photo-print').hidden=true;$('photo-flash').hidden=true;},4600);
    soundscape?.play('shutter');downloadCanvas(card,`${id.name.replace(/\s+/g,'-').toLowerCase()}-jaar-${sim.year}${style==='card'?'':'-'+style}.png`);
    ensureWhispers(sim).portrait=true;save();
  }catch{setPhotoMode(false);showToast('Bewaren lukt niet in deze browser.');}
}
$('photo-save').addEventListener('click',takePhoto);
$('album-photo').addEventListener('click',()=>{for(const d of document.querySelectorAll('dialog'))if(d.open)d.close();setPhotoMode(true);});
// The island in twenty seconds. The first showing is filmed, so it can be kept.
let film=null,filmFile=null;
function playFilm(){
  if(film)stopFilm();
  if(!filmReady(sim)){showToast('Er is nog te weinig gebeurd voor een film. Precies zoals het hoort.',3600);return;}
  const small=window.innerWidth<700;let screening;
  try{screening=new IslandFilm($('film-canvas'),Civilization.restore(sim.serialize()),small?{width:854,height:480}:{});}catch{showToast('Dit filmpje lukt niet in deze browser.');return;}
  film={screening,recorder:filmFile?null:filmRecorder($('film-canvas')),from:null};$('film-save').disabled=!filmFile;if(!$('film-dialog').open)$('film-dialog').showModal();
  const mine=film,show=now=>{if(film!==mine)return;mine.from??=now;const t=(now-mine.from)/1000;screening.draw(Math.min(FILM_SECONDS,t));
    if(t<FILM_SECONDS){requestAnimationFrame(show);return;}
    const recorder=mine.recorder;mine.recorder=null;recorder?.stop().then(blob=>{if(blob){filmFile={blob,extension:recorder.extension,name:`${islandIdentity(sim).name.replace(/\s+/g,'-').toLowerCase()}-in-20-seconden`};$('film-save').disabled=false;}});};
  requestAnimationFrame(show);
}
function stopFilm(){const old=film;film=null;old?.recorder?.stop();old?.screening.close();}
$('film-dialog').addEventListener('close',()=>{stopFilm();filmFile=null;});
$('film-again').addEventListener('click',playFilm);
$('film-save').addEventListener('click',()=>{if(!filmFile)return;const url=URL.createObjectURL(filmFile.blob),a=document.createElement('a');a.href=url;a.download=`${filmFile.name}.${filmFile.extension}`;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),4000);showToast('Filmpje bewaard.',2400);});
for(const id of ['ending-film','album-film'])$(id).addEventListener('click',playFilm);
function islandLink(){try{return `${location.origin}${location.pathname}?seed=${sim.seed}`;}catch{return `?seed=${sim.seed}`;}}
$('ending-card').addEventListener('click',()=>{try{const id=islandIdentity(sim),o=sim.outcome||ENDINGS.independent,family=ensureFamily(sim),keur=currentScores(sim,o.scores),score=keur.total;
  const lines=creditsFor(sim);downloadCanvas(makeEndCard({identity:id,title:nl(o.title),quote:nl(o.quote),familyName:family.lastName,generations:family.generations.length,seed:sim.seed,year:o.year||sim.year,score,before:sim.snapshots[0]?.land,after:o.coast||sim.land.map(t=>`${t.x},${t.y}`),link:islandLink(),photo:$('ending-photo'),keur,awards:lines.filter(l=>l.kind==='award'),stats:lines.filter(l=>l.kind==='stat')}),`${id.name.replace(/\s+/g,'-').toLowerCase()}-eindkaart.png`);showToast('Eindkaart bewaard.',2400);}catch{showToast('Bewaren lukt niet in deze browser.');}});
$('toggle-details').addEventListener('click',()=>{const on=$('island-window').classList.toggle('show-details');renderer.showDetails=!!on;$('toggle-details').setAttribute('aria-pressed',String(!!on));});
$('ending-link').addEventListener('click',async()=>{try{await navigator.clipboard.writeText(islandLink());showToast('Link gekopieerd. Een vriend speelt hetzelfde eiland en mag anders ingrijpen.',3600);}catch{showToast(islandLink(),6000);}});
$('ending-replay').addEventListener('click',()=>{$('ending-dialog').close();endFarewell();startCinema(sim,sim.outcome.id,true);paused=false;updateCinemaUI();updatePause();save();});
$('find-beach').addEventListener('click',()=>focusPlace(sim.beaches[Math.floor(sim.beaches.length/2)]));
$('find-fun').addEventListener('click',()=>{if(sim.festival&&sim.year<=sim.festival.until){focusPlace(sim.tile(sim.festival.x,sim.festival.y));showToast(`${nl(sim.festival.title)} · iedereen is welkom.`,3200);return;}showToast(`Nu even geen feest. Het volgende is rond jaar ${sim.nextFestival}.`,3200);focusPlace(sim.buildings.find(t=>t.building==='town-square')||sim.buildings.find(t=>t.building==='fairground')||sim.buildings.find(t=>t.building==='bonfire'));});
$('ending-sandbox').addEventListener('click',()=>{resumeSandbox(sim);beatHoldUntil=0;momentQueue=[];$('ending-dialog').close();endFarewell();updateUI();updatePause();save();});
$('ending-new').addEventListener('click',()=>sailTo(waiting?.from===sim.seed?waiting:prepareNext()));
$('ending-same').addEventListener('click',()=>sailTo(prepareNext(sim.seed)));
// The island in the distance can be tapped as well.
$('ending-dialog').addEventListener('click',e=>{if(e.target!==$('ending-dialog')||!farewell)return;const box=canvas.getBoundingClientRect();if(pickFarewellIsle(renderer,e.clientX-box.left,e.clientY-box.top))$('ending-new').click();});
$('open-ending').addEventListener('click',openEnding);
$('find-palace').addEventListener('click',()=>focusPlace(sim.tile(-1,1)));
$('find-knowledge').addEventListener('click',()=>focusPlace(sim.buildings.find(t=>['science-center','library','school'].includes(t.building))||sim.freeLand.find(t=>t.district==='knowledge')));
$('find-fields').addEventListener('click',()=>focusPlace(sim.farms[0]));
$('history-layer').addEventListener('change',e=>{renderer.showHistory=e.target.checked;$('history-snapshot').hidden=!e.target.checked;$('history-legend').hidden=!e.target.checked;});
$('history-snapshot').addEventListener('change',e=>{renderer.historySnapshot=sim.snapshots[Number(e.target.value)]||null;});
$('moment-focus').addEventListener('click',()=>{if(activeMoment)focusPlace(momentTarget(activeMoment));});
$('moment-continue').addEventListener('click',dismissStory);
$('moment-close').addEventListener('click',dismissStory);
$('intervention-close').addEventListener('click',()=>{clearTimeout(interventionTimer);$('intervention-result').hidden=true;});
$('toast-close').addEventListener('click',()=>{clearTimeout(toastTimer);$('toast').classList.remove('visible');});
for(const button of document.querySelectorAll('[data-close]')) button.addEventListener('click',()=>button.closest('dialog').close());
for(const dialog of document.querySelectorAll('dialog')) {dialog.addEventListener('close',()=>{accumulator=0;lastTime=performance.now();updatePause();});dialog.addEventListener('click',e=>{if(e.target!==dialog || ['ending-dialog','intro-dialog'].includes(dialog.id))return;const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close();});}
$('expansion-limit').addEventListener('change',e=>{
  const occupied=sim.land.length+(sim.project?.tiles.length||0)+sim.reclaimed.filter(t=>t.kind==='flooded').length;
  const requested=Number(e.target.value);
  if(requested<occupied){e.target.value=String(sim.config.maxTiles);$('save-status').textContent="Het eiland is al groter dan die grens. De huidige kust heeft meer ruimte nodig.";return;}
  sim.config.maxTiles=requested;save();showToast("Een nieuwe grens aan hun ambities. Er is niet met hen overlegd.");
});
$('rare-endings').addEventListener('change',e=>{sim.config.rareEndings=e.target.checked;save();});
$('accelerating').addEventListener('change',e=>{sim.config.accelerating=e.target.checked;accumulator=0;updateClock();save();});
$('story-cards').addEventListener('change',e=>{sim.config.storyCards=e.target.checked;if(!e.target.checked){dismissStory();$('intervention-result').hidden=true;}save();});
$('reduce-motion').addEventListener('change',e=>{renderer.reduced=e.target.checked;sim.config.reducedMotion=e.target.checked;save();});
const toggleNumbers=on=>{sim.config.showNumbers=on;$('show-numbers').checked=on;updateUI();save();};
$('show-numbers').addEventListener('change',e=>toggleNumbers(e.target.checked));
$('resources').addEventListener('click',()=>toggleNumbers(sim.config.showNumbers!==true));
$('resources').addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();toggleNumbers(sim.config.showNumbers!==true);}});
$('show-numbers').checked=sim.config.showNumbers===true;
const volumes=()=>({music:(sim.config.musicVolume??50)/100,effects:(sim.config.effectsVolume??100)/100});
for(const [id,keyName] of [['music-volume','musicVolume'],['effects-volume','effectsVolume']]){$(id).value=String(sim.config[keyName]??(id==='music-volume'?50:100));$(id).addEventListener('input',e=>{sim.config[keyName]=Number(e.target.value);soundscape?.setVolumes(volumes());save();});}
$('auto-zoom').checked=autoZoomOn();
$('auto-zoom').addEventListener('change',e=>{sim.config.autoZoom=e.target.checked;save();});
$('day-night').addEventListener('change',e=>{sim.config.dayNight=e.target.checked;renderer.dayNight=e.target.checked;updateUI();save();});
$('restart').addEventListener('click',()=>{$('restart-confirm').hidden=false;$('restart').hidden=true;});
$('cancel-restart').addEventListener('click',()=>{$('restart-confirm').hidden=true;$('restart').hidden=false;});
function switchIsland(next,message){
  syncCollection();persistCollection();
  interferenceMode='look';chooseMode('help');
  sim=next;renderer.sim=sim;renderer.effects=[];renderer.ripples=[];renderer.visibleTiles=[];renderer.hover=null;renderer.center={x:0,y:0};renderer.zoom=1;renderer.activityTime=0;renderer.wheelTime=0;renderer.recenter();
  sim.config.speedMultiplier=speed;
  $('story-cards').checked=sim.config.storyCards===true;$('offline-life').checked=sim.config.offlineProgress!==false;
  sim.config.dayNight=renderer.dayNight;$('day-night').checked=renderer.dayNight;
  accumulator=0;paused=false;dirtyHistory=true;shownRemark='';drag=null;momentQueue=[];seenMoments=new Set();activeMoment=null;beatHoldUntil=0;momentAt=-Infinity;snapshotSignature='';renderer.showHistory=false;renderer.historySnapshot=null;$('history-layer').checked=false;$('history-snapshot').hidden=true;$('history-legend').hidden=true;$('moment-card').hidden=true;
  clearTimeout(interventionTimer);$('intervention-result').hidden=true;$('tile-inspector').hidden=true;inspectionPinned=false;
  for(const dialog of document.querySelectorAll('dialog[open]'))dialog.close();
  save();updatePause();updateUI();showToast(message);
}
// Every island you leave stays somewhere out there; the next one may hear from it.
let archipelago=[],archipelagoBefore=null;try{archipelago=readArchipelago(localStorage.getItem(ARCHIPELAGO_KEY));}catch{}
const keepArchipelago=list=>{archipelago=list;try{localStorage.setItem(ARCHIPELAGO_KEY,JSON.stringify(list));}catch{}};
function readLetter(){
  const n=sim.neighbour;if(!n)return;openBottle(sim);dirtyHistory=true;soundscape?.play('chime');
  $('letter-title').textContent=`Een brief van ${n.name}`;
  $('letter-body').replaceChildren(...letterLines(n).map(line=>{const p=document.createElement('p');p.textContent=line;return p;}));
  $('letter-sign').textContent=`${n.writer} ${n.lastName}`;$('letter-dialog').showModal();updateUI();save();
}
function waveAcross(){renderer.waveAt=renderer.time;soundscape?.play('chime-soft');showToast(`Je zwaait. Op ${sim.neighbour.name} knippert iemand met een lamp.`,4200);}
$('letter-wave').addEventListener('click',()=>{$('letter-dialog').close();renderer.recenter();waveAcross();});
// Once a bottle is bobbing along the coast, mention it a single time.
function watchBottle(){if(bottleWaiting(sim)&&!sim.neighbour.announced&&!otherDialogOpen()&&!windowMode){sim.neighbour.announced=true;}}
function newIsland(next=null){
  archipelagoBefore=archipelago;keepArchipelago(addToArchipelago(archipelago,sim));
  previousIsland=sim.serialize();endFarewell();next||=freshIsland(nextSeed(sim.seed));meetNeighbour(next,archipelago);
  switchIsland(next,"Een nieuwe kust. Nieuwe bergen. De bewoners weten van niets.");
  $('undo-reset').hidden=false;clearTimeout(undoTimer);
  undoTimer=setTimeout(()=>{previousIsland=null;$('undo-reset').hidden=true;},UNDO_MS);
}
$('new-island').addEventListener('click',()=>newIsland());
$('story-chip').addEventListener('click',()=>{$('story-chip').hidden=true;openBook(chipEntry?.type==='family'?'family':'journal');});
try{const id=islandIdentity(sim);$('title-island').textContent=sim.year>1?`${id.name} · jaar ${sim.year}`:`${id.name} · een nieuw begin`;}catch{}
// Somebody who comes back in the middle of the closing scene does not need to be told which island this is.
if(sim.ending)$('title-card').hidden=true;
// Minimal interface: the few buttons that used to live around the island join the bar at the bottom.
$('island-toolbar').append($('new-island'),$('undo-reset'),$('open-ending'));
$('confirm-restart').addEventListener('click',()=>newIsland());
$('undo-reset').addEventListener('click',()=>{
  const previous=previousIsland&&Civilization.restore(previousIsland);if(!previous)return;
  if(archipelagoBefore){keepArchipelago(archipelagoBefore);archipelagoBefore=null;}
  clearTimeout(undoTimer);previousIsland=null;$('undo-reset').hidden=true;switchIsland(previous,"Je vorige eiland is terug. Niemand heeft de omweg gemerkt.");
});
const modeHints={look:'Je kijkt alleen. Kies links een ingreep als je toch iets wilt doen.',help:'Klik op een vraagteken om te lezen wat iemand vraagt. Kies zelf of je helpt.',nudge:'Klik op een huis: een aanbouw. Op een veld: irrigatie. Op lege grond: bouwers.',rain:'Klik: regen, natte grond en betere oogst. Op een brand: meteen blussen.',rumble:'Klik: de grond scheurt en huizen raken beschadigd. De inwoners reageren.',fire:'Klik op lege grond: een kampvuur. Op een gebouw: brand en een blusploeg.'};
// Clicking the active tool again puts it away: back to the ordinary cursor, just looking.
function hintOnce(key,text){sim.config.hints??={};if(sim.config.hints[key])return;sim.config.hints[key]=true;showToast(text,5200);}
function chooseMode(mode,{toggle=false}={}){
  if(toggle&&mode===interferenceMode&&mode!=='look')mode='look';
  if(mode!=='look'&&modeHints[mode])hintOnce(`mode-${mode}`,modeHints[mode]);
  interferenceMode=mode;renderer.mode=interferenceMode;inspectionPinned=false;
  for(const b of document.querySelectorAll('[data-interference]')){const selected=b.dataset.interference===mode;b.classList.toggle('active',selected);b.setAttribute('aria-pressed',String(selected));}
  $('interaction-hint').textContent=modeHints[interferenceMode];canvas.dataset.mode=interferenceMode;
}
for(const button of document.querySelectorAll('[data-interference]'))button.addEventListener('click',()=>chooseMode(button.dataset.interference,{toggle:true}));
function inspectTile(tile){
  const panel=$('tile-inspector');panel.hidden=!tile||!!renderer.peek;
  if(tile)panel.textContent=interferenceMode==='help'?describePlot(sim,tile):describePlot(sim,tile).split('\n')[0];
}
function showIntervention(x,y){
  const result=sim.lastIntervention;
  renderer.addEffect({...result,priority:100});beatHoldUntil=0;accumulator=0;soundscape?.play(result.type);
  $('intervention-result').hidden=sim.config.storyCards!==true;$('intervention-result').dataset.type=result.type;
  $('intervention-title').textContent=nl(result.title);$('intervention-detail').textContent=nl(result.detail);
  if(sim.config.storyCards!==true)showToast(result.title,2400);
  clearTimeout(interventionTimer);interventionTimer=setTimeout(()=>$('intervention-result').hidden=true,3000);
  renderer.ripple(x,y);dirtyHistory=true;updateUI();save();
}
$('wish-help').addEventListener('click',()=>openHelp());
let drag=null,keyCursor=null;
// Looking around tickles a little: leaves rustle, a bell rings, a fish jumps. It never counts as an intervention.
const AWAKE_LINES=['Hier is nog iemand wakker. Het boek is te spannend.','Hier brandt nog licht. Iemand bakt alvast het brood van morgen.','Hier is nog iemand wakker. Er moest nog één brief af.','Hier brandt nog licht. Er wordt geluisterd naar de zee.'];
function tickle(at,x,y){
  const tile=sim.tile(at.x,at.y),room=openPeek(renderer,tile);if(room){$('tile-inspector').hidden=true;showToast(ROOMS[room],5200);soundscape?.play('knock');return;}
  const sound=react(renderer,tile,{x:(x-renderer.origin.x)/renderer.zoom,y:(y-renderer.origin.y)/renderer.zoom},t=>isPasture(t)&&grazerOn(t,sim.year));
  if(tile&&(renderer.light?.darkness||0)>.6&&awakeHome(renderer)===tile)showToast(AWAKE_LINES[Math.floor(renderer.dayClock/150)%AWAKE_LINES.length],4200);
  if(!sound)return;renderer.needsDraw=true;soundscape?.play(sound);if(sound==='splash')renderer.ripple(x,y);
}
function shutHouse(){if(!closePeek(renderer))return false;inspectionPinned=false;$('tile-inspector').hidden=true;$('toast').classList.remove('visible');return true;}
function actOnTile(tile){
  if(cinemaActive()||sim.ending||shutHouse()&&['help','look'].includes(interferenceMode))return;
  if(interferenceMode==='help'||interferenceMode==='look'){const wish=ensureWishes(sim).active;if(wish&&tile.x===wish.x&&tile.y===wish.y)openWishes();else{const at=renderer.point(tile.x,tile.y);inspectionPinned=true;inspectTile(sim.tile(tile.x,tile.y));tickle(tile,at.x,at.y);}return;}
  sim.interfere(tile.x,tile.y,interferenceMode);const point=renderer.point(tile.x,tile.y);showIntervention(point.x,point.y);inspectTile(sim.tile(tile.x,tile.y));
}
// Two fingers zoom and move the island at the point between them; one finger keeps dragging and tapping as before.
const touches=new Map();let pinch=null;
const onCanvas=(x,y)=>{const r=canvas.getBoundingClientRect();return[x-r.left,y-r.top];};
const pinchNow=()=>{const [a,b]=[...touches.values()];return{size:Math.hypot(a.x-b.x,a.y-b.y),x:(a.x+b.x)/2,y:(a.y+b.y)/2};};
canvas.addEventListener('pointerdown',e=>{touches.set(e.pointerId,{x:e.clientX,y:e.clientY});if(touches.size===2){pinch=pinchNow();renderer.anchor=null;}});
canvas.addEventListener('pointermove',e=>{
  if(!touches.has(e.pointerId))return;touches.set(e.pointerId,{x:e.clientX,y:e.clientY});
  if(touches.size!==2||!pinch)return;
  const next=pinchNow();renderer.held=true;
  // Hold on to what was between the fingers and bring that spot to where the fingers are now.
  if(next.size>0&&pinch.size>0)renderer.setZoom(next.size/pinch.size,...onCanvas(pinch.x,pinch.y),...onCanvas(next.x,next.y));
  pinch=next;if(drag)drag.moved=true;
});
const releaseTouch=e=>{
  touches.delete(e.pointerId);if(touches.size<2)pinch=null;
  if(!touches.size)renderer.held=false;
};
canvas.addEventListener('pointerup',releaseTouch);canvas.addEventListener('pointercancel',releaseTouch);
document.querySelector('.population-card')?.addEventListener('click',e=>e.currentTarget.classList.toggle('expanded'));
canvas.addEventListener('pointerdown',e=>{
  if(e.button!==0)return;
  // A second finger never starts its own drag, and touching the island stops it from coasting.
  const second=drag&&touches.size>1;renderer.glide=null;
  drag={id:e.pointerId,x:e.clientX,y:e.clientY,startX:e.clientX,startY:e.clientY,at:e.timeStamp,vx:0,vy:0,moved:!!second};canvas.setPointerCapture(e.pointerId);
});
canvas.addEventListener('pointermove',e=>{
  const r=canvas.getBoundingClientRect();renderer.hover=renderer.pick(e.clientX-r.left,e.clientY-r.top);
  if(e.pointerType!=='touch')canvas.style.cursor=!drag&&(pickBottle(renderer,e.clientX-r.left,e.clientY-r.top)||(interferenceMode==='help'||interferenceMode==='look')&&(renderer.pickWalker(e.clientX-r.left,e.clientY-r.top)!==null||pickNeighbour(renderer,e.clientX-r.left,e.clientY-r.top)||pickFarIsle(renderer,e.clientX-r.left,e.clientY-r.top)))?'pointer':'';
  inspectionPinned=false;
  if(photoOn)renderer.hover=null;else{inspectTile(sim.tile(renderer.hover.x,renderer.hover.y));const panel=$('tile-inspector');panel.style.left=`${Math.min(r.width-230,e.clientX-r.left+16)}px`;panel.style.top=`${Math.min(r.height-60,e.clientY-r.top+18)}px`;}
  if(!drag||touches.size>1)return;
  if(drag.id!==e.pointerId){drag={...drag,id:e.pointerId,x:e.clientX,y:e.clientY,at:e.timeStamp,vx:0,vy:0,moved:true};return;}
  const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
  if(Math.hypot(e.clientX-drag.startX,e.clientY-drag.startY)>7)drag.moved=true;
  if(drag.moved){renderer.held=true;renderer.dragBy(dx,dy);}
  const ms=Math.max(1,e.timeStamp-drag.at),k=Math.min(1,ms/45);drag.vx+=(dx/ms*1000-drag.vx)*k;drag.vy+=(dy/ms*1000-drag.vy)*k;drag.at=e.timeStamp;
  drag.x=e.clientX;drag.y=e.clientY;
});
canvas.addEventListener('pointerup',e=>{
  if(touches.size)return;
  if(drag?.moved){if(e.timeStamp-drag.at<70)renderer.letGo(drag.vx,drag.vy);else renderer.letGo();}
  if(drag && !drag.moved){
    const r=canvas.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top;
    const tile=renderer.pick(x,y);
    if(cinemaActive()){cheerCinema();renderer.ripple(x,y);drag=null;return;}
    // A tap while posing only looks. A tap beside an open house puts its roof back on; whoever is just looking around does nothing else with it.
    if(photoOn||shutHouse()&&['help','look'].includes(interferenceMode)){drag=null;return;}
    if(commissionChoice){const t=sim.tile(tile.x,tile.y);if(canCommission(sim,t)&&placeCommission(sim,commissionChoice,tile.x,tile.y)){showToast(`De bouwers beginnen aan je ${COMMISSIONS[commissionChoice].name.toLowerCase()}.`,3200);commissionChoice=null;chooseMode('nudge');dirtyHistory=true;updateUI();save();}else showToast('Daar kan het niet. Kies een vrije plek, of een boom, bos, park, tuin of akker.',2800);drag=null;return;}
    if(renderer.pickWishResident(x,y)){openWishes();drag=null;return;}
    const news=pickEdge(renderer,x,y,e.pointerType==='touch'?28:22);if(news){renderer.dive(news.tx,news.ty,14);drag=null;return;}
    if(pickBottle(renderer,x,y,e.pointerType==='touch'?26:18)){readLetter();drag=null;return;}
    if(interferenceMode==='help'||interferenceMode==='look'){const known=pickRegular(renderer,x,y,e.pointerType==='touch'?20:13);if(known&&(known.index==null||known.index!==renderer.follow?.index)){meetRegular(known);drag=null;return;}}
    if(interferenceMode==='help'||interferenceMode==='look'){const walker=renderer.pickWalker(x,y,e.pointerType==='touch'?17:10);if(walker!==null&&walker!==renderer.follow?.index){walkAlong(walker);drag=null;return;}}
    if(interferenceMode==='help'||interferenceMode==='look'){const wish=ensureWishes(sim).active;if(wish&&tile.x===wish.x&&tile.y===wish.y)openWishes();else{inspectionPinned=true;inspectTile(sim.tile(tile.x,tile.y));if(pickNeighbour(renderer,x,y))waveAcross();else if(pickFarIsle(renderer,x,y))showToast('Daar woont nog niemand. Wie weet, ooit.',3600);else tickle(tile,x,y);}drag=null;return;}
    if(sim.ending){showToast("Hun verhaal is klaar. Open het naschrift om vrij verder te spelen.");drag=null;return;}
    sim.interfere(tile.x,tile.y,interferenceMode);
    showIntervention(x,y);
    inspectTile(sim.tile(tile.x,tile.y));
  }
  drag=null;
});
canvas.addEventListener('pointercancel',()=>{drag=null;renderer.letGo();});
canvas.addEventListener('pointerleave',()=>{renderer.hover=null;if(!inspectionPinned)$('tile-inspector').hidden=true;});
// A mouse wheel moves in steps, a trackpad in many small ones (and a pinch on it arrives with ctrlKey).
canvas.addEventListener('wheel',e=>{
  e.preventDefault();const d=Math.max(-60,Math.min(60,e.deltaY*(e.deltaMode===1?20:1)));
  renderer.setZoom(Math.exp(-d*(e.ctrlKey?.011:.0018)),...onCanvas(e.clientX,e.clientY));
},{passive:false});
document.addEventListener('keydown',e=>{
  if(e.target.matches('input,select,button') || otherDialogOpen())return;
  if(e.key==='Escape'&&photoOn){setPhotoMode(false);return;}
  if(e.key==='Escape'&&renderer.peek){shutHouse();return;}
  if(e.key==='Escape'&&renderer.follow)renderer.recenter();
  if(e.code==='Space'){e.preventDefault();if(photoOn)takePhoto();else togglePause();}
  if((e.key==='f'||e.key==='F')&&!e.metaKey&&!e.ctrlKey&&!e.altKey){e.preventDefault();setPhotoMode(!photoOn);}
  if(e.key==='+'||e.key==='=')zoomMiddle(1.15);
  if(e.key==='-')zoomMiddle(1/1.15);
  if(document.activeElement===canvas){
    const step={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key];
    if(step&&e.shiftKey){e.preventDefault();renderer.dragBy(-step[0]*20,-step[1]*20);}
    // Without a mouse: arrows move a tile cursor, Enter acts on it exactly like a click.
    else if(step){e.preventDefault();keyCursor={x:(keyCursor?.x??0)+step[0],y:(keyCursor?.y??1)+step[1]};renderer.hover=keyCursor;inspectionPinned=true;inspectTile(sim.tile(keyCursor.x,keyCursor.y));}
    else if(e.key==='Enter'&&keyCursor){e.preventDefault();actOnTile(keyCursor);}
  }
});

async function toggleAudio(){
  try{
    if(!soundscape){soundscape=new Soundscape();soundscape.setVolumes(volumes());}
    if(soundscape.enabled)await soundscape.stop();else await soundscape.start();
    sim.config.sound=soundscape.enabled;save();
    $('sound').classList.toggle('enabled',soundscape.enabled);$('sound').setAttribute('aria-label',soundscape.enabled?"Zet het geluid uit":"Zet het geluid aan");
  }catch{showToast("De oceaan houdt zich stil. Geluid werkt niet in deze browser.");}
}
$('sound').addEventListener('click',e=>{e.stopPropagation();toggleAudio();});
// Sound is on by default; browsers only allow it after a first click or key press.
function autoStartSound(){if(sim.config.sound===false||soundscape?.enabled)return;toggleAudio();}
window.addEventListener('pointerdown',autoStartSound,{once:true,capture:true});
window.addEventListener('keydown',autoStartSound,{once:true,capture:true});
document.addEventListener('visibilitychange',()=>{
  accumulator=0;lastTime=performance.now();
  if(document.hidden){save();soundscape?.pause();}
  else{if(returnFromAway(sim)){dirtyHistory=true;momentQueue=[];renderer.effects=[];updateUI();}save();soundscape?.resume();}
});
window.addEventListener('pagehide',save);
let firstVisit=true;try{firstVisit=localStorage.getItem(introKey)!=='done';}catch{}
if(firstVisit)showIntro();
if(sharedFrom){previousIsland=sharedFrom;$('undo-reset').hidden=false;undoTimer=setTimeout(()=>{previousIsland=null;$('undo-reset').hidden=true;},UNDO_MS);showToast(`Je speelt een gedeeld eiland (seed ${sim.seed}). Ingrijpen mag, anders dan je vriend.`,5000);try{history.replaceState(null,'',location.pathname);}catch{}}
updateUI();updatePause();save();
if(!storageAvailable)$('save-status').textContent="Opslaan lukt hier niet. Je kunt dit bezoek wel gewoon verder spelen.";
requestAnimationFrame(frame);
