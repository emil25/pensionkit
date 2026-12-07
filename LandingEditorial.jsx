import React, { useEffect, useState } from 'react';
import { ArrowUpRight, ChevronLeft, ChevronRight, Menu, X } from 'lucide-react';
import { activeBooking, addDays, createState, nights, shortDate, today } from './model.js';
import { dayAvailability } from './calendar.js';

const FAQ = [
  ['Egyetlen kiadó házhoz is használható?', 'Igen. A házat egyetlen szállásegységként veheted fel. Egy panziónál a szobák külön sorokban jelennek meg a naptárban.'],
  ['Kell hozzá online fizetés?', 'Nem. Telefonos foglalással és helyszíni fizetéssel is használható. A díjak és befizetések vezetése választható; banki kapcsolat, online fizetés és számlázás nincs bekötve.'],
  ['Automatikusan átveszi a Booking.com foglalásait?', 'Jelenleg kézzel olvashatsz be .ics naptárfájlt a kiválasztott szobához. Beolvasás előtt ellenőrizheted az ütközéseket. Automatikus szinkron és nyilvános naptárhivatkozás még nincs.'],
  ['Hol tárolódnak az adatok?', 'A helyi munkaterület adatai ebben a böngészőben maradnak. A Beállításokból teljes biztonsági másolatot tölthetsz le és állíthatsz vissza. Másik eszközön nem jelennek meg maguktól.'],
  ['Mit kell letöltenie a vendégnek?', 'A vendégútmutató egy weboldal, amelyhez nem kell fiók vagy alkalmazás. Az elkészült útmutatót le kell töltened és a saját tárhelyedre feltöltened. A nyilvános címéhez készíthető QR-kártya.'],
];

function SampleCalendar() {
  const [sample] = useState(() => createState(true));
  const [start, setStart] = useState(today);
  const [selected, setSelected] = useState(today);
  const days = Array.from({ length: 7 }, (_, index) => addDays(start, index));
  const info = dayAvailability(sample, selected);
  const move = amount => { const next = addDays(start, amount); setStart(next); setSelected(next); };
  const weekday = date => new Intl.DateTimeFormat('hu-HU', { weekday: 'short' }).format(new Date(`${date}T12:00:00Z`));
  return <section className="lh-calendar-section lh-width" id="tour" aria-labelledby="sample-calendar-heading">
    <div className="lh-section-caption"><span>01 / Foglalási naptár</span><span>Kipróbálható minta</span></div>
    <div className="lh-calendar-heading"><div><h2 id="sample-calendar-heading">Boróka Vendégház</h2><p>Hat szoba, egy hét. Válassz napot a szabad szobákhoz.</p></div><div className="lh-calendar-navigation"><button aria-label="Előző hét a mintanaptárban" onClick={() => move(-7)}><ChevronLeft size={18}/></button><span>{shortDate(start)} – {shortDate(days.at(-1))}</span><button aria-label="Következő hét a mintanaptárban" onClick={() => move(7)}><ChevronRight size={18}/></button><button className="lh-today" onClick={() => {setStart(today());setSelected(today());}}>Ma</button></div></div>
    <p className="lh-mobile-calendar-hint">A naptár oldalra húzható.</p>
    <div className="lh-calendar-scroll"><div className="lh-calendar" role="group" aria-label="A Boróka Vendégház mintanaptára">
      <div className="lh-calendar-row lh-calendar-dates"><span>Szoba / férőhely</span>{days.map(date => <button key={date} aria-pressed={selected === date} onClick={() => setSelected(date)} aria-label={`${date} kiválasztása a mintanaptárban`}><span>{weekday(date)}</span><strong>{Number(date.slice(-2))}</strong>{date === today() && <small>ma</small>}</button>)}</div>
      {sample.rooms.map(room => {
        const bookings = sample.bookings.filter(b => b.roomId === room.id && activeBooking(b) && b.from < addDays(start, 7) && b.to > start);
        return <div className="lh-calendar-row" key={room.id}><div className="lh-calendar-room"><strong>{room.name}</strong><span>{room.capacity} vendég</span></div>{days.map((date,index) => {
          const booked = bookings.some(b => b.from <= date && b.to > date);
          return booked ? <span className={`lh-calendar-cell ${date === selected ? 'selected' : ''}`} style={{gridColumn:index+2,gridRow:1}} key={date}/> : <button className={`lh-calendar-cell free ${date === selected ? 'selected' : ''}`} style={{gridColumn:index+2,gridRow:1}} aria-label={`${room.name}, ${date}: szabad. Nap kiválasztása.`} key={date} onClick={() => setSelected(date)}><span>+</span></button>;
        })}{bookings.map(b => <a className={`lh-calendar-booking ${b.status === 'checked-in' ? 'arrived' : ''}`} style={{gridColumn:`${Math.max(0,nights(start,b.from))+2} / ${Math.min(7,nights(start,b.to))+2}`,gridRow:1}} href="#demo?view=calendar" key={b.id} aria-label={`${b.name}, ${room.name}, ${shortDate(b.from)} – ${shortDate(b.to)}. A teljes demónaptár megnyitása.`}>{b.name}<span>{b.guests} fő</span></a>)}</div>;
      })}
    </div></div>
    <div className="lh-calendar-result"><div aria-live="polite"><strong>{shortDate(selected)} · {info.free.length} szabad szoba</strong><span>{info.free.length ? info.free.map(room => room.name).join(' · ') : 'Ezen az éjszakán minden szoba foglalt.'}</span></div><a href="#demo?view=calendar">Teljes naptár megnyitása <ArrowUpRight size={17}/></a></div>
    <p className="lh-small-note">Bemutató adatok. A naptár a rögzített foglalásokból számol; külső foglalási csatornától nem kap automatikus frissítést.</p>
  </section>;
}

