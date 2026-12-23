# Do Nothing Island — volgende rondes

Werkwijze: **één onderdeel per wijziging**, controleren, apart committen en pushen. Standaard stopt het werk daarna zodat Coen kan testen. Bij een expliciete opdracht voor meerdere onderdelen volgen aparte commits en pushes per onderdeel. Feedback gaat vóór het volgende onderdeel.

Een vinkje betekent: geïmplementeerd en gepusht. Het betekent niet dat Coens test al is afgerond.

## Ronde 12 — Je moet het kunnen zien (23-12-2026)

Aanleiding, feedback van Coen: de walvis is meteen weer weg, er mag in het algemeen meer bewegen, de karakters lijken te veel op elkaar, en het verschil met de oude versie valt nauwelijks op.

**Dat klopt, en dit is waarom** (gemeten, oude en nieuwe versie met dezelfde opgeslagen eilanden naast elkaar):

- **Het verschil zit te laat.** De nieuwe huisvormen beginnen pas in jaar 1250, na ongeveer 16 minuten. Rond jaar 900 (11 minuten) zijn oud en nieuw bijna hetzelfde beeld.
- **De mensen zijn te klein.** Op het gewone zicht is iemand ongeveer 12 pixels hoog op desktop en 10 op de telefoon. Een hoed of mand is dan een paar pixels. Iedereen heeft hetzelfde lijf en hetzelfde loopritme.
- **Er beweegt weinig.** Rond jaar 900 verandert in een halve seconde ongeveer 1% van het beeld, bijna evenveel als in de oude versie. Boomkruinen wiegen minder dan één pixel.
- **Grote momenten zijn kort.** De walvis in de verte is 8 seconden een stilstaande vlek die in- en uitvaagt. De verdwaalde walvis duurt 18 speljaren: 11 tot 19 seconden op 1× en 1 à 2 seconden op 10×, zonder aankomst of vertrek.

**Meetlat voor elk punt:** je ziet het op het gewone zicht, zonder inzoomen, binnen de eerste tien minuten. Bij elk punt hoort een voor/na-beeld van hetzelfde eiland. De nagebootste trage telefoon blijft boven 30 beelden per seconde (nu ongeveer 54). Grootte en ★ zoals in ronde 11.

### A. De walvis en andere grote momenten

- [x] **12.1 ★ De walvis neemt de tijd.** *(middel)* Eerst een donkere schaduw onder water, dan een rug die langzaam bovenkomt en een fontein. Hij zwemt een stuk langs de kust, ademt een paar keer, en duikt met zijn staart omhoog weg in een kring van schuim. Bootjes deinen mee. Soms zwemt er een kalf naast. → *Klaar: `src/whale.js`. De walvis is ruim 40 seconden te volgen, op echte tijd en dus op elke snelheid gelijk. Hij zoekt open water dat in beeld is; soms zwemt er een kalf mee. Overdag, de eerste keer na zo'n veertig seconden kijken. De verdwaalde walvis zwemt nu eerst vanaf zee aan, blijft minstens 34 seconden en duikt daarna weg, ook op 10×.*
  *Klaar als:* hij van schaduw tot staart minstens 30 seconden te volgen is, op elke snelheid.
- [ ] **12.2 ★ Elk groot moment krijgt een begin, een midden en een eind.** *(groot)* Eeuwmomenten duren voortaan echte seconden in plaats van speljaren. De olifant loopt van het schip af, de pompoen groeit in stappen en krijgt dan pas een deur, de ganzen komen van één kant en gaan aan de andere kant weg. Bewoners lopen erheen, kijken en gaan weer naar huis.
  *Klaar als:* elk van de veertien momenten minstens 30 seconden duurt, met een zichtbare aankomst en vertrek.
- [ ] **12.3 Niets missen.** *(klein)* Gebeurt er iets groots buiten beeld, dan verschijnt er een klein teken aan de rand. In de raamstand zweeft de camera er rustig naartoe en weer terug.

### B. Karakters die je herkent

- [x] **12.4 ★ Grotere mensen met een eigen vorm.** *(middel)* Mensen worden ongeveer de helft groter en krijgen echt verschillende lijven: lang en dun, klein en rond, breed, gebogen, kind. Hoeden, manden en jassen worden overdreven groot en krijgen duidelijkere kleuren. Huizen en deuren blijven kloppen. → *Klaar: `src/people.js` opnieuw getekend: zes lijven, tien jaskleuren, en gereedschap per beroep (hooivork, hengel, broodmand, zak, plank, boeken). Op het gewone zicht anderhalf keer zo groot, ongeveer 18 pixels; dichtbij krimpen ze terug, zodat deuren blijven kloppen.*
  *Klaar als:* mensen op desktop minstens 18 pixels hoog zijn en je op een gewoon schermbeeld vijf types kunt aanwijzen.
- [x] **12.5 ★ Iedereen een eigen loopje.** *(middel)* De oude man schuifelt, het kind huppelt, de bakker heeft haast, de boer slentert, de hond trekt zijn baas vooruit. Nu loopt iedereen in dezelfde maat. → *Klaar: zeven loopjes met een eigen tempo, dus de bakker haalt de boer in. Wie stilstaat, staat nu ook echt stil en zwaait soms.*
- [ ] **12.6 ★ Acht bekende gezichten.** *(groot)* Vaste figuren die je elke eeuw terugziet, telkens als nazaat van de vorige: de postbode die altijd te laat is, de visser die nooit iets vangt, de vrouw met de gans, de burgemeester met de te grote ketting, de uitvinder met rook uit zijn hoed. Elk met een eigen vorm, kleur en gewoonte. Tik erop en je loopt mee. Ze komen in de verzameling.
- [ ] **12.7 Mensen doen iets met elkaar.** *(middel)* Zwaaien, een praatje, samen een plank of piano dragen, achter een weggelopen hond aan, op een bankje zitten, schuilen onder een afdak als het regent. Nu staan er vooral wat praters bij de winkels.

