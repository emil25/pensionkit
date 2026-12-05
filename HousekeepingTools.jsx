import React from 'react';
import { Download, Sparkles } from 'lucide-react';
import { housekeepingHtml, housekeepingRows } from './host-tools.js';
import { download } from './exports.js';
import { today } from './model.js';

export default function HousekeepingTools({ state, filter, onFilter, notify }) {
  const rows = housekeepingRows(state, today());
  return <section className="panel housekeeping-tools" aria-label="Takarítási munkalap és szűrők"><div><span className="eyebrow">A MAI VENDÉGVÁLTÁSHOZ</span><h2><Sparkles size={20}/>Először a fontos szobák</h2><p>{rows.filter(r => r.turnover).length} vendégváltás ma · {rows.filter(r => !r.room.clean).length} szoba takarításra vár. A munkalap vendégadatok nélkül is odaadható.</p></div><button className="btn secondary" disabled={!rows.length} onClick={() => { download(`takaritas-${today()}.html`, housekeepingHtml(state, today()), 'text/html;charset=utf-8'); notify('A takarítási munkalap letöltve. Nyisd meg, majd a Nyomtatás menüben papírra vagy PDF-be mentheted.'); }}><Download size={16}/>Munkalap letöltése</button><div className="host-filters" role="group" aria-label="Szobák szűrése">{[['all','Minden szoba'],['dirty','Takarításra vár'],['turnover','Mai vendégváltás']].map(([value,label]) => <button key={value} aria-pressed={filter === value} onClick={() => onFilter(value)}>{label}</button>)}</div></section>;
}
