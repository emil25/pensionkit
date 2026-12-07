# PensiuneKit — kis szállás, nagy odafigyelés

Kis panziók, családi vendégházak és kiadó házak napi munkájára készült felület. A főoldal és a munkaterület 2026. december 5-én teljes arculat- és elrendezésváltást kapott, a működő foglaláskezelés megtartásával.

## Kipróbálás

1. `npm ci`
2. `npm run dev`
3. Nyisd meg a terminálban megjelenő helyi címet.

Útvonalak:

- `/`: bemutatkozó főoldal.
- `/#demo`: mintaszállás, külön mentéssel. A Beállításokban újraindítható.
- `/#app`: saját szállás. Beállított Supabase esetén belépés, különben helyi munkaterület.
- `/#local`: saját helyi munkaterület bejelentkezés nélkül.

## Ami működik

- Háromlépéses első szállásbeállítás: alapadatok és pénznem, külön szobák vagy teljes kiadó ház, vendégtudnivalók. A befejezéskor egyben ment; a már felvett szobákat és foglalásokat nem írhatja felül.
- Indulási lista a saját áttekintésen, valós mentett adatokból számolt előrehaladással és az első foglaláshoz vezető gombbal.
- Saját szállásbeállítások, szobák és teljes kiadó házak felvétele.
- Foglalás rögzítése, szerkesztése, lemondása és keresése.
- Egyszerű foglalásfelvétel: vendégnév, érkezés, távozás és szoba vagy kiadó ház. A további adatok külön nyithatók meg; az ár a szobabeállításból érkezik, új foglalásnál a befizetés alapból 0. A meglévő részletek szerkesztéskor megmaradnak akkor is, ha a kiegészítő mezőket nem nyitod meg.
- Időpontütközés, férőhely, érvényes dátum és befizetés ellenőrzése.
- Kéthetes szobánkénti naptár. A távozás napja újra foglalható.
- Havi naptár szobaszűrővel és naponta megnyitható vendéglistával: érkezők, távozók, bent lakók és a szabad szobákból indítható foglalás. Mobilon vízszintes görgetés nélkül használható; a korábbi kéthetes szobánkénti nézet is elérhető.
- Napi érkezések, várható távozások, foglalt szobák és takarítási állapot.
- Érkeztetés tiszta szobába, távozáskor takarításra jelölés.
- Saját teendőlista.
- Díjak és befizetések: érkezési hónaponként teljes szállásdíj, kézzel rögzített befizetés és hátralék; rendezett és nyitott tételek szűrése, keresés, foglalás megnyitása, szűrt CSV-letöltés. A lemondások kimaradnak, a lezárt tartózkodások megmaradnak. A rendszer nem ellenőrzi a banki jóváírásokat.
- Magyar, román, angol és német szerkeszthető vendégüzenetek. A szövegsegéd sablonokat használ.
- Szerkeszthető magyar marketingvázlat saját időponthoz és ajánlathoz.
- Vendégútmutató szerkesztése, mobilos előnézet és önálló HTML-letöltés.
- Nyilvános útmutatócímhez valódi QR-kód, nyomtatható SVG-letöltéssel.
- Saját bemutatkozó szállásweboldal előnézete és HTML-letöltése.
- Foglalási CSV-export, teljes JSON-biztonsági másolat és ellenőrzött visszaállítás.
- Automatikus helyi mentés, külön kulccsal a demóhoz, a saját helyi munkaterülethez és az egyes belépett fiókokhoz.

## Felhőbe mentés

A meglévő Supabase-fiókhoz használható. Állítsd be a Vercel környezeti változóit a `.env.example` alapján, vagy tartsd meg a meglévő `config.js` nyilvános Supabase-beállításait. A `service_role` kulcsot soha ne add meg a böngészőben futó alkalmazásnak.

A `supabase-adatbazis.sql` (és az azonos `supabase-frissites.sql`) külön védett `workspaces` táblát hoz létre a foglalásoknak és vendégadatoknak. A régi `properties` tábla nyilvános olvasási szabályát megszünteti, és a korábbi vendégútmutatók kizárólag szűrt, publikus tudnivalóit külön `public_guides` táblába másolja. A régi `#g/slug` QR-linkek tovább működhetnek. A teljes munkaterület soha nem kerül a régi nyilvános táblába. A migrációt a Supabase SQL-szerkesztőben egyszer le kell futtatni; amíg hiányzik a védett tábla, a felhőmentés le van tiltva, a helyi mentés használható. A SQL ismételten futtatható. A jelszó-visszaállító és megerősítő levél visszairányításához engedélyezd a saját webcímedet a Supabase-ben.