### C. Alles beweegt een beetje

- [x] **12.8 ★ Wind die je ziet.** *(middel)* Een windvlaag trekt over het eiland: bomen buigen na elkaar, het graan golft, de was en de vlaggen klapperen, rook waait dezelfde kant op en er vliegt af en toe een hoed weg. Bij storm hard, op zomeravonden bijna stil. → *Klaar: `src/wind.js`. Vlagen trekken over het hele eiland: bomen, gras, graan, wasgoed, vlaggen, rook en ballonnen buigen mee, en af en toe vliegt er een hoed een rondje. Rond jaar 900 verandert 2,5 keer zoveel van het beeld als eerst; duidelijk zichtbare beweging is 3,7 keer zoveel.*
  *Klaar als:* er rond jaar 900 op het gewone zicht minstens drie keer zoveel beweegt als nu.
- [ ] **12.9 Bouwen om naar te kijken.** *(middel)* Nu staat er een steiger en is het huis er ineens. Voortaan zie je het groeien: eerst palen, dan muren, en het dak landt er met een klein veertje op. Daarna gaat de deur open en trekt er iemand in.
- [ ] **12.10 Dieren met een plan.** *(middel)* Schapen lopen achter elkaar aan, een koe gaat midden op de weg staan, een kat springt van dak naar dak, een vlucht vogels strijkt neer en vliegt samen weer op.
- [ ] **12.11 Een zee die leeft.** *(middel)* Golfjes rollen tot op het strand, boten trekken een spoor en halen netten op, dolfijnen zwemmen een stukje mee. Zelfde vlakke kleuren, geen verlopen.

### D. Vanaf het begin anders

- [ ] **12.12 ★ Oude dorpen met eigen huizen.** *(groot)* De eerste 16 minuten bestaat het dorp uit een paar huisvormen die overal terugkomen. Nieuw voor de vroege tijd: rieten hut, langhuis, vakwerkhuis, huis met buitentrap, schuur met ooievaarsnest, smidse met gloeiend vuur.
  *Klaar als:* een schermbeeld van jaar 300 en van jaar 900 duidelijk anders oogt dan nu.
- [ ] **12.13 ★ Elk eiland een eigen gezicht.** *(groot)* Het karakter van een eiland (zeevaarders, tuiniers, uitvinders of bouwers) verandert nu vooral de cijfers. Voortaan zie je het ook: het zeevarende eiland heeft witte huisjes, netten en scheve steigers, het tuineiland boomgaarden en bloemendaken, het uitvinderseiland rare molens en buizen, het bouwerseiland torens en steigers.
  *Klaar als:* je bij vier eilanden naast elkaar in een oogopslag ziet dat ze verschillen.
- [ ] **12.14 Elke tijd komt met een klein feest binnen.** *(middel)* Bij een nieuw tijdperk trekt de verandering als een golf over het eiland: lantaarns springen aan, daken wisselen, de eerste trein toetert. Nu zie je vooral een titel.

### Voorgestelde volgorde

1. **Waar je om vroeg:** 12.1, 12.4 en 12.5, en meteen daarna 12.8.
2. **Het verschil vanaf minuut één:** 12.12 en 12.13, stap voor stap met beoordeling.
3. **De momenten:** 12.2 en 12.3.
4. **De rest:** 12.6 en 12.7, daarna vrije keuze.

**Bewust niet op de lijst:** verlopen in het water, minispelletjes, en meer knoppen of meters.

## Ronde 11 — Het eiland dat je niet wilt wegklikken (22-12-2026)

Gebaseerd op acht eilanden die zonder ingreep zijn uitgespeeld, schermbeelden uit jaar 908 en 2260 op desktop en telefoon, en een snelheidsmeting. Grootte: **klein** = één wijziging, **middel** = een paar samenhangende wijzigingen, **groot** = in stappen, met een beoordeling tussendoor. ★ = grootste winst.

**Gebouwd op 22-12-2026:** 11.1 tot en met 11.4 en 11.19. Acht onaangeraakte eilanden lossen nu elk ongeveer de helft van hun wensen op (keur 67 tot 77, was 51 tot 81) en eindigen in zeven verschillende jaren. Seed 1 houdt zijn zeldzame lange slot (jaar 2560, 43 minuten). Op telefoons staan de ingrepen in een eigen rij boven de tijdbalk en het jaar onder het aantal bewoners. De eerste tik in de raamstand haalt alleen de knoppen terug.

**Rest van de ronde, gebouwd op 22 en 23-12-2026:** 11.5 tot en met 11.18 en 11.20 tot en met 11.23. Online sinds 23-12-2026. Nog door Coen te beoordelen: het geluid, en alles op een echte telefoon.

### A. Eerst repareren

- [x] **11.1 ★ Niets doen moet eerlijk beloond worden.** *(klein)* Of bewoners een wens zelf oplossen, hangt nu af van een rekensom met het jaartal (`wishes.js:135`). Op eiland 99 lukt dat daardoor nul keer en is de band 0 van 35; de keur zakt naar 51, terwijl vergelijkbare eilanden 75 tot 79 halen. Echte, per wens bepaalde kans maken.
  *Klaar als:* acht onaangeraakte eilanden allemaal een deel van hun wensen zelf oplossen.
