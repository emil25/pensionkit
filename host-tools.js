import { activeBooking, addDays } from './model.js';
import { escapeHtml } from './exports.js';

export function validStayDate(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value || '') || value < '2000-01-01' || value > '9998-12-31') return false;
  const date = new Date(`${value}T12:00:00Z`);
  return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value;
}
export function availabilityError({ from, to, guests }) {
  if (!validStayDate(from) || !validStayDate(to) || to <= from) return 'Adj meg érvényes érkezést és későbbi távozást.';
  if (!Number.isInteger(Number(guests)) || Number(guests) < 1 || Number(guests) > 100) return 'A vendégek száma 1 és 100 közötti egész szám legyen.';
  return '';
}
export function availableRooms(state, criteria) {
  if (availabilityError(criteria)) return [];
  return state.rooms.filter(room => room.capacity >= Number(criteria.guests) && !state.bookings.some(b => b.roomId === room.id && activeBooking(b) && b.from < criteria.to && b.to > criteria.from));
}
export function nearbyAvailability(state, criteria) {
  if (availabilityError(criteria)) return [];
  return [-1, 1, -2, 2, -3, 3].map(offset => {
    const stay = { ...criteria, from: addDays(criteria.from, offset), to: addDays(criteria.to, offset) };
    return { ...stay, offset, rooms: availableRooms(state, stay) };
  }).filter(option => option.rooms.length).slice(0, 3);
}
export function housekeepingRows(state, day) {
  if (!validStayDate(day)) return [];
  return state.rooms.map(room => {
    const relevant = state.bookings.filter(b => b.roomId === room.id && b.status !== 'cancelled');
    const arrival = relevant.some(b => activeBooking(b) && b.from === day);
    const departure = relevant.some(b => b.to === day);
    const staying = relevant.some(b => activeBooking(b) && (b.from < day || b.status === 'checked-in') && b.to > day);
    return { room, arrival, departure, staying, turnover: arrival && departure };
  }).sort((a, b) => Number(b.turnover) - Number(a.turnover) || Number(!b.room.clean) - Number(!a.room.clean) || a.room.number.localeCompare(b.room.number, 'hu', { numeric: true }));
}
export function housekeepingHtml(state, day) {
  const rows = housekeepingRows(state, day);
  const e = escapeHtml;
  return `<!doctype html><html lang="hu"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Takarítási munkalap · ${e(state.property.name)}</title><style>*{box-sizing:border-box}body{font:15px/1.5 system-ui,sans-serif;color:#203e30;margin:32px auto;padding:0 20px;max-width:1000px}h1{font:36px Georgia,serif}table{width:100%;border-collapse:collapse;font-size:14px}td,th{text-align:left;padding:14px 9px;border-bottom:1px solid #cad6ce}th{background:#edf3e9}.urgent{font-weight:bold}.check{display:inline-block;width:17px;height:17px;border:1px solid #547060;vertical-align:middle}small{display:block;color:#54685b}footer{margin-top:24px;color:#54685b}@media print{@page{size:A4 landscape;margin:12mm}body{margin:0;padding:0}tr{break-inside:avoid}h1{font-size:26px}}</style></head><body><small>PENSIUNEKIT · TAKARÍTÁSI MUNKALAP</small><h1>${e(state.property.name || 'Saját szállás')}</h1><p>${e(day)} · Érkezés ${e(state.property.checkin)}-tól · Távozás ${e(state.property.checkout)}-ig</p><p>A vendégváltásos szobákkal kezdj. Bent lakó vendégnél előbb egyeztess. A lap pillanatfelvétel, az elkészült takarítást a munkaterületen is jelöld.</p><table><thead><tr><th>Szoba / ház</th><th>Napi helyzet</th><th>Rögzített állapot</th><th>Takarítás</th><th>Ágynemű</th><th>Törölköző</th><th>Ellenőrizve</th></tr></thead><tbody>${rows.map(({ room, arrival, departure, staying, turnover }) => `<tr><td><strong>${e(room.number)} · ${e(room.name)}</strong></td><td class="${turnover ? 'urgent' : ''}">${turnover ? 'Vendégváltás ma' : staying ? 'Vendég bent lakik – egyeztess' : arrival ? 'Érkezés ma' : departure ? 'Távozás ma' : 'Nincs mai vendégváltás'}</td><td>${room.clean ? 'Késznek jelölve' : 'Takarításra vár'}</td>${Array.from({ length: 4 }, () => '<td><span class="check"></span></td>').join('')}</tr>`).join('')}</tbody></table><footer>Nyomtatás vagy PDF-mentés a böngésző Nyomtatás menüjében (Ctrl+P). Vendégnevek, elérhetőségek és pénzügyi adatok nem szerepelnek a lapon.</footer></body></html>`;
}
