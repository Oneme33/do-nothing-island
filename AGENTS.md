# Do Nothing Island — AI-werkwijze

## Klein werken, snel beoordelen
- Eén afgebakende wijziging tegelijk. Richtbudget bij klein visueel werk: 10–15 minuten; daarna een beoordeelbaar resultaat of concrete blokkade.
- Lees met `rg` alleen de relevante functies. Begin niet telkens met een volledige inventarisatie of de hele TODO/INVENTARIS.
- Behoud de geometrische pastelstijl. Coen heeft de uitgebreide oceaan met gradients teruggedraaid; bouw daarop niet opnieuw voort.
- Gebruik bestaande code. Voeg alleen een component, hulpscript of herstructurering toe wanneer de taak dat nodig heeft.
- Controleer visueel vroeg. Gerichte tests tijdens het werk; volledige suite bij wijzigingen in simulatie/opslag of wanneer gerichte checks onvoldoende zekerheid geven.
- Bouw één keer na de laatste bronwijziging. Herhaal geslaagde checks alleen bij nieuwe wijzigingen of een concrete twijfel.
- Bestaande lokale wijzigingen behouden. Houd taken klein zodat ingewikkelde tijdelijke kopieën en selectieve commits meestal niet nodig zijn.
- Per onderdeel apart committen en pushen; daarna feedback, tenzij Coen meerdere onderdelen heeft opgedragen. Geen Codex-attributie.

## Wegwijzer
- Bron: `index.html`, `styles.css`, `src/`. `renderer.js`: canvas en camera; `app.js`: bediening; `simulation.js`: spelregels en opslag.
- `start.html` en `dist/` worden gegenereerd. Niet als bron analyseren of handmatig aanpassen.
- Node 22+. `npm run build` maakt de distributie. Visueel werk: `node --test tests/renderer.test.mjs`; spelregels/opslag: `npm test`.
- Bestaande beeldcontrole: `node scripts/visual-proof.mjs beginning beach-party`; render SVG met `scripts/render-proof.swift`. Houd seizoen/licht gelijk bij vergelijken.

## Hosting
- Nieuwe gewenste URL: `https://coenvermeer.nl/do-nothing-island/`; oud: `/nothing-island/`.
- Server: `beheer@134.209.201.232`; webroot `/var/www/coenvermeer.nl/www`. Deploy alleen de inhoud van `dist/`.
- Lees vóór serverwijzigingen `~/scripts/README.md`. Bundel SSH via één verbinding (eventueel ControlMaster). Geen root-login of sudo.
- Behoud bestaande links met een redirect op het oude pad. Controleer pagina, assets en redirect na deploy.
- Apache heeft `AllowOverride None`: `.htaccess` wordt genegeerd. De oude map gebruikt `index.php` uit `scripts/legacy-redirect.php`; laat daar geen `index.html` vóór staan in de DirectoryIndex.

## Resultaten 2026-11-02
- Zeekleur beperkt aangepast: zee `#cbdedb`, tussenwater `#c3dbd2`, kustwater `#bdd8cc`; storm `#bbcfc9`. Bestaande watertegels en spelgedrag behouden; schermgradient verwijderd.
- Controle: één build, 18 renderercontroles geslaagd, voor/na-beeld met hetzelfde licht bekeken.
- Gepubliceerd op `/do-nothing-island/`: pagina, app.js en styles.css HTTP 200; `start.html` heeft dezelfde SHA-256 als de lokale build.
- `/nothing-island/` geeft HTTP 301 naar het nieuwe pad; queryparameters blijven behouden. Doorverwijzing gevolgd tot HTTP 200.
- Oude startpagina bewaard op de server: `~/audit/do-nothing-island-move-20261102/index.html`. Voor rollback: herstel die als `nothing-island/index.html`.

