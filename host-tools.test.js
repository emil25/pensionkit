import test from 'node:test';
import assert from 'node:assert/strict';
import { createState, validateState } from './model.js';
import { availableRooms, availabilityError, nearbyAvailability, housekeepingRows, housekeepingHtml, validStayDate } from './host-tools.js';

const criteria = { from: '2026-12-18', to: '2026-12-20', guests: 2 };
function fixture() {
  const s = createState(true); s.bookings = [];
  return s;
}
const booking = (id, roomId, from, to, status = 'confirmed') => ({ id, roomId, from, to, status, name: 'Private Guest', phone: '+40712345678', email: 'private@example.test', note: 'Private note', price: 99, deposit: 50 });

test('Availability checks every night, including a stay starting inside the requested period', () => {
  const s = fixture(); s.bookings = [booking('x','r1','2026-12-19','2026-12-21')];
  const before = JSON.stringify(s);
  assert.ok(!availableRooms(s,criteria).some(r => r.id === 'r1'));
  assert.equal(availableRooms(s,criteria).length,5);
  assert.equal(JSON.stringify(s),before);
});
test('Checkout boundaries, checked-out and cancelled records do not block availability', () => {
  const s = fixture(); s.bookings = [booking('a','r1','2026-12-16','2026-12-18'), booking('b','r2','2026-12-20','2026-12-23'),booking('c','r3','2026-12-18','2026-12-20','cancelled'),booking('d','r4','2026-12-18','2026-12-20','checked-out')];
  assert.equal(availableRooms(s,criteria).length,6);
});
test('A group must fit in one unit; dirty but vacant rooms remain available without being cleaned', () => {
  const s = fixture(); assert.deepEqual(availableRooms(s,{...criteria,guests:4}).map(r=>r.id),['r4','r6']);
  assert.equal(availableRooms(s,{...criteria,guests:5}).length,0);
  assert.equal(availableRooms(s,criteria).find(r=>r.id==='r4').clean,false);
  assert.equal(availableRooms({rooms:[],bookings:[]},criteria).length,0);
});
test('Invalid and impossible dates, reversed intervals and fractional guest counts are rejected', () => {
  for (const change of [{from:'2026-02-30'},{from:'2026-13-01'},{to:criteria.from},{guests:0},{guests:1.5},{guests:101},{from:''}]) {
    assert.ok(availabilityError({...criteria,...change})); assert.deepEqual(availableRooms(fixture(),{...criteria,...change}),[]);
  }
  assert.equal(validStayDate('2028-02-29'),true); assert.equal(validStayDate('2026-02-29'),false);
});
test('Nearby options preserve duration, guest count and source data, with no silent date changes', () => {
  const s = fixture(); s.bookings = s.rooms.map(r=>booking(r.id,r.id,'2026-12-18','2026-12-20'));
  const before=JSON.stringify(criteria); const options=nearbyAvailability(s,criteria);
  assert.equal(options.length,3); assert.ok(options.every(o=>o.to>o.from && o.guests===2 && o.rooms.length===6 && Math.abs(o.offset)<=3));
  assert.equal(JSON.stringify(criteria),before); assert.deepEqual(nearbyAvailability(s,{...criteria,to:'bad'}),[]);
});
test('Housekeeping prioritizes same-day turnover and keeps checked-out departure history', () => {
  const s=fixture(); s.bookings=[booking('a','r6','2026-12-15','2026-12-18','checked-out'),booking('b','r6','2026-12-18','2026-12-20'),booking('c','r1','2026-12-18','2026-12-20','cancelled'),booking('d','r2','2026-12-17','2026-12-19','checked-in')];
  const rows=housekeepingRows(s,'2026-12-18'); assert.equal(rows[0].room.id,'r6'); assert.equal(rows[0].turnover,true); assert.equal(rows.find(r=>r.room.id==='r1').arrival,false); assert.equal(rows.find(r=>r.room.id==='r2').staying,true); assert.deepEqual(housekeepingRows(s,'invalid'),[]);
});
test('Printable housekeeping sheet escapes text and excludes all guest and financial data', () => {
  const s=fixture(); s.bookings=[booking('x','r1','2026-12-18','2026-12-20')]; s.property.name='<img src=x onerror=alert(1)>'; s.rooms[0].name='<script>bad()</script>';
  const html=housekeepingHtml(s,'2026-12-18');
  for(const secret of ['Private Guest','+40712345678','private@example.test','Private note','<script>','<img src=x']) assert.ok(!html.includes(secret));
  assert.ok(html.includes('&lt;script&gt;')); assert.ok(html.includes('Nyomtatás')); assert.ok(html.includes('Érkezés ma'));
});
test('New host tools keep the saved workspace schema unchanged and valid', () => {
  const s=createState(true); const before=JSON.stringify(s); availableRooms(s,criteria); nearbyAvailability(s,criteria); housekeepingHtml(s,criteria.from);
  assert.equal(validateState(s),true); assert.equal(JSON.stringify(s),before);
});
