import React from 'react';
import { BedDouble, Check, ChevronRight, DoorOpen, Ellipsis, Sparkles } from 'lucide-react';
import { money, shortDate } from './model.js';

export default function RoomGrid({ rooms, occupied, currency, onEdit, onBookingEdit, onToggle }) {
  return <div className="pk-room-grid">{rooms.map(room => {
    const booking=occupied.find(b=>b.roomId===room.id);
    return <article className={`pk-room-card ${!room.clean?'needs-cleaning':''}`} key={room.id}>
      <header><span className="pk-room-id"><BedDouble size={17}/>{room.number}</span><button className="icon-btn" aria-label={`${room.name} szoba szerkesztése`} onClick={()=>onEdit(room)}><Ellipsis size={19}/></button></header>
      <h2>{room.name}</h2><p>{room.capacity} vendég{room.price>0?` · ${money(room.price,currency)} / éj`:''}</p>
      <div className="pk-room-state"><i/>{!room.clean?'Takarításra vár':booking?'Foglalt ma estére':'Szabad ma estére'}</div>
      {booking?<button className="pk-room-current-guest" onClick={()=>onBookingEdit(booking)}><span>{booking.name.slice(0,1)}</span><span><strong>{booking.name}</strong><small>{shortDate(booking.from)} – {shortDate(booking.to)}</small></span><ChevronRight size={16}/></button>:<div className="pk-room-no-guest"><DoorOpen size={19}/><span>Ma estére nincs foglalás.</span></div>}
      <button className={`btn ${room.clean?'secondary':''}`} onClick={()=>onToggle(room)}>{room.clean?<Sparkles size={16}/>:<Check size={16}/>} {room.clean?'Takarításra jelölöm':'Takarítás kész'}</button>
    </article>;
  })}</div>;
}