## Spelverbeteringen 2026-11-02
- Brugroutes volgen echte oversteekassen; water is vóór een rivierbrug onbegaanbaar. Eerste brug is een mijlpaal. Bruggen staan minimaal vier tegels uit elkaar; elke rivierarm krijgt voorrang op extra bruggen.
- Nieuwe eilanden hebben soms één, soms twee verbonden rivierarmen. Bestaande opgeslagen geografie blijft behouden. Brugaanlopen worden vrijgemaakt en gereserveerd.
- Lopende bewoners houden hun route vast tot de reis klaar is; continue dieptesortering voorkomt verspringende hoofdjes. Pleinbestrating ligt in de grondlaag.
- Veilige Help-modus bij starten/nieuw eiland. Wensvraagtekens blijven zichtbaar als het tekstwolkje verborgen is; buiten beeld verschijnt een randmarkering.
- Beelden zijn groter, hebben verschillende materialen en een gereserveerde voorruimte; aantal groeit mee met bevolking.
- NL/EN: `localization.js` vertaalt presentatie/DOM/canvas, `english.js` bevat het vaste catalogus. Geen vertaaldienst tijdens spelen; opgeslagen verhalen blijven origineel. Taalvoorkeur staat apart van de simulatie. Controleer bij nieuwe teksten beide talen.
- Portfolio: `scripts/update-portfolio.py` plaatst Doe Niks Eiland als eerste onder persoonlijke projecten, vóór Film Atlas. Backup server: `~/audit/dni-portfolio-20261102/index-before.html`.
- Validatie: volledige suite 210/210; laatste taaltests 4/4 en app/bundelcontroles 6/6. Browser: Engelse bediening en verhaal, terugschakelen naar Nederlands en logo gecontroleerd.
- Vuurtorenlicht: vaste lichtbundelhoogte vervangen door dezelfde schaal en groeifactor als de toren (`daylight.js`). Gerichte regressie vergelijkt de werkelijk getekende lantaarn met het bundelbegin tijdens groei, pannen en zoomen; 8 dag/nachtcontroles geslaagd.

## Ronde 11 (22 en 23-12-2026)
- Nieuwe modules: `layers.js` (bewaarde tekeningen tussen beelden), `quiet.js`, `bottle.js`, `homes.js`, `fields.js`, `people.js`, `daytime.js`, `pranks.js`, `shore.js`, `centuries.js`, `filmlog.js`, `timelapse.js`. Een nieuwe module hoort ook in de vaste volgorde in `scripts/build.mjs`; de build stopt bij dubbele namen op het hoogste niveau.
- Wat in een bewaarde tekening verandert, moet in de sleutel staan: `season`/`groundSignature` in `layers.js`. Anders blijft het oude beeld staan.
- Versiering gebruikt een eigen hash of `r.time`, nooit het toeval van de simulatie. Controle: zelfde seed voor en na geeft dezelfde bevolking en hetzelfde einde.
- Eeuwmomenten veranderen tijdelijk het licht via `centuryLight`; het filmpje tekent een kopie van het eiland zonder latere gebeurtenissen.

## Ronde 12 (vanaf 23-12-2026)
- Meetlat: zichtbaar op het gewone zicht, zonder inzoomen, binnen tien minuten; voor/na-beeld van hetzelfde eiland met hetzelfde licht.
- `lifesize(x,y,draw)` in `renderer.js` vergroot een persoon mét alles wat die vasthoudt. Teken je iets bij `r.person(...)`, zet het dan samen in `lifesize`, anders past het niet.
- `wind.js` is de enige bron van wind: gebruik `windAt`/`gustAt`/`r.wind.push`, geen eigen `Math.sin`-gewiebel. `inSight` slaat over wat buiten beeld valt.
- Grote momenten lopen op `r.time` (echte seconden), niet op speljaren; zie `guestStage` in `whale.js` als voorbeeld voor 12.2.
- Dieren lopen via de kudde in `animals.js` (`showHerd`): geef elk dier een vaste sleutel, dan komt en gaat het geleidelijk. Nooit een dier aan- of uitzetten op een ja/nee zoals `night`.
- `body.in-film` is aan tijdens het slot: het eiland vult het hele scherm, alleen logo en geluidsknop blijven. Geen filmbalken; Coen vond ze te hard. Tekst op het canvas: Georgia of `"DM Sans",sans-serif`.