- [x] **11.2 ★ Elk eiland zijn eigen einde.** *(klein)* Zeven van de acht eilanden eindigen in precies jaar 2270, na 36,3 minuten. Het slot start eerder bij 23 van de 26 onderdelen, maar drie daarvan (twee cadeaus en jouw standbeeld) krijg je alleen door te helpen. Die drie niet meetellen voor de start van het slot.
  *Klaar als:* de eindjaren van acht onaangeraakte eilanden duidelijk uiteenlopen.
- [x] **11.3 Bovenbalk op de telefoon.** *(klein)* In het laatste hoofdstuk schuift ‘Jaar 2260 · het laatste hoofdstuk’ over het aantal bewoners heen. Kortere tekst of een tweede regel.
- [x] **11.4 Knoppen voor duimen.** *(klein)* Op de telefoon zijn de knoppen 25 tot 28 pixels hoog. Het raakvlak naar 44 brengen; het uiterlijk mag klein blijven. Op desktop de kleinste letters (8 tot 9 pixels) naar minstens 11.
- [x] **11.5 Groen rondje met streep.** *(klein)* Tussen de huizen staat een groot groen rond teken dat nergens bij lijkt te horen (jaar 908, rechts van het midden). Uitzoeken wat het is en herkenbaar maken. → *Klaar: het was een standbeeld, een ovaal met een schuine glansstreep. Nu is het een haas met gespitste oren.*

### B. Smoother

- [x] **11.6 ★ Vaste delen niet steeds opnieuw tekenen.** *(groot)* Elk beeld wordt nu het hele eiland opnieuw getekend. Grond, wegen, kust en rivier in een tussenbeeld bewaren en alleen verversen als er iets verandert; daarna hetzelfde voor gebouwen. Vervangt 10.5. → *Klaar: `src/layers.js`. Grond en kust in twee tussenbeelden, huizen/akkers/bomen als losse plaatjes; rook, golven, bladeren en mensen blijven live. Laat eiland op nagebootste trage telefoon van 65 naar 25 ms per beeld, desktop van 14 naar 5 ms. Hoogstens 0,1% van de pixels wijkt zichtbaar af van de oude tekenwijze.*
  *Nu gemeten:* laat eiland op desktop ongeveer 50 beelden per seconde, op een nagebootste tragere telefoon ongeveer 14 (jaar 908: 27). *Doel:* 60 en minstens 30. Ook op een echte telefoon controleren.
- [x] **11.7 Geen hapering bij 10×.** *(middel)* Eén jaar doorrekenen kost laat in het spel soms 20 tot 28 milliseconden, meer dan een heel beeld. De zwaarste stappen opsporen en over meerdere beelden verdelen. → *Klaar: tegels opzoeken en wegen leggen gaat veel sneller, zonder dat er één uitkomst verandert (zes eilanden stap voor stap vergeleken). Zwaarste jaar van 29 naar 14 ms; op 10× op desktop nog 6 van de 894 beelden te laat.*
- [x] **11.8 Zachte camera.** *(klein)* Slepen met uitloop, zoomen naar de plek onder je vinger of muis, en een zachte rem aan de rand in plaats van een harde stop. → *Klaar: uitloop na slepen, zoomen en knijpen houdt de plek onder muis of vingers vast (ook verschuiven met twee vingers), de rand veert mee, en een trackpad zoomt niet meer met sprongen.*

### C. Mooier

- [x] **11.9 ★ Het late eiland laten ademen.** *(groot)* In 2260 staan er zo'n 210 huizen met bijna dezelfde vorm en 130 akkers; de stad wordt één patroon en de berg verdwijnt achter de daken. Vier stappen: (a) vijf of zes huisvormen, zoals een hoekhuis, hofje, trapgevel en laag huis; (b) blokken met een binnentuin of pleintje; (c) een vrije zichtlijn naar de berg en de oude boom; (d) akkers samenvoegen tot grotere velden met verschillende gewassen. → *Klaar: `src/homes.js` tekent acht nieuwe huisvormen (trapgevel, grachtenpandjes, stadsblok met dakkapellen, hoekhuis met torentje, hofje, twee-onder-een-kap, laag huis, dak met tuin); de helft volgt de buurt, de rest kiest zelf. In het zicht op de berg en de oude boom blijft het laag, ook geen torenflats meer. `src/fields.js` voegt akkers samen tot velden met tarwe, kool, koolzaad, vlas, bieten of braak, die meekleuren met de seizoenen; weilanden zijn grotere blokken zonder tussenhek. Inwoners en aantal huizen bleven op vier proefeilanden gelijk; de tekentijd ook.*
- [x] **11.10 Rafelige kust.** *(middel)* Nieuw land eindigt nu in kaarsrechte randen en punten. Afgeronde hoeken, riet, een zandplaat, een steigertje. Zelfde vlakke pastelkleuren, geen verlopen in het water. → *Klaar: `src/shore.js`. Uitstekende hoeken zijn afgerond, de ondiepe strook heeft bolle randen in dezelfde twee vlakke kleuren, en er staan riet en oude paaltjes in het water. Ook een zandbank met meeuwen en een steigertje met een visser die nog nooit iets ving. Land aan de rand van de kaart kreeg nooit een kust; dat is meteen hersteld.*
- [x] **11.11 Mensen met karakter.** *(middel)* Een paar duidelijke silhouetten: hoed, mand, kind, stok, hondje. Klein blijven, wel herkenbaar bij normale zoom. → *Klaar: `src/people.js`. Bewoners hebben nu een vast uiterlijk dat bij hun beroep past: strohoed, mand, kind aan de hand, stok, hondje, hoepel of ballon. Mutsen en sjaals in de winter, hoge hoeden in de stoomtijd en paraplu's zodra het regent.*
- [x] **11.12 Een dag die je voelt.** *(middel)* Ochtendnevel op het water, marktdrukte overdag, lange schaduwen, en 's avonds ramen die één voor één uitgaan, met altijd één iemand die nog wakker is. → *Klaar: `src/daytime.js`. Nevel op het water bij zonsopkomst, lange schaduwen die met de zon meedraaien, drukte bij de winkels rond de middag en 's nachts bijna lege straten met lantaarntjes. De ramen gaan één voor één uit; bij één huis blijft het licht aan, elke nacht een ander. Tik erop en je hoort waarom.*