export default function LandingEditorial({ configured }) {
  const [menu, setMenu] = useState(false);
  useEffect(() => {
    const raw = window.location.hash.slice(1);
    const id = raw === 'examples' || raw === 'how' ? 'tour' : raw;
    if (['tour','features','pricing','questions'].includes(id)) {
      const frame = requestAnimationFrame(() => document.getElementById(id)?.scrollIntoView({block:'start',behavior:'instant'}));
      return () => cancelAnimationFrame(frame);
    }
  }, []);
  useEffect(() => { if (!menu) return; const close = event => { if (event.key === 'Escape') setMenu(false); }; document.addEventListener('keydown',close); return () => document.removeEventListener('keydown',close); },[menu]);
  return <div className="lh"><a className="skip-link" href="#landing-main">Ugrás a tartalomra</a>
    <header className="lh-header"><div className="lh-width"><a className="lh-wordmark" href="#" aria-label="PensiuneKit főoldal">pensiunekit<span>.</span></a><button className="lh-menu-button" aria-label={menu ? 'Menü bezárása' : 'Menü megnyitása'} aria-expanded={menu} aria-controls="lh-navigation" onClick={() => setMenu(!menu)}>{menu ? <X size={23}/> : <Menu size={23}/>}</button><nav id="lh-navigation" className={menu ? 'open' : ''} aria-label="Weboldal navigáció">{[['tour','A naptár'],['features','Mire használható?'],['pricing','Árak'],['questions','Kérdések']].map(([id,label]) => <a key={id} href={`#${id}`} onClick={() => setMenu(false)}>{label}</a>)}<a className="lh-account" href={configured ? '#app' : '#local'}>{configured ? 'Belépés' : 'Saját munkaterület'}<ArrowUpRight size={15}/></a></nav></div></header>
    <main id="landing-main">
      <section className="lh-intro lh-width"><div className="lh-intro-main"><p className="lh-overline">Panziók · Vendégházak · Kiadó házak</p><h1>Foglalási naptár<br/>kis szálláshelyeknek.</h1><p className="lh-lead">A telefonon, üzenetben és e-mailben kapott foglalások egy helyen. Látod, ki érkezik, melyik szoba szabad, és hol van még teendő.</p><div className="lh-intro-actions"><a className="lh-button" href="#demo">Megnyitom a demót <ArrowUpRight size={19}/></a><a href="#local">Saját szállással kezdem <ArrowUpRight size={16}/></a></div></div><aside className="lh-intro-aside"><span>A házigazda munkájához</span><p>Egy házhoz vagy néhány szobához. Olyan helyekre, ahol többnyire ugyanaz az ember fogadja a vendéget és intézi a foglalást.</p><a href="#features">Mi van benne? <ArrowUpRight size={15}/></a></aside></section>
      <SampleCalendar/>
      <section className="lh-features lh-width" id="features"><div className="lh-section-caption"><span>02 / Napi használat</span></div><div className="lh-features-layout"><div className="lh-features-intro"><h2>A foglalástól<br/>a távozásig.</h2><p>A naptár mellé azok az eszközök kerültek, amelyeket egy kis szálláshelyen naponta előveszel.</p><p className="lh-feature-footnote">A díjak és befizetések vezetése választható. A foglaláshoz elég a vendég neve, az időpont és a szoba.</p></div><div className="lh-feature-rows">{[
        ['guests','Foglalások','Új foglalás rögzítése, módosítása és keresése. A teljes időszakra ellenőrizheted, melyik szobában vagy házban férnek el a vendégek.'],
        ['rooms','Takarítás','Mai érkezések és távozások, vendégváltások, szobánkénti állapot. A takarítási munkalap ki is nyomtatható.'],
        ['messages','Vendégüzenetek','Visszaigazolás és érkezési tudnivalók négy nyelven, szerkeszthető sablonokból. WhatsAppon vagy e-mailben te küldöd el őket.'],
        ['guide','Vendégútmutató','WiFi, reggeli, parkolás és házirend egy letölthető oldalon. A közzétett útmutató címéből nyomtatható QR-kártya készülhet.'],
      ].map(([view,title,text],index) => <article key={view}><span>0{index+1}</span><div><h3><a href={`#demo?view=${view}`}>{title}<ArrowUpRight size={20}/></a></h3><p>{text}</p></div></article>)}</div></div></section>
      <section className="lh-pricing" id="pricing"><div className="lh-width"><div className="lh-section-caption"><span>03 / Árak és elérhetőség</span></div><div className="lh-pricing-layout"><div><h2>A jelenlegi változat<br/>ingyen használható.</h2><p>Egy saját szálláshely helyi munkaterülete, a fenti funkciókkal. Nincs szükség bankkártyára.</p><div className="lh-free-price"><strong>0 €</strong><span>/ hó</span></div><a className="lh-button" href="#local">Saját munkaterület indítása <ArrowUpRight size={18}/></a></div><div className="lh-storage-note"><h3>Amit indulás előtt érdemes tudni</h3><p>Az adatok ebben a böngészőben maradnak. A Beállításokból letöltött biztonsági másolattal másik eszközre is átviheted őket.</p><p>A demó mintafoglalásokkal nyílik meg. A saját munkaterületed üresen indul.</p><details className="lh-planned"><summary>Tervezett csomagok és árak <span>+</span></summary><p>Ezek a csomagok még nem vásárolhatók meg. Az áruk és a tartalmuk az indulásig változhat.</p><div className="lh-plan-scroll"><table><caption>Tervezett előfizetések</caption><thead><tr><th>Csomag</th><th>Havonta</th><th>Éves fizetéssel</th></tr></thead><tbody><tr><th>Starter</th><td>12 € / hó</td><td>9 € / hó<small>108 € / év</small></td></tr><tr><th>Pro</th><td>29 € / hó</td><td>24 € / hó<small>288 € / év</small></td></tr></tbody></table></div><p>A tervek között felhőmentés, közzétett vendégútmutató és több szálláshely közös kezelése szerepel. Ezeket a jelenlegi helyi változat nem biztosítja.</p></details></div></div></div></section>
      <section className="lh-questions lh-width" id="questions"><div className="lh-section-caption"><span>04 / Kérdések</span></div><div className="lh-questions-layout"><h2>Mielőtt elkezded.</h2><div>{FAQ.map(([question,answer]) => <details key={question}><summary>{question}<span>+</span></summary><p>{answer}</p></details>)}<a className="lh-help-link" href="#demo?view=help">Használati útmutatók a demóban <ArrowUpRight size={16}/></a></div></div></section>
      <section className="lh-last lh-width"><div><h2>Nézd meg a működő változatot.</h2><p>Fiók nélkül megnyitható, bemutató adatokkal.</p></div><a className="lh-button" href="#demo">Demó megnyitása <ArrowUpRight size={18}/></a></section>
    </main>
    <footer className="lh-footer lh-width"><a className="lh-wordmark" href="#">pensiunekit<span>.</span></a><span>Kis szálláshelyek mindennapjaihoz.</span><span>© {new Date().getFullYear()} PensiuneKit</span></footer>
  </div>;
}