## Ronde 13 (vanaf 23-12-2026)
- `balance.js` bepaalt wat genoeg is: `tasteOf(s)` (eigen smaak per eiland), `needsOf(s,cadeaus)` (rust, plezier, kennis, werk) en `helpWorth(jaar)` (vroeg helpen telt zwaarder). De keur in `finale.js` gebruikt alleen die functies. Het spel legt de rekensom bewust niet uit; geef hooguit hints.
- Cadeaus: regels in `commissions.js`, tekeningen in `gifts.js`. De speler kiest uit `offer.types` (`chooseGift`/`declineGift`), de bewoners zoeken de plek; met `commissions.byHand` wijst de speler die ook aan.
- Geheimen: `whispers.js`. Een nieuw geheim heeft een `hint` zonder getallen, een `told` voor achteraf en een `done(s)` op opgeslagen gegevens. `live:true` als het pas aan het eind te beoordelen is.
- `r.person(...)` staat stil. Alleen wie echt over de grond verplaatst krijgt `walks=true` als laatste waarde.
- Mensen: nooit de tijd in `phase` van `r.person(...)` stoppen, want dat getal kiest huid, haar en broek. Een groep bij een gebeurtenis komt uit `companyOf(s,sinds)`; dansen met `drawDancer`, anders `drawFolk`.
- Verander je iets aan de keur, speel dan minstens vier eilanden uit met niets, vroeg, laat en alles helpen. Het midden moet winnen; de tabel staat bij 13.8 in `TODO.md`.
- Het slot: `farewell.js` heeft de tijdlijn (film, schemer, lantaarns, zin, horizon), de steiger en het avondlicht; `crossing.js` tekent het volgende eiland aan de horizon en de foto op de eindkaart. De bediening staat in `app.js` (`startFarewell`, `advanceFarewell`, `sailTo`). `tour.js` bestaat niet meer.
- `r.farewell` is gezet tijdens het slot én in de foto. Losse nachtversiering (vallende ster, vuurwerk, sterrenbeelden) slaat zichzelf dan over; doe dat ook bij nieuwe versiering.
- De film moet eindigen waar de avond begint: `duskStart` rekent de camera van de film om. Verander je de kadrering in `timelapse.js`, controleer dan de overgang rond 19 tot 21 seconden.
- Letters staan in `fonts/` en gaan met de build mee naar `dist/fonts`. Geen letters van buiten laden.

## Huizen en leven (vanaf 23-12-2026)
- Huizen: `cottages.js` (vormen voor oude dorpen), `dwellers.js` (wie er woont, via `homeOf`), `peek.js` (dak omhoog). Het ene rare huis per tijd staat in `s.oddHomes`. Wat aan een huis zichtbaar verandert, hoort in de sleutel van de bewaarde tekening in `layers.js`.
- Grote momenten: `stageFor(r,active,slot,stay)` in `stages.js` geeft aankomst, verblijf en vertrek in echte seconden, ook op 10×. `edges.js` wijst aan de schermrand wat buiten beeld gebeurt.
- `risings.js`: bouwen in stappen en de golf bij een nieuwe tijd. `flair.js`: eigen aankleding per karakter van het eiland.
- `regulars.js`: acht vaste figuren (index vanaf 400), plek van dit moment in `r.regularSeen`. `together.js`: wat mensen samen doen (`actsOf`, nooit twee keer hetzelfde tegelijk) en de scènes bij te veel of te weinig (`strainOf`, zelfde grenzen als `needLines` in `finale.js`). `antics.js`: dieren met een plan. `surf.js`: golfjes, netten, dolfijnen.
- Al deze versiering laat de simulatie met rust; `tests/life.test.mjs` controleert dat en ook of er alleen echte getallen getekend worden.
- Volgorde in `scripts/build.mjs`: een module waarvan een andere op het hoogste niveau een waarde gebruikt, staat ervoor (`regulars` vóór `collection`). De build leest het hele bestand na op dubbele namen. Draai de build vóór elke commit, want de losse modules werken ook als de bundel stuk is.