### D. Leuker

- [x] **11.13 ★ De stilte lokt.** *(middel)* Het hart van het spel: hoe langer je niets aanraakt, hoe meer het eiland durft. Na één minuut een hert aan de bosrand, na drie een vos op het plein, na vijf zeehonden op het strand, na tien het bestaande zeldzame moment. Eén aanraking en ze schieten weg. Wat je zag, komt in de verzameling. → *Klaar: `src/quiet.js`. Hert met kalf na 1 minuut, vos na 3, zeehonden na 5, en het bestaande moment na 10. Ze kiezen elke keer een andere open plek in beeld. Nieuwe groep ‘Stille gasten’ in de verzameling; bij de eerste keer hoor je achteraf wat er stond. Pauze en een verborgen tabblad tellen niet als stilte.*
- [x] **11.14 ★ Loop een dagje mee.** *(middel)* Tik op een bewoner: de camera loopt mee en een klein kaartje toont naam, beroep en een gedachte. Soms is het een nazaat van de eerste familie. Vervangt 10.2. → *Klaar: `src/resident.js`. Tik met het wensen-gereedschap op een bewoner; de camera loopt mee en een kaartje toont naam, beroep en gedachten bij de bestemming, het weer en het seizoen. Eén bewoner heeft de sleutel van het eerste huis. Slepen, Esc of het kruisje stopt.*
- [x] **11.15 Alles reageert een beetje.** *(middel)* Een boom ritselt en er vliegen vogels op, de kerkklok luidt en mensen kijken omhoog, een bootje deint, een koe kijkt je aan. Zonder gevolgen voor de keur. Vervangt 10.3. → *Klaar: `src/react.js`. Met het wensen-gereedschap ritselen bomen en vliegen er vogels op, luidt de klok, klinkt er een antwoord uit huis, springt er een vis en geeft de berg een echo, elk met een eigen zacht geluid. Verandert niets aan het eiland of de keur.*
- [x] **11.16 ★ Flessenpost van je vorige eiland.** *(middel)* Er spoelt een fles aan met een briefje van de laatste nazaat van je vorige eiland. Bij helder weer zie je dat eiland als silhouet aan de horizon. Zo worden losse potjes één archipel. → *Klaar: `src/bottle.js`. Vanaf jaar 30 drijft er een fles langs de kust. De brief weet of je hielp, je ermee bemoeide of niets deed. Daarna ligt het vorige eiland, met zijn eigen skyline en vlag, bij helder weer linksboven in de verte; tik erop en iemand zwaait terug met een lamp.*
- [x] **11.17 Elke eeuw één ding om te onthouden.** *(groot)* Vooral het middenstuk kan het gebruiken: de winter waarin de zee bevriest, het jaar van de verdwaalde walvis, de grote kaasruzie, de nacht zonder lantaarns. Per eiland een andere greep, zodat opnieuw spelen loont. → *Klaar: `src/centuries.js`. Veertien eeuwmomenten, van de bevroren zee en de verdwaalde walvis tot de pompoen met een voordeur en de badkuipenrace. Elk eiland krijgt er acht tot veertien, op eigen jaren, soms in plaats van een jaarmarkt of toernooi. Ze staan in de kroniek en hebben een eigen bladzijde in de verzameling. De groei van het eiland verandert er niet door.*
- [x] **11.18 Kleine seizoensgrappen.** *(klein per stuk)* Schaatsers op de slotgracht, een zandkasteel dat door de vloed wordt opgegeten, een vlieger vast in de oude boom. Vervangt 10.7. → *Klaar: `src/pranks.js`. In de winter bevriest de rivier en wordt er geschaatst (de slotgracht verdwijnt achter de kasteelmuren, dus daar zag je niemand). Op het strand wordt een zandkasteel gebouwd dat de vloed weer opeet. In lente en herfst hangt er een vlieger in de oude boom, tot je de boom schudt.*

### E. Sfeer en delen

- [x] **11.19 ★ Raamstand.** *(klein)* Na een halve minuut stilte vervagen alle knoppen en kaartjes en blijft alleen het eiland over. Een beweging en alles is terug. Ideaal op een tweede scherm.
- [x] **11.20 Je eiland in twintig seconden.** *(middel)* Aan het eind een versnelde terugblik van eerste hut tot laatste jaar, te bewaren als filmpje. → *Klaar: `src/filmlog.js` en `src/timelapse.js`. Het eiland houdt elke twintig jaar een klein dagboek bij; aan het eind en in het fotoalbum speelt dat af als filmpje van twintig seconden, getekend met de echte beelden en te bewaren als video. Oude eilanden hebben pas een filmpje nadat er genoeg nieuwe jaren zijn bijgeschreven.*
- [x] **11.21 Warmer geluid.** *(middel)* Rondere klanken, een stillere nacht en geluid dat past bij waar je kijkt: strand, markt of bos. Vervangt 10.4. → *Klaar: rondere hoge tonen, een zachte ruimte om alles heen, stillere nachten en geluid van de plek waar je kijkt (strand, bos, markt, akkers, stad, water). Op gemeten waarden gecontroleerd, nog niet op gehoor.*
- [x] **11.22 Ansichtkaarten met een stijl.** *(middel)* Polaroid, miniatuureffect en een oude zeekaart in sepia. Vervangt 10.6. → *Klaar: in Vrij zicht kies je met Stijl uit ansichtkaart, polaroid, miniatuur en zeekaart, met een voorproefje in beeld. Het vraagteken van een wens staat niet meer op de foto. Op de telefoon, waar Vrij zicht geen knop had, begin je vanuit het fotoalbum in het eilandboek.*
- [x] **11.23 Mooie voorvertoning bij delen.** *(klein)* Een gedeelde link heeft nu geen afbeelding of titelkaart. Eén goede eilandfoto met titel toevoegen. → *Klaar: `share.jpg` (1200×630, een echt eiland uit het spel) met titel en omschrijving in de pagina. Werkt pas als deze versie online staat.*

