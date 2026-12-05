import React, { useEffect, useRef } from 'react';
import { ArrowLeft, ArrowRight, BedDouble, BookOpen, CalendarDays, ChevronRight, CircleDollarSign, CircleHelp, Cloud, Globe, House, LogOut, Menu, MessageSquare, Plus, Search, Settings, X } from 'lucide-react';

const GROUPS = [
  ['NAPI MUNKA', [['dashboard','Mai áttekintés',House],['calendar','Foglalási naptár',CalendarDays],['availability','Szabad szobák',Search],['guests','Foglalások',BookOpen],['rooms','Szobák és takarítás',BedDouble]]],
  ['A VENDÉGEIDNEK', [['messages','Üzenetek',MessageSquare],['guide','Vendégútmutató',BookOpen],['website','Szállásweboldal',Globe]]],
  ['ESZKÖZÖK', [['finance','Díjak · választható',CircleDollarSign],['settings','Beállítások',Settings],['help','Használati segítség',CircleHelp]]],
];
export const Brand = ({ compact = false }) => <span className={`pk-brand ${compact ? 'compact' : ''}`}><span className="pk-brand-mark" aria-hidden="true"><span/><span/><i/></span><span>Pensiune<span>Kit</span></span></span>;

export default function WorkspaceShell({ children, view, title, property, roomCount, dirtyCount, drawer, setDrawer, onGo, onBooking, demoMode, userEmail, onLogout, storageError, connectionError, cloudSaved, onSave, saving }) {
  const menuRef=useRef(null);
  useEffect(()=>{
    if(!drawer)return;
    const previous=document.activeElement;
    const overflow=document.body.style.overflow;
    document.body.style.overflow='hidden';
    menuRef.current?.querySelector('.pk-drawer-close')?.focus();
    const keydown=event=>{
      if(event.key==='Escape')setDrawer(false);
      if(event.key==='Tab'){
        const items=[...menuRef.current.querySelectorAll('a[href],button:not(:disabled)')];
        const first=items[0],last=items.at(-1);
        if(event.shiftKey && document.activeElement===first){event.preventDefault();last?.focus();}
        else if(!event.shiftKey && document.activeElement===last){event.preventDefault();first?.focus();}
      }
    };
    const resized=()=>{if(window.innerWidth>700)setDrawer(false);};
    document.addEventListener('keydown',keydown);
    window.addEventListener('resize',resized);
    return()=>{document.body.style.overflow=overflow;document.removeEventListener('keydown',keydown);window.removeEventListener('resize',resized);previous?.focus();};
  },[drawer,setDrawer]);
  return <div className="workspace pk-workspace">
    <a className="skip-link" href="#main-content" onClick={event => { event.preventDefault(); document.getElementById('main-content')?.focus(); }}>Ugrás a tartalomra</a>
    {drawer && <button className="pk-drawer-shade" aria-label="Menü bezárása" onClick={() => setDrawer(false)}/>}
    <aside id="workspace-menu" ref={menuRef} className={`pk-sidebar ${drawer ? 'open' : ''}`} role={drawer?'dialog':undefined} aria-modal={drawer?true:undefined} aria-label="Munkaterület menüje">
      <div className="pk-sidebar-brand"><a href="#" aria-label="PensiuneKit főoldal"><Brand/></a><button className="pk-drawer-close" aria-label="Menü bezárása" onClick={() => setDrawer(false)}><X size={20}/></button></div>
      <button className="pk-property" onClick={() => onGo('settings')}><span><House size={18}/></span><span><strong>{property.name || 'A saját szállásod'}</strong><small>{roomCount} szállásegység · {demoMode ? 'demó' : 'munkaterület'}</small></span><ChevronRight size={15}/></button>
      <nav className="pk-side-menu" aria-label="Fő navigáció">{GROUPS.map(([label, items]) => <div key={label}><p>{label}</p>{items.map(([id,text,Icon]) => <button key={id} onClick={() => onGo(id)} aria-current={view === id ? 'page' : undefined}><Icon size={18}/><span>{text}</span>{id === 'rooms' && dirtyCount > 0 && <small>{dirtyCount}</small>}</button>)}</div>)}</nav>
      <div className="pk-sidebar-foot"><a href="#"><ArrowLeft size={15}/>Vissza a főoldalra</a><button onClick={onLogout}><span className="pk-user-avatar">{demoMode ? 'D' : (property.name || 'SZ').slice(0,2).toLocaleUpperCase('hu')}</span><span><strong>{demoMode ? 'Bemutató munkaterület' : userEmail || 'Saját munkaterület'}</strong><small>{userEmail ? 'Kijelentkezés' : 'Helyi mentéssel'}</small></span><LogOut size={15}/></button></div>
    </aside>
    <div className="pk-app-body">
      <header className="pk-topbar"><div><button className="icon-btn pk-open-menu" aria-label="Menü megnyitása" aria-expanded={drawer} aria-controls="workspace-menu" onClick={() => setDrawer(true)}><Menu size={22}/></button><span className="pk-breadcrumb">Munkaterület <ChevronRight size={13}/></span><strong>{title}</strong></div><div><span className={`pk-save-state ${storageError ? 'has-error' : ''}`}><i/>{storageError ? 'Mentés ellenőrzendő' : userEmail ? cloudSaved ? 'Felhőbe mentve' : 'Helyben mentve' : 'Helyben mentve'}</span>{onSave && <button className="mini-btn" onClick={onSave} disabled={saving}><Cloud size={15}/>{saving ? 'Mentés…' : 'Felhőbe mentés'}</button>}<button className="icon-btn" aria-label="Használati segítség" onClick={() => onGo('help')}><CircleHelp size={20}/></button><button className="btn pk-topbar-add" onClick={onBooking}><Plus size={16}/>Új foglalás</button></div></header>
      {demoMode && <div className="pk-mode-note"><span><span className="pk-demo-label">DEMÓ</span>Fedezd fel egy vendégház napját. Ezek bemutató adatok.</span><a href="#app">Kezdés a saját szállásommal <ArrowRight size={15}/></a></div>}
      {!demoMode && !userEmail && <div className="pk-mode-note local"><span>Az adataid ebben a böngészőben maradnak.</span><button onClick={() => onGo('settings')}>Biztonsági másolat <ArrowRight size={14}/></button></div>}
      {(storageError || connectionError) && <div className="notice error" role="alert">{storageError || connectionError}</div>}
      <main className="main-content pk-main" id="main-content" tabIndex={-1}>{children}<footer className="pk-app-footer"><span>PensiuneKit · Könnyebb napok a szállásodon.</span><button onClick={() => onGo('help')}>Segítség és tudnivalók <ArrowRight size={13}/></button></footer></main>
    </div>
    <nav className="pk-mobile-nav" aria-label="Mobilos gyorsmenü">{[['dashboard','Ma',House],['calendar','Naptár',CalendarDays],['new','Foglalás',Plus],['rooms','Szobák',BedDouble],['help','Segítség',CircleHelp]].map(([id,label,Icon]) => <button key={id} className={id === 'new' ? 'add' : ''} aria-current={view === id || (id === 'calendar' && view === 'availability') ? 'page' : undefined} onClick={() => id === 'new' ? onBooking() : onGo(id)}><Icon size={21}/><span>{label}</span></button>)}</nav>
  </div>;
}