## Ronde 14: rust (vanaf 23-12-2026)
- Kijken, niet lezen: tekst die uit zichzelf verschijnt staat uit (`config.storyCards`, `config.wishBubbles`). Voeg geen tekstballonnen, uitroeptekens of meldingen toe.
- Weinig mensen: `walkerCount` is hooguit 14. Bij iets groots tekent `drawCrowd` (`together.js`) het dorp op één plek; `whileQuiet` laat de rest dan wegvallen. `lifeScale` blijft tussen .95 en 1.2.
- Cadeaus: `giftOffer` → `aimGift` (keuze of `'none'`) → helpen → `settleGoal`. Alle hulp loopt via `openHelp` in `app.js`. Kiest niemand, dan beslissen de bewoners na 60 jaar.
- Boten: alleen `fleet.js` laat boten varen. Een boot begint en eindigt altijd bij de kust; `tests/sea.test.mjs` controleert dat er niets verspringt of over land vaart.
- `r.posing` is aan in de fotostand: wat praat, vraagt of wijst tekent dan niet.
- Maten: nieuwe eilanden hebben 1089 tegels, oudere bewaarde 625, 841 of 961. Reken nooit met een vaste maat.
- De film in het slot gebruikt de schermscherpte en gaat in `keepUp` zelf omlaag als een toestel het niet bijhoudt. De medaille staat in `medal.js` (eindkaart én rapport).
- Volgende eiland: `nextSeed(seed)` in `crossing.js` legt vast welk eiland hierna komt; het slot, de knop Nieuw en het verre eiland (`drawFarIsle` in `farewell.js`) gebruiken dat alle drie. `farPoint` in `bottle.js` bepaalt de plek: links het lege, rechts het bewoonde, uitgaande van het gewone zicht (`r.wide`), niet van waar de camera op dat moment naar kijkt.
- Licht in de nacht: gebruik `softLight` in `daylight.js` (loopt zacht uit). Geen vlakken met een harde rand als lichtbundel. Iets verlichten doe je met `color-dodge`: dat geeft de eigen kleuren terug.
- Plaatje van een cadeau: `giftPicture` in `gifts.js` gebruikt `drawBuilding`, meet eerst hoe groot het gebouw is en past het dan in het kader. Geen losse tekening voor het plaatje maken.

## Ronde 15: lucht (24-12-2026)
- Ruimte: `HOME_SHARE`, `TOWER_CAP`, `towerGround` en `openStreets` in `simulation.js` bepalen hoeveel huizen er staan en waar torens komen. Nieuwe eilanden groeien tot `FULL_GROWN` (840); bewaarde eilanden met 720 houden hun eigen stappen.
- Het einde: `finishGround` (aangeroepen in `finishStory`) maakt polders en bouwplaatsen af of geeft ze terug. Iets nieuws dat jaren duurt, moet daar ook afgerond worden.
- Keur: `PASS_MARK` (55) in `finale.js` is de ondergrens voor wie de bewoners met rust laat. Onder de 55 komt alleen wie te veel doet. 100 moet haalbaar blijven: `tests/perfect.test.mjs` speelt dat na. Komt er meer groen of zoiets bij, pas dan `ASKED` in `balance.js` aan.
- Winter: gazons in tuinen en parken tekenen met `r.lawn(kleur)`, anders blijven ze groen in de sneeuw.
- Telefoon: scherpte tot 2; `keepUp` in `renderer.js` gaat zelf omlaag als het beeld hapert.
- Volledige suite sneller: draai de testbestanden met acht tegelijk (`ls tests/*.test.mjs | xargs -P 8 -n1 node --test`), ongeveer 2,5 minuut.