### Voorgestelde volgorde

1. **Snel resultaat:** 11.1, 11.2, 11.3, 11.4 en 11.19.
2. **De basis soepel:** 11.6. Dit gaat vóór nieuwe beweging en details, omdat die het tekenen zwaarder maken.
3. **Het hart:** 11.13 en 11.14.
4. **Het grote beeld:** 11.9, stap voor stap met beoordeling.
5. **Reden om terug te komen:** 11.16 en 11.17. Daarna vrije keuze.

**Bewust niet op de lijst:** een nieuwe oceaan met verlopen (teruggedraaid), minispelletjes (eerder overgeslagen), en meer knoppen, meters of menu's. Het eiland moet rijker worden, niet drukker.

## Ronde 2 — een reden om te blijven kijken

- [x] **2.1 Familie en stamboom.** Volg de familie van de eerste hut door de eeuwen. Elke generatie krijgt een opgeslagen naam, beroep en eigenaardigheid. De stamboom en familieberichten vormen de rode draad. *(Verhalenlezer)*
- [x] **2.2 Wensen van inwoners.** Af en toe een wolkje met een vraag om regen, hulp bij brand, een feest of een bijzondere ingreep. Wel of niet helpen verandert vertrouwen en afhankelijkheid. Ook vuur en bevingen krijgen verhalende wensen. *(Experimenteerder, verhalenlezer)*
- [x] **2.3 Lichte uitdagingen.** Eén tot drie optionele wensen per eiland, zoals een kasteel vóór jaar 800 of de Renaissance bereiken zonder aanraking. Alleen zichtbaar wanneer je ze zelf opzoekt. *(Ontdekker)*
- [x] **2.4 Verzameling over eilanden heen.** Bewaar ontdekte eindes, bijzondere mijlpalen en voltooide uitdagingen. Onontdekte items krijgen silhouetten en vage hints. *(Ontdekker)*
- [x] **2.5 Geheime gebeurtenissen verzamelen.** Onder andere drie keer regen op de oude boom laten bloeien, een beving bij de vulkaan en vuur op een kampvuur tijdens een feest. Koppel ook de bestaande ontdekkingen aan de verzameling. *(Experimenteerder)*
- [x] **2.6 ‘Terwijl je weg was…’.** Een korte terugkomsamenvatting met eeuwen, gebeurtenissen en familieleden. ‘Laat zien’ brengt je naar het grootste moment. *(Rustige kijker)*
- [x] **2.7 Kroniek per tijdperk.** Hoofdstukken met een kleine illustratie en per gebeurtenis ‘Laat zien’. Familie en jouw ingrepen springen eruit. *(Verhalenlezer)*
- [x] **2.8 Filmisch einde op het echte eiland.** De camera volgt plekken uit de kroniek en eindigt bij de laatste nazaat onder de oude boom. Het tekstoverzicht komt daarna. *(Allemaal)*
- [x] **2.9 Dag, nacht en seizoenen.** Avondlicht, lantaarns, verlichte ramen, herfstbomen en sneeuw op de bergen. *(Rustige kijker)*
- [x] **2.10 Organisch begin.** Geen zichtbaar raster in jaar 1. Loopsporen worden paden en later straten; de groei naar een stad wordt zichtbaar verdiend.

## Ronde 3 — afwerking die het onvergetelijk maakt

- [x] **3.1 Eilandmuseum.** Een vanzelf meegroeiende tijdcapsule met verdwenen gebouwen, grote ingrepen zoals ‘De Grote Brand van 412’ en ontdekte geheimen.
- [x] **3.2 Geluid dat meegroeit.** Vogels, hamers, klokken, trams en verkeer per tijdperk; eigen geluid voor iedere ingreep en meer rust in de nacht.
- [x] **3.3 Voelbare animaties bij ingrepen.** Camerabeweging en vluchtende bewoners bij bevingen, rook en emmerploegen bij vuur, regenspetters op velden. Bouw voort op wat al aanwezig is.
- [x] **3.4 Overgangen tussen tijdperken.** Een korte titelkaart, zachte kleurverschuiving en eigen muziekmotief voor hoofdstukken en ritme.
- [x] **3.5 Naam en vlag.** Genereer die vanuit het eilandkarakter en laat ze terugkomen op gebouwen, in het museum en op de eindkaart.
- [x] **3.6 Fotomodus.** Verberg de interface, zoom vrij, kies dag of nacht en bewaar een ansichtkaart met naam, vlag en jaar.
- [x] **3.7 Deelbare eindkaart.** Een afbeelding met eindtitel, quote, toen-en-nukaarten, familienaam en seed. Een vriend kan hetzelfde eiland spelen en anders ingrijpen.
- [x] **3.8 Getallen met gevoel.** Zinnen zoals ‘De schuren puilen uit’ en ‘De gemeente telt haar munten’; tikken onthult het echte getal.
- [x] **3.9 Mobiel schermvullend.** Schermvullend eiland, uitschuifbare statistieken, pinch-to-zoom en duimvriendelijke ingrepen onderaan.
- [x] **3.10 Techniek en toegankelijkheid.** Soepel op 10× met een grote stad, terrein cachen en niet blijven tekenen tijdens pauze. Toetsenbordbediening, contrast en een opgeslagen voorkeur voor rustige animaties.

