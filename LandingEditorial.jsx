import React, { useEffect, useState } from 'react';
import { ArrowDownLeft, ArrowRight, ArrowUpRight, BedDouble, BookOpen, Check, CheckCheck, ClipboardList, Coffee, House, LayoutDashboard, Menu, MessageSquare, RotateCcw, Sparkles, Wifi, X } from 'lucide-react';
import { activeBooking, createState, LANGUAGES, messageFor, shortDate, today } from './model.js';

const VIEWS = [
  ['day', LayoutDashboard, 'Mai nap', 'dashboard', 'Napi áttekintés'],
  ['rooms', BedDouble, 'Szobák', 'rooms', 'Szobák és takarítás'],
  ['messages', MessageSquare, 'Üzenetek', 'messages', 'Vendégüzenetek'],
  ['guide', BookOpen, 'Útmutató', 'guide', 'Vendégútmutató'],
];
const FAQ = [
  ['Ez egy önálló program vagy egy Booking.com-bővítmény?', 'Önálló munkafelület a saját szálláshelyed napi feladataihoz. A telefonon, üzenetben vagy más felületen kapott foglalásokat te rögzíted benne. Booking.com- vagy Airbnb-fiók nélkül is használható. Automatikus csatornaszinkron jelenleg nincs; .ics naptárfájlt kézzel olvashatsz be.'],
  ['Egyetlen kiadó házhoz is jó?', 'Igen. A házat egyetlen szállásegységként veheted fel. Vendégháznál vagy panziónál a szobákat külön kezelheted. Az induláskor a saját szállásodhoz állítod be a munkaterületet.'],
  ['Kötelező árakat és befizetéseket vezetnem?', 'Nem. A foglaláshoz elég a vendég neve, az időpont és a szoba vagy ház. A díjak és befizetések vezetése választható. Telefonos foglalás és helyszíni fizetés mellett is használható; online fizetés és számlázás nincs bekötve.'],
  ['Hol maradnak az adataim?', 'A jelenlegi helyi változat ebben a böngészőben ment. A Beállításokból teljes biztonsági másolatot tölthetsz le és állíthatsz vissza. Másik eszközön nem jelennek meg maguktól az adatok.'],
  ['Hogyan kapja meg a vendég az útmutatót?', 'Az elkészített útmutatót letöltheted, majd a saját tárhelyedre feltöltheted. A nyilvános címéhez nyomtatható QR-kártyát készíthetsz. A vendégnek nem kell fiók vagy alkalmazás a megnyitásához.'],
];
function ArrivalList({ sample }) {
  const arrivals = sample.bookings.filter(b => b.from === today() && activeBooking(b));
  return <section className="lh-mini-panel lh-arrivals" aria-label="Mai érkezők a bemutatóban">
    <div className="lh-mini-heading"><h3>Ma érkeznek</h3><span>{arrivals.length} foglalás</span></div>
    {arrivals.map(b => <a className="lh-guest-row" href="#demo?view=guests" key={b.id}>
      <span className="lh-guest-initials">{b.name.split(' ').map(w => w[0]).slice(0, 2).join('')}</span>
      <span><strong>{b.name}</strong><small>{sample.rooms.find(r => r.id === b.roomId)?.name} · {b.guests} vendég</small></span>
      <span className="lh-guest-time">{b.note.match(/\d{2}:\d{2}/)?.[0] || sample.property.checkin}<ArrowUpRight size={12}/></span>
    </a>)}
  </section>;
}
function RoomList({ sample, setSample, compact = false }) {
  const rooms = compact ? sample.rooms.filter(r => !r.clean).concat(sample.rooms.filter(r => r.clean)).slice(0, 3) : sample.rooms;
  return <section className={`lh-mini-panel lh-room-list ${compact ? '' : 'lh-room-list-full'}`} aria-label="Szobaállapotok a bemutatóban">
    <div className="lh-mini-heading"><h3>Szobák és takarítás</h3><BedDouble size={16}/></div>
    {!compact && <p className="lh-panel-intro">Elkészült egy szoba? Jelöld késznek. A fenti számláló is frissül.</p>}
    {rooms.map(room => <div className="lh-room-row" key={room.id}>
      <span className="lh-room-number">{room.number}</span><strong>{room.name}</strong>
      <button className={room.clean ? 'ready' : 'dirty'} aria-label={`${room.name}: ${room.clean ? 'takarításra jelölés a mintában' : 'takarítás készre jelölése a mintában'}`} aria-pressed={room.clean} onClick={() => setSample(s => ({ ...s, rooms: s.rooms.map(r => r.id === room.id ? { ...r, clean: !r.clean } : r) }))}>{room.clean ? <Check size={12}/> : <Sparkles size={12}/>} {room.clean ? 'Kész' : 'Takarítás'}</button>
    </div>)}
    {compact && <span className="lh-mini-hint">Kattints egy szoba állapotára.</span>}
  </section>;
}
function TaskList({ sample, setSample }) {
  return <section className="lh-mini-panel lh-task-list"><div className="lh-mini-heading"><h3>Amire még figyelj</h3><ClipboardList size={16}/></div>
    {sample.tasks.map(task => <label key={task.id} className={task.done ? 'done' : ''}><input type="checkbox" checked={task.done} onChange={() => setSample(s => ({ ...s, tasks: s.tasks.map(t => t.id === task.id ? { ...t, done: !t.done } : t) }))}/><span>{task.text}</span></label>)}
  </section>;
}
function MessagePreview({ sample }) {
  const [language, setLanguage] = useState('hu');
  const [type, setType] = useState('arrival');
  const [draft, setDraft] = useState(null);
  const booking = sample.bookings[0];
  const generated = messageFor(type, language, sample.property, booking, sample.rooms.find(r => r.id === booking.roomId));
  return <section className="lh-message-preview" aria-label="Szerkeszthető mintaüzenet">
    <div className="lh-mini-heading"><h3>Üzenet Nagy Eszternek</h3><MessageSquare size={18}/></div>
    <p className="lh-panel-intro">Válassz nyelvet és alkalmat, majd írd át a szöveget.</p>
    <div className="lh-message-fields"><label>Alkalom<select value={type} onChange={event => { setType(event.target.value); setDraft(null); }}><option value="arrival">Érkezés előtt</option><option value="confirm">Foglalás visszaigazolása</option><option value="thanks">Távozás után</option></select></label><label>Nyelv<select value={language} onChange={event => { setLanguage(event.target.value); setDraft(null); }}>{Object.entries(LANGUAGES).map(([code, name]) => <option value={code} key={code}>{name}</option>)}</select></label></div>
    <textarea aria-label="Mintaüzenet szövege" value={draft ?? generated} onChange={event => setDraft(event.target.value)} rows={7}/>
    <p className="lh-mini-hint">Szerkeszthető sablon, amelyet a teljes felületen te küldesz el. Itt nem történik üzenetküldés.</p>
  </section>;
}
function GuidePreview({ sample }) {
  const [topic, setTopic] = useState('wifi');
  const topics = [
    ['wifi', Wifi, 'WiFi', sample.property.wifiName, `Jelszó: ${sample.property.wifiPass}`],
    ['breakfast', Coffee, 'Reggeli', 'Jó reggelt!', sample.property.breakfast],
    ['house', House, 'A házról', 'Hasznos tudnivalók', `${sample.property.parking}\n\n${sample.property.rules}`],
  ];
  const current = topics.find(t => t[0] === topic);
  return <section className="lh-guide-preview" aria-label="Vendégútmutató mintája"><span className="lh-guide-label">A VENDÉG ÍGY LÁTHATJA</span><h3>Isten hozott a Borókában.</h3><p>Minden fontos tudnivaló a házról, egy helyen.</p><div className="lh-guide-topics" role="group" aria-label="Útmutató témái">{topics.map(([id, Icon, title]) => <button key={id} aria-pressed={topic === id} onClick={() => setTopic(id)}><Icon size={18}/>{title}</button>)}</div><div className="lh-guide-information" aria-live="polite"><strong>{current[3]}</strong><p>{current[4]}</p></div><p className="lh-mini-hint">Saját útmutató készíthető és letölthető. A közzétett oldal címéhez QR-kártyát is nyomtathatsz.</p></section>;
}
function HostDesk() {
  const [sample, setSample] = useState(() => createState(true));
  const [view, setView] = useState('day');
  const current = VIEWS.find(v => v[0] === view);
  const arrivals = sample.bookings.filter(b => b.from === today() && activeBooking(b));
  const dirty = sample.rooms.filter(r => !r.clean).length;
  const tasks = sample.tasks.filter(t => !t.done).length;
  return <div className="lh-desk-wrap" id="tour">
    <div className="lh-desk" aria-label="A PensiuneKit kattintható bemutatója">
      <div className="lh-desk-top"><span className="lh-desk-property"><House size={18}/><span>Boróka Vendégház<small>Hat szoba · saját munkaterület</small></span></span><span className="lh-sample-badge">Kattintható minta</span></div>
      <div className="lh-desk-tabs" role="group" aria-label="A bemutató funkciói">{VIEWS.map(([id, Icon, title]) => <button key={id} aria-pressed={view === id} onClick={() => setView(id)}><Icon size={16}/>{title}</button>)}</div>
      <div className="lh-desk-body"><div className="lh-desk-caption"><span>{current[4]}</span><span>{shortDate(today())}</span></div>
        <div className="lh-desk-metrics" aria-live="polite"><button onClick={() => setView('day')}><ArrowDownLeft size={17}/><strong>{arrivals.length}</strong><span>mai érkező</span></button><button onClick={() => setView('rooms')}><Sparkles size={17}/><strong>{dirty}</strong><span>takarításra vár</span></button><button onClick={() => setView('day')}><ClipboardList size={17}/><strong>{tasks}</strong><span>nyitott teendő</span></button></div>
        <div className="lh-desk-content" key={view}>
          {view === 'day' && <><div className="lh-desk-columns"><ArrivalList sample={sample}/><RoomList sample={sample} setSample={setSample} compact/></div><div className="lh-desk-columns lh-desk-bottom"><TaskList sample={sample} setSample={setSample}/><div className="lh-desk-shortcuts"><button onClick={() => setView('messages')}><span><MessageSquare size={17}/><strong>Vendégüzenetek</strong></span><span>Érkezés előtt · 4 nyelven<ArrowRight size={14}/></span></button><button onClick={() => setView('guide')}><span><BookOpen size={17}/><strong>A ház tudnivalói</strong></span><span>WiFi · reggeli · házirend<ArrowRight size={14}/></span></button></div></div></>}
          {view === 'rooms' && <RoomList sample={sample} setSample={setSample}/>}
          {view === 'messages' && <MessagePreview sample={sample}/>}
          {view === 'guide' && <GuidePreview sample={sample}/>}
        </div>
      </div>
      <div className="lh-desk-footer"><button aria-label="Bemutató állapotának visszaállítása" onClick={() => { setSample(createState(true)); setView('day'); }}><RotateCcw size={12}/> Minta visszaállítása</button><a href={`#demo?view=${current[3]}`}>Kipróbálom a teljes felületen <ArrowUpRight size={14}/></a></div>
    </div>
    <p className="lh-desk-note">Bemutató adatok. A változtatások csak ebben a mintában jelennek meg.</p>
  </div>;
}
export default function LandingEditorial({ configured }) {
  const [menu, setMenu] = useState(false);
  useEffect(() => {
    const raw = window.location.hash.slice(1);
    const id = raw === 'examples' || raw === 'how' ? 'tour' : raw;
    if (['tour', 'features', 'pricing', 'questions'].includes(id)) {
      const frame = requestAnimationFrame(() => document.getElementById(id)?.scrollIntoView({ block: 'start', behavior: 'instant' }));
      return () => cancelAnimationFrame(frame);
    }
  }, []);
  useEffect(() => {
    if (!menu) return;
    const close = event => { if (event.key === 'Escape') setMenu(false); };
    document.addEventListener('keydown', close);
    return () => document.removeEventListener('keydown', close);
  }, [menu]);
  return <div className="lh"><a className="skip-link" href="#landing-main">Ugrás a tartalomra</a>
    <header className="lh-header"><div className="lh-width"><a className="lh-wordmark" href="#" aria-label="PensiuneKit főoldal"><House size={22} strokeWidth={2.2}/>pensiune<span>kit</span><i>.</i></a><button className="lh-menu-button" aria-label={menu ? 'Menü bezárása' : 'Menü megnyitása'} aria-expanded={menu} aria-controls="lh-navigation" onClick={() => setMenu(!menu)}>{menu ? <X size={23}/> : <Menu size={23}/>}</button><nav id="lh-navigation" className={menu ? 'open' : ''} aria-label="Weboldal navigáció">{[['tour', 'Nézz bele'], ['features', 'Miben segít?'], ['pricing', 'Árak'], ['questions', 'Kérdések']].map(([id, label]) => <a key={id} href={`#${id}`} onClick={() => setMenu(false)}>{label}</a>)}<a className="lh-account" href={configured ? '#app' : '#local'}>{configured ? 'Belépés' : 'Saját munkaterület'}<ArrowUpRight size={15}/></a></nav></div></header>
    <main id="landing-main">
      <section className="lh-hero"><div className="lh-width lh-hero-layout"><div className="lh-intro"><p className="lh-overline"><span/>Kis panziók és vendégházak gazdáinak</p><h1>A szállásod.<br/><em>Egy kézben.</em></h1><p className="lh-lead">Ki érkezik? Kész a szoba? Elmentek a tudnivalók? A vendégek körüli teendőknek most már közös helye van.</p><p className="lh-hero-description">Foglalások, takarítás, vendégüzenetek és a ház tudnivalói egy egyszerű, önálló munkafelületen.</p><div className="lh-intro-actions"><a className="lh-button" href="#demo">Belenézek a demóba <ArrowUpRight size={18}/></a><a className="lh-secondary-link" href="#local">Saját szállással kezdem <ArrowRight size={16}/></a></div><div className="lh-hero-assurance"><Check size={14}/><span>Telefonos foglaláshoz is. Fiók nélkül kipróbálhatod.</span></div></div><HostDesk/></div>
      <div className="lh-width lh-hero-base"><span><House size={17}/>Egy kiadó házhoz is</span><span><BedDouble size={18}/>Néhány szobás panzióhoz</span><span><MessageSquare size={17}/>Magyar, román, angol, német üzenetek</span><a href="#demo?view=calendar">Foglalási naptár is van benne <ArrowUpRight size={14}/></a></div></section>
      <section className="lh-scenarios lh-width" id="features"><div className="lh-section-intro"><span className="lh-kicker">A TE NAPODHOZ IGAZÍTVA</span><h2>Egy kis szálláshelyen<br/>sok minden a te dolgod.</h2><p>A PensiuneKit összefogja a vendégek körüli munkát. Egyetlen háznál ugyanúgy használhatod, mint egy családi panziónál.</p></div><div className="lh-scenario-rows">{[
        [MessageSquare, 'Csörög a telefon.', 'Megnézed, hol van hely, és felveszed a foglalást.', 'Vendégnév, időpont, szoba vagy ház. A rendszer jelzi, ha az időpont már foglalt. A díjakat és befizetéseket akkor vezeted, ha szükséged van rájuk.', 'guests', 'Foglalások'],
        [Sparkles, 'Hamarosan érkeznek.', 'Látod, mit kell még előkészíteni.', 'Mai érkezők, távozók, takarítás és saját teendők. Az érkezési tudnivalókat szerkeszthető üzenetsablonból küldheted el, a vendég nyelvén.', 'rooms', 'Szobák és takarítás'],
        [BookOpen, '„Mi a WiFi-jelszó?”', 'A ház tudnivalóit egyszer állítod össze.', 'WiFi, reggeli, parkolás, házirend a vendégútmutatóban. Letöltheted, saját tárhelyre teheted, majd a címéhez QR-kártyát készíthetsz.', 'guide', 'Vendégútmutató'],
      ].map(([Icon, occasion, title, text, view, label], index) => <article key={view}><div className="lh-scenario-occasion"><span>0{index + 1}</span><Icon size={22}/><h3>{occasion}</h3></div><div className="lh-scenario-description"><h4>{title}</h4><p>{text}</p></div><a href={`#demo?view=${view}`}>{label}<ArrowUpRight size={18}/></a></article>)}</div></section>
      <section className="lh-owner-band"><div className="lh-width"><div><span className="lh-kicker">A SAJÁT SZÁLLÁSODHOZ</span><h2>Te fogadod a vendéget.<br/>A részleteknek legyen helyük.</h2></div><div><p>Ha te intézed a foglalást, készíted elő a szobát és válaszolsz az esti üzenetre is, itt együtt láthatod a következő feladatokat.</p><a href="#demo">Megnézem a napi áttekintést <ArrowRight size={17}/></a></div></div></section>
      <section className="lh-pricing lh-width" id="pricing"><div className="lh-section-intro"><span className="lh-kicker">EGYSZERŰ INDULÁS</span><h2>Kezdd a saját szállásoddal.</h2></div><div className="lh-pricing-box"><div className="lh-current-plan"><span className="lh-plan-label"><CheckCheck size={16}/>Most használható</span><h3>Helyi munkaterület</h3><p>A bemutatott funkciók egy saját szálláshelyhez.</p><div className="lh-free-price"><strong>0 €</strong><span>/ hó</span></div><a className="lh-button" href="#local">Saját szállás beállítása <ArrowUpRight size={18}/></a><span className="lh-no-card">Bankkártya és előfizetés nélkül.</span></div><div className="lh-storage-note"><h3>Mit kapsz induláskor?</h3><ul>{['Foglalások és szabad szobák áttekintése', 'Takarítási állapot és saját teendők', 'Vendégüzenetek négy nyelven', 'Letölthető vendégútmutató és QR-kártya'].map(text => <li key={text}><Check size={15}/>{text}</li>)}</ul><p>Az adatok ebben a böngészőben maradnak. A Beállításokból letölthető biztonsági másolattal viheted át őket másik eszközre.</p><details className="lh-planned"><summary>Tervezett csomagok és árak<span>+</span></summary><p>Ezek a csomagok még nem vásárolhatók meg. Az áruk és a tartalmuk az indulásig változhat.</p><div className="lh-plan-scroll"><table><caption>Tervezett előfizetések</caption><thead><tr><th>Csomag</th><th>Havonta</th><th>Éves fizetéssel</th></tr></thead><tbody><tr><th>Starter</th><td>12 € / hó</td><td>9 € / hó<small>108 € / év</small></td></tr><tr><th>Pro</th><td>29 € / hó</td><td>24 € / hó<small>288 € / év</small></td></tr></tbody></table></div><p>A tervek között felhőmentés, közzétett vendégútmutató és több szálláshely közös kezelése szerepel. Ezeket a helyi változat nem biztosítja.</p></details></div></div></section>
      <section className="lh-questions lh-width" id="questions"><div><span className="lh-kicker">AMIT MÉG JÓ TUDNI</span><h2>Röviden, <br/>érthetően.</h2><a href="#demo?view=help">Használati útmutatók<ArrowUpRight size={16}/></a></div><div>{FAQ.map(([question, answer]) => <details key={question}><summary>{question}<span>+</span></summary><p>{answer}</p></details>)}</div></section>
      <section className="lh-last lh-width"><div><h2>Nézd meg egy vendégház napját.</h2><p>A demóban mindenhez van minta. A saját szállásod üres munkaterülettel indul.</p></div><a className="lh-button" href="#demo">Demó megnyitása<ArrowUpRight size={18}/></a></section>
    </main>
    <footer className="lh-footer lh-width"><a className="lh-wordmark" href="#">pensiune<span>kit</span><i>.</i></a><span>Kis szálláshelyek. Sok odafigyelés.</span><span>© {new Date().getFullYear()} PensiuneKit</span></footer>
  </div>;
}