A felhőmentés kézzel indul a felső sávban. Ez a változat egy szállás egyetlen tulajdonosának munkaterületére készült; nem biztosít egyidejű többfelhasználós szerkesztést vagy változásösszefésülést. A sikeres felhőmentés előtt az adatokat helyben tartja meg. A felhőbe történő mentés a teljes aktuális munkaterületet menti el.

## Közzététel a meglévő Vercel-projektben

1. A projekt gyökerében lévő forrásfájlokat töltsd fel a meglévő GitHub-tárhelyre. A `node_modules`, `original-source`, `artifacts`, `.env` és ZIP-fájlok nem részei a feltöltendő forrásnak.
2. Vercel: Vite projekt, build parancs `npm run build`, kimeneti mappa `dist`.
3. A meglévő Supabase-beállításokat őrizd meg. A közzététel nem hoz létre adatbázist és nem állít be külső szolgáltatásokat magától.

A letölthető vendégútmutatót külön nyilvános címre kell feltölteni a QR-kódos megosztáshoz. A letölthető szállásweboldal érdeklődésgombja e-mailt nyit, nem foglal automatikusan.

## Még nincs bekötve

Automatikus Booking.com/Airbnb szinkron, valódi AI-végpont, automatikus üzenetküldés, online fizetés, számlázás és nyilvános útmutató automatikus publikálása. Ezeket a felület nem jelzi kész szolgáltatásként. A Supabase-belépés és felhőmentés élő ellenőrzése a szolgáltatás beállítása után végezhető el.

## Ellenőrzés

`npm run build` és `npm test` (50 teszt).

Az Amplifier/Jev fejlesztési előkészítésről és a külön Jev ellenőrzőről a [FEJLESZTESI-MUNKAFOLYAMAT.md](FEJLESZTESI-MUNKAFOLYAMAT.md) ír. Ez nem része a weboldali AI-funkcióknak; élő API-kapcsolatot kulcs nélkül nem aktivál.

A böngészős ellenőrzés lefedte a foglalás létrehozását, az ütközésjelzést, az újratöltés utáni mentést, a takarítás–érkeztetés–távozás folyamatát, a QR-kód elkészítését, az üzenetsablonokat és a mobilos navigációt.

Az eredeti helyi forrás másolata a fejlesztési munkamappa `original-source` almappájában maradt meg.