## Nu aan de beurt

**Ronde 4, op basis van Coens feedback, gepusht:** geluid standaard aan, tempo eerst vlot en later rustiger, groter eiland met torenflats, voertuigen per tijdperk, zwaardere schade door beving en vuur, groeiend kasteel, groter plein, dieren, schat-animatie, standbeelden (ook voor jou), vier nieuwe gebouwen, vijftien nieuwe vraagtekens met blijvende beloning, feesten bij wensen en openingen, echte raamverlichting en cameravluchten. Coens test in de browser volgt nog.

Aanvullende visuele feedback, na het testen van deze reeks:

- [ ] **Meer herkenbare mensjes.** Duidelijkere menselijke vormen en wat meer persoonlijkheid in de bewoners; behoud de kleine schaal en rustige uitstraling.

Daarna volgt **2.8 (filmisch einde op het echte eiland)**. Ronde 3 blijft open.

**Ronde 5, gepusht:** bezoekers van overzee (handelsschip, ontdekkingsreiziger, luchtballon op het plein, zeppelin, cruiseschip), twee buureilandjes met een veerboot vanaf 1700 en langzaam groeiende huisjes, beroemde inwoners met een blauw bordje en museumstuk, opgravingen vanaf 1890 met vondsten voor het museum, en een fotoalbum in het Eilandboek.

**Eilandkeur, gepusht en later vereenvoudigd:** de keur telt vijf onderdelen, samen 100 (compleet 20, welzijn 15, natuur 15, veerkracht 15, band 35), met een checklist van 26 dingen ‘erop en eraan’, medailles van ‘een eiland’ tot ‘Het Perfecte Eiland’, een keurronde in de rondvlucht, een keurstempel in de aftiteling, de keur op de eindkaart en ‘tot nu toe’ in het Eilandboek. Band vervangt de eerdere losse onderdelen hulp en zelfstandigheid. Niks doen geeft ongeveer 72–78, alles helpen 80–83, te veel ingrijpen ongeveer 80, het midden (helft van de wensen helpen en een paar beproevingen) 95–98.

**Volgende rondes:** zie de to-do lijst in `INVENTARIS.md`.

**Kasteelgrond, gepusht:** het kasteel krijgt twee ringen grond (24 tegels): een siertuin en daaromheen een kasteelpark met bomen, vijvertjes en bankjes. Het label staat weer bij het kasteel.

