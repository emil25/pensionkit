import React, { useState } from 'react';
import { ArrowRight, BedDouble, CalendarDays, Search, Users } from 'lucide-react';
import { addDays, nights, shortDate, today } from './model.js';
import { availableRooms, availabilityError, nearbyAvailability } from './host-tools.js';

export default function AvailabilitySearch({ state, onBooking }) {
  const [criteria, setCriteria] = useState(() => ({ from: today(), to: addDays(today(), 2), guests: '2' }));
  const [searched, setSearched] = useState(false);
  const [error, setError] = useState('');
  const rooms = searched ? availableRooms(state, criteria) : [];
  const nearby = searched && !rooms.length && !error ? nearbyAvailability(state, criteria) : [];
  const set = key => event => { setCriteria(s => ({ ...s, [key]: event.target.value })); setSearched(false); setError(''); };
  return <section className="availability-search">
    <div className="page-heading"><div><div className="eyebrow">AMIKOR TELEFONON ÉRDEKLŐDNEK</div><h1>Van szabad szobánk?</h1><p>Add meg az egész tartózkodást. Csak azokat a szobákat és házakat mutatjuk, ahol végig elfér a társaság.</p></div><span className="host-large-icon"><Search size={30}/></span></div>
    <form className="panel availability-form" onSubmit={event => { event.preventDefault(); const issue = availabilityError(criteria); setError(issue); setSearched(!issue); }}>
      <label className="field"><span><CalendarDays size={15}/>Érkezés</span><input aria-label="Keresett érkezés" type="date" min="2000-01-01" max="9998-12-31" required value={criteria.from} onChange={set('from')}/></label>
      <label className="field"><span><CalendarDays size={15}/>Távozás</span><input aria-label="Keresett távozás" type="date" min="2000-01-01" max="9998-12-31" required value={criteria.to} onChange={set('to')}/></label>
      <label className="field"><span><Users size={15}/>Vendégek egy szobában / házban</span><input aria-label="Keresett vendégszám" type="number" min="1" max="100" required value={criteria.guests} onChange={set('guests')}/></label>
      <button className="btn" type="submit"><Search size={17}/>Szabad szobák keresése</button>
    </form>
    {error && <div className="notice error" role="alert">{error}</div>}
    {searched && <div aria-live="polite"><div className="availability-summary"><span className="eyebrow">{shortDate(criteria.from)} – {shortDate(criteria.to)} · {nights(criteria.from, criteria.to)} ÉJSZAKA</span><h2>{rooms.length ? `${rooms.length} szoba / ház végig szabad` : 'Erre az időszakra nincs megfelelő szabad egység.'}</h2><p>{rooms.length ? 'Válassz szobát, és az időpontot átvisszük az új foglalásba.' : 'A keresés egy szobába vagy egy házba helyezi a megadott vendégeket. Több szobára külön is kereshetsz.'}</p></div>
      <div className="availability-results">{rooms.map(room => <article className="panel availability-room" key={room.id}><span className="host-large-icon"><BedDouble size={25}/></span><div><h3>{room.name}</h3><p>Legfeljebb {room.capacity} fő · {room.number}</p><small>{room.clean ? 'Jelenleg késznek jelölve' : 'Jelenleg takarításra vár'}</small></div><button className="btn secondary" onClick={() => onBooking({ ...criteria, roomId: room.id, guests: Number(criteria.guests) })}>Foglalás ide <ArrowRight size={16}/></button></article>)}</div>
      {nearby.length > 0 && <section className="panel nearby-dates"><h3>Néhány nappal arrébb van hely</h3><p>Ugyanannyi éjszaka, ugyanennyi vendég. Az eredeti keresés csak akkor változik, ha választasz.</p>{nearby.map(option => <button key={option.from} onClick={() => { setCriteria({ from: option.from, to: option.to, guests: criteria.guests }); setSearched(true); }}><span><strong>{shortDate(option.from)} – {shortDate(option.to)}</strong><small>{option.offset > 0 ? '+' : ''}{option.offset} nap · {option.rooms.length} szabad szoba / ház</small></span><ArrowRight size={17}/></button>)}</section>}
    </div>}
    <div className="notice"><BedDouble size={18}/><span>A keresés a nálad rögzített foglalásokat ellenőrzi. A külső naptárakat előbb frissítsd. A takarítás állapota külön teendő; a keresés nem igazol vissza foglalást.</span></div>
  </section>;
}