A főoldal Árak szakasza (#pricing) az eredeti díjakat mutatja: Ingyenes 0 €, Starter 12 €/hó (évesen 108 €), Pro 29 €/hó (évesen 288 €). A Starter és Pro egyértelműen tervezett csomagok; a felsorolt bővítések nem aktív fizetős szolgáltatások. Fizetés és előfizetés nem történik. A jelenlegi helyi munkaterület összes funkciója ingyen elérhető. A főoldal saját, .lh névtérbe zárt landing-editorial.css stíluslapot használ.

A főoldal címe: „A szállásod. Egy kézben.” A kapcsolható, közös bemutatóblokk a napi áttekintést, szobaállapotokat, teendőket, szerkeszthető üzenetsablonokat és vendégútmutatót mutatja. A mintaműveletek csak a komponens memóriájában változtatnak, mentett adatot vagy üzenetküldést nem érintenek. A naptár a teljes demóból továbbra is elérhető.


## A 2026. október 8-i ZIP-ből átvett fejlesztések

A dizájn, telefonszám/WhatsApp, ellenőrzött .ics fájlcsere, saját útmutatófordítások és A5 QR-kártya részletei: [ZIP-OSSZEHASONLITAS.md](ZIP-OSSZEHASONLITAS.md). A naptárfájlok beolvasása kézi, nem automatikus csatornaszinkron.

## A 2026. december 5-i fejlesztések

- Teljes időszakra és egy egységben elhelyezendő vendégszámra kereshető szabad szobák / házak. A távozási nap újra foglalható. Ha nincs megfelelő egység, legfeljebb három, ±3 napon belüli alternatíva jelenik meg ugyanannyi éjszakára. A választás átviszi az időpontot és a vendégszámot az új foglalásba; menteni továbbra is kézzel kell.
- Takarítási szűrők: minden szoba, takarításra várók, mai vendégváltások. Fontossági sorrend és nyomtatható HTML-munkalap vendégnevek, elérhetőségek, megjegyzések és pénzügyi adatok nélkül. A letöltött lap pillanatfelvétel, nem megosztott élő munkaterület.
- Mobilos alsó gyorsmenü a napi áttekintéshez, naptárhoz, új foglaláshoz, szobákhoz és segítséghez. Az alsó sáv a tartalmat és az értesítéseket sem takarja el.
- Kereshető használati segítség nyolc útmutatóval és közvetlen felületnyitó gombokkal; ékezet nélkül is kereshető.
- Főoldali, négy témát bemutató, kapcsolható termékbemutató. Minden panel jelölt, saját készítésű szemléltető minta, és a működő demó megfelelő nézetére vezet.

A fejlesztési referencia a [Stayzo nyilvános főoldala](https://stayzo.ro/), [gyakori kérdései](https://stayzo.ro/intrebari-frecvente), [PWA-útmutatója](https://stayzo.ro/tutorial/pwa), [árleírása](https://stayzo.ro/termeni-si-conditii#servicii-preturi) és a főoldalon közzétett alkalmazásképei voltak. A belépés mögötti funkciókat nem teszteltük; a súgó állításai nem jelentik az integrációk független ellenőrzését. Képet, arculati elemet vagy alkalmazáskódot nem emeltünk át a referenciából.

Későbbi, külön háttérszolgáltatást igénylő irányok: közvetlen foglalási kérés a tulajdonos visszaigazolásával, automatikusan frissülő naptárhivatkozások, takarítói jogosultság és több eszköz közötti megbízható együttműködés. A jelen kiadás ezeket nem jelzi működő szolgáltatásként. A mentési kulcsok és a 2-es mentési formátum változatlanok.

## Teljes arculat- és elrendezésváltás

A PensiuneKit név a tulajdonos kérésére megmaradt. Az aktív főoldal most a `LandingEditorial.jsx`, a kezelőfelület kerete a `WorkspaceShell.jsx`, a napi áttekintés a `Dashboard.jsx`, a szobakártyák a `RoomGrid.jsx`. A `design-system.css` közös színeket, betűket, térközöket és mobilos töréspontokat ad a teljes felületnek. A régi főoldali fájlok történeti forrásként megmaradtak, az alkalmazás nem tölti be őket.

- Új, fehér–sötétkék–kék arculat, saját jel és böngészőikon, egységes sans-serif tipográfia.
- Új főoldali szerkezet: működő mintanézet, helyzetek szerint kapcsolható bemutató, közvetlen demóhivatkozások, külön ingyenes munkaterület és tervezett csomagok, gyakori kérdések.
- Új sötét navigációs sáv három csoporttal. A napi munkához tartozó szobakeresés közvetlenül elérhető; a választható díjkezelés az Eszközök közé került.
- Új napi áttekintés valós mentett adatokból: érkező/távozó lista, 7 éjszaka foglaltsága, következő vendégek, szerkeszthető teendők, szobaállapotok. A grafikon a rögzített adatokból számol, nem külső foglalási csatornából.
- Átrendezett naptári eszköztár, foglalási állapotszűrők, új szobakártyák, megújult űrlapok, útmutató, QR-kártya és letölthető szállásweboldal.
- A munkaterület nézetei a webcímben is megjelennek (`#demo?view=calendar`, `#local?view=rooms` stb.). A böngésző Vissza gombja és az újratöltés is vissza tud térni a kiválasztott felülethez.
- A munkaterület, a belépési felület és a nyilvános útmutató külön, igény szerint töltődő JavaScript-csomag. A stíluslapok egy rögzített sorrendben töltődnek, így a késleltetett megnyitás sem állítja vissza a régi megjelenést.

A mentési kulcsok, fiókazonosítók, adatbázistáblák és a 2-es mentési formátum nem változtak. Az arculatváltás nem írja át a vendégadatokat. A foglalási, ütközés- és befizetésellenőrzés változatlanul működik; a pénzügyi részletek továbbra is opcionálisak.


## A 2026. december 7-i főoldal

A házigazda napi munkája köré szervezett főoldal: meleg bézs háttér, mélyzöld munkafelület és téglaszínű hangsúly. Egyetlen összefüggő, kattintható bemutatóban látszanak a mai érkezők, szobák, takarítás, teendők, vendégüzenetek és a ház tudnivalói. A szobaállapot és a teendők kapcsolása frissíti a számlálókat; az üzenet alkalma és nyelve választható, a szöveg átírható. Az útmutató WiFi-, reggeli- és házirendrésze kapcsolható. A minta visszaállítható és nem módosít helyi mentést. Az egyes nézetek közvetlenül a teljes demóhoz vezetnek.

A PensiuneKit önálló kis szálláshely-kezelőként jelenik meg. A telefonos foglalás, a választható pénzügyi adminisztráció és a kézi naptárimport korlátai egyértelműek. Az ingyenes helyi változat és a tervezett előfizetések külön szerepelnek. A tényleges munkaterület és a mentési kulcsok változatlanok.