**Fase 1, gepusht:** spel van ongeveer 58 naar 35 minuten op 1×; het slothoofdstuk begint pas als het eiland (bijna) compleet is, per eiland tussen 2085 en 2170; drie nieuwe eindes zonder ingreep (Kunstenaarseiland, Pretparkeiland, Zeevaardersvolk); de helft minder branden en ruim een derde minder feesten; maximaal één vuurtoren; wijken met karakter (oude binnenstad en kustvilla's laag, één torencentrum van hooguit 14 torens, rijtjeshuizen met huizen ertussen); dierentuin en pretpark op een eigen blok van 5×5 met verblijven, attracties, plein en parkring; bijzondere gebouwen houden een pleintje vrij; wegen met stoep en middenstreep; isometrische auto's, bussen en zweefauto's die met de straat meedraaien; grote momenten met camera, melding en geluid; groter eilandvenster met details achter een knop.

**Feedbackronde na fase 1, gepusht:** voetbruggen precies op de rivier en alleen waar een weg oversteekt; zeebruggen alleen tussen land aan twee kanten, hooguit drie, en ze verdwijnen als het water weg is; cadeaus openen meteen na de derde hulp en mogen ook op een huis (bewoners verhuizen); geen voorbijgangers op bouwplaatsen; een havenbekken dat nooit wordt ingepolderd en een havenkwartier met pakhuizen en kranen; extra stranden na 1950 en 2030, polderhoeken die teruggaan naar zee en zand en duin langs polderranden; herkenbaardere dieren; dierentuin met verblijven aan de voorkant, giraffen en een lage gras-ring, en een vrijgemaakte voorstrook bij dierentuin en pretpark; boerderijen tussen de akkers.

**Fase 2 (deel), gepusht:** rustige, zelf meegroeiende muziek per tijdperk (fluit, luit, speeldoos, elektrische piano, glazen klanken) die 's nachts zachter wordt; aparte volumeregelaars voor muziek en geluiden; rijkere geluiden voor regen, beving, vuur en een duwtje, plus een belletje bij een nieuwe wens, water bij een overstroming en wind bij storm; een tijdlijn bovenin met de vijf tijdperken, een markering voor nu en stipjes voor grote momenten; het kasteel groeit in zeven stappen met steigers ertussen; minder boerderijen en silo's; de ruimtehaven op een eigen betonplatform aan zee.

**Ronde na fase 2, gepusht en online op coenvermeer.nl/nothing-island:** seizoenen (bloesem in de lente, warme zomer met picknicks en zonnebloemen, kale bomen en dwarrelende bladeren in de herfst, dekkende sneeuw op daken, kasteel en bomen in de winter); bakstenen schoorstenen; rechte piramidedaken; een echte vulkaan die 's nachts gloeit; een haven die per tijdperk groeit; roofvogels om de bergtop; akkers en omheinde weilanden apart; pakhuizen met trapgevel; middeleeuwse momenten per eeuw (klooster, jaarmarkt, drakenvlieger, toernooi, pelgrims, kathedraal, gilden, troubadours, drukpers, kermis, tulpenmanie); een titelscherm; vuurwerk bij een gouden of perfect eiland; keur met hongerjaren, strengere natuur en verdiende standbeelden en cadeaus; grotere standbeelden; een rustigere mobiele weergave met alleen de tijd; snellere weergave op telefoons.

## Wensenlijst ronde 7

**Gebouwd en online:** groep 1, 2, 3, 4, 7 en 8 (zonder minispelletjes). **Na de reset van 28 oktober:** groep 5 en 6; het unieke eilandding en de sterrenbeelden zijn gebouwd en getest.

### 1. Natuurrampen met echte gevolgen
- **Vulkaan: lavastroom.** Bij een uitbarsting van de vulkaan stroomt de lava echt de helling af, steekt onderaan de vulkaan branden aan en verwoest een paar huizen.
- **Heuvels: waterval.** Midden in de heuvels komt een waterval. Bij veel regen overstroomt die en loopt het water de heuvels af, met hetzelfde soort gevolgen als de lavastroom (overstroomde, beschadigde huizen onderaan de heuvels).
- **Bergen: lawine.** Een aardbeving bij de bergen kan een lawine van sneeuw en stenen veroorzaken die de berg af komt, met dezelfde gevolgen onderaan de bergen.
- **Herbouwen kost tijd:** verwoeste huizen staan eerst een tijd als ruïne of bouwplaats voordat ze terugkomen.
- **Verwoestingsmodus:** wie heel vaak op vuur, beving of regen klikt, kan het eiland echt verwoesten (branden, ingestorte wijken, overstromingen). De keur zakt dan flink.

### 2. Keur en speelstijl
- **Win-win:** helpen mag nooit alleen maar kosten, en niet helpen nooit alleen maar punten missen. Elke ingreep (helpen, regen, vuur, beving) levert ergens iets op en kost alleen in overmaat iets; het ene onderdeel werkt het andere niet tegen.
- **Bonus voor geduld:** net iets meer punten als je minstens 75% van de tijd op de langzaamste snelheid hebt gespeeld. Alleen tijd waarin je echt meekijkt telt, niet het doorspelen terwijl je weg bent.
- **Cadeaus plaatsen:** na het verdienen kies je "kies zelf de plek" of "laat de bewoners kiezen" (dan zet het eiland het automatisch op een goede plek).
- **Beloning voor echt niets doen:** raak je 10 minuten niets aan, dan gebeurt er iets zeldzaams: noorderlicht, een meteorenregen of een walvis die vlak bij de kust springt.

### 3. Land, kust en buren
- **Molens bij elke polder:** aan het eind van elke landwinning staan molens, zodat duidelijk is dat het land met molens is drooggemalen.
- **Buureilandjes koppelen:** soms worden de buureilandjes met een dijk of brug aan het hoofdeiland vastgemaakt.
- **Vliegveldje:** tegen het einde een kleine landingsbaan met een vliegveldje op een nieuw drooggemaakte polder, met af en toe een vliegtuigje.

### 4. Seizoenen, feesten en avond
- **Winter:** meer kerstsfeer: gekleurde lampjes, kerstbomen, een kerstman met een zak en een yeti in de bergen.
- **Zomer:** één dag carnaval met optocht en vuurwerk.
- **Herfst:** Halloween, met pompoenen en lichtjes.
- **Lente:** een bloemen- of oogstfeest.
- **Pretpark 's avonds verlicht:** het reuzenrad en de achtbaan met lampjes.
- **Dierentuin 's nachts dicht:** het hek gaat dicht en de dieren liggen te slapen.

### 5. Sfeer en eigenheid
- **Iets unieks per eiland:** elk eiland begint met één bijzonder ding dat alleen dat eiland heeft, meestal iets natuurlijks of iets uit de oudheid: een eeuwenoude reuzeneik, een steencirkel, een hunebed, een natuurlijke rotsboog, een warme bron of een scheepswrak. Het komt terug in het museum en het naschrift. **Gebouwd:** zes varianten, deterministisch per seed, met een eigen plek op de kaart, een museumstuk, een inspectiekaart en een regel in de aftiteling en het naschrift.
- **Sterrenbeelden naar jou genoemd:** na veel ingrepen ontstaan sterrenbeelden aan de nachtlucht, zoals "De Grote Hand" of "De Brandende Emmer". **Gebouwd:** vanaf 8 ingrepen het dominante beeld, vanaf 18 een tweede beeld vernoemd naar het unieke eilandding; sterren worden achter het eiland getekend, zodat ze niet door bomen of daken schijnen.

### 6. Meespelen en bewaren
- **Minispelletjes bij helpen:** een heel kort spelletje van hooguit 10 seconden, altijd over te slaan, als je een wens helpt (bijvoorbeeld regendruppels op de akker mikken).
- **Volg een bewoner:** klik op iemand en de camera loopt een dag mee, met naam en een gedachtewolkje.
- **Eiland opslaan en delen:** een eiland als bestand of link bewaren en aan iemand anders geven.
- **Fotomodus met filters:** polaroid, tilt-shift en een oude kaart in sepia, met de eilandnaam erop.

### 7. Eindscherm
- **Mooier en aansprekender:** het oorspronkelijke kleine, groene eiland naast het grote, volle eiland van het einde, netter vormgegeven en minder tekst.

### 8. Eerste indruk en leesbaarheid (feedback van een speler)
- **Beter leesbaar:** de interface is nu erg klein en licht. Vooral de tijdlijn, de snelheidsknoppen en de informatie rechtsboven kosten moeite. Iets grotere tekst en donkerdere letters, zonder de rustige uitstraling te verliezen.
- **Dichterbij beginnen:** de eerste blik toont veel lege grond, terwijl het interessante in een klein stukje gebeurt. Begin dicht op het eerste huis en de bewoners en zoom geleidelijk uit naarmate het eiland groeit.
- **Verstopte verhalen naar voren halen:** het familieverhaal en andere mooie details zitten nu in het Eilandboek. Laat af en toe zo'n moment op het eiland zelf opvallen, met een subtiel, aanklikbaar berichtje, zodat je eerder een band krijgt met de bewoners.
- **Kortere introductie:** in plaats van drie schermen één korte begroeting, en de uitleg daarna tijdens het ontdekken, op het moment dat je iets voor het eerst ziet of doet.

### Gedaan: soepeler zoomen op mobiel (laatste stap, tussenbeeld, nog open)
- Tijdens knijpen of slepen tijdelijk minder detail tekenen: geen dieren, wandelaars, wolken, vogels, bootjes en seizoensversiering, en minder golfjes. Anderhalve seconde na loslaten komt alles terug.
- Op telefoons met pixelverhouding 1,25 tekenen in plaats van 1,5.
- Als dat niet genoeg is: de vaste delen van het eiland (grond, gebouwen) in een tussenbeeld bewaren en alleen opnieuw tekenen als er iets verandert.
- **Flikkerende hoofdjes (ook op desktop):** de hoofdjes van bewoners flikkeren soms. Vermoedelijk wisselen bewoners en gebouwen met dezelfde diepte steeds van volgorde, of knipperen ze bij het in- en uitlopen van een deur. Uitzoeken en een vaste tekenvolgorde geven.

### Gedaan: kleine wensen
- **Cadeau zonder inzoomen:** bij het bouwen van een cadeau door de bewoners niet automatisch inzoomen, maar een duidelijke marker op de plek laten zien (bijvoorbeeld een vlaggetje of een strik boven de bouwplaats, tot het klaar is).
- **Kerk met kerkhof:** de kerk krijgt een kerkhof ernaast. In het begin een kleine kerk met een paar grafjes; later groeit het kerkhof mee en staat er aan het einde een grote kerk ergens achterin het eiland, met een flink kerkhof. Hoe meer je voor de bewoners doet (geholpen wensen), hoe groter en imposanter de kerk wordt.

### Gedaan: ronde 9 — dichter bij het eiland (31-10-2026)
- **Weidedieren:** koeien, schapen en paarden staan weer tussen de weide en de voorste omheining in plaats van erachter.
- **Bruggen:** de brug krijgt een doorlopend dek op de juiste hoogte, geen weg meer onder of naast het water, en wandelaars volgen de boog.
- **Sterrenwacht:** platte steen- en koperkleuren in dezelfde stijl als de rest van het eiland, met een bankje, struiken en een weerhaan.
- **Nachtlucht:** meer en fellere sterren, duidelijkere sterrenbeelden en een hint in de handleiding; de eerste verschijnt na acht ingrepen.
- **Vrij zicht:** de fotomodus heet nu **Vrij zicht** en opent ook met F; scrollen of slepen verbergt de bewoners op desktop niet meer. Op telefoons blijft de lichte weergave tijdens bewegen.
- **Verzameling:** eerste vuur, regen, duwtje, beving en redding krijgen een eigen herinnering, plus twee extra's voor het volledige handpalet en vijfentwintig ingrepen.
- **Afsluiting:** de toer bezoekt nu ook het oudste spoor en je meest gebruikte ingreep, met meer pronkstukken; de aftiteling noemt het overheersende gebaar.
- **Versie:** 1.2.0, 189 tests groen.

## Ronde 10 — De Meester-Upgrade (Game Feel, Juice, Diepte & Sfeer)

- [x] **10.1 Kustbranding en wolkenschaduwen.** Ritmisch ademende witte schuimranden en branding langs zandstranden, duinen en rotseinden met een zachte natte-zandglans; zachte wolkenschaduwen die qua vorm en snelheid exact passen bij de overdrijvende wolken en het eiland diepte geven.
- *(verder als 11.14)* **10.2 "Inspectie met liefde": Bewoners volgen & gedachten.** Klik op een wandelaar om mee te lopen: een subtiel kaartje toont hun naam, leeftijd, beroep en een eigenzinnige gedachte.
- *(verder als 11.15)* **10.3 Diorama micro-interacties.** Klikbare wereld: ritselende bomen met opvliegende vogels, luidbare kerkklok met dorpsreactie en deinende bootjes.
- *(verder als 11.21)* **10.4 Audio-verrijking & intieme soundscape.** Dynamische lagen per zoomniveau, zachte warme boventonen in de synthesizers en verstilde nachtdrones.
- *(verder als 11.6)* **10.5 Prestaties: Offscreen canvas caching.** Het statische landschap cachen naar een achtergrondbuffer voor vloeiende 60fps op mobiel.
- *(verder als 11.22)* **10.6 Fotomodus Deluxe & Ansichtkaart.** Tilt-shift miniatuureffect en polaroid-export in Vrij zicht.
- *(verder als 11.18)* **10.7 Emergente micro-situaties.** Seizoensverrassingen zoals schaatsers in de winter en zandkastelen in de zomer.
