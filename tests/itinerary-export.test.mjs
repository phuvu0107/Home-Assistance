// Run with: node --test tests/*.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { itineraryMonths, tableHtml, tableTsv } from '../schedule.js';

const cells = (a) => [a.date, a.start || 'Any time', a.title, a.place || '', a.note || '', a.contact || ''];

test('activities group into months in date and time order', () => {
  const months = itineraryMonths([
    { id: 'i3', date: '2027-01-02', start: '09:00', title: 'Fly home' },
    { id: 'i2', date: '2026-12-20', start: '14:00', title: 'Temple' },
    { id: 'i1', date: '2026-12-20', start: '', title: 'Breakfast' },
    { id: 'i4', date: '2026-12-05', start: '10:00', title: 'Market' },
    { id: 'bad', date: '', title: 'No date' },
  ], cells);
  assert.deepEqual(months.map((m) => m.key), ['2026-12', '2027-01']);
  assert.deepEqual(months[0].rows.map((r) => r[2]), ['Market', 'Breakfast', 'Temple']);
  assert.equal(months[1].rows[0][2], 'Fly home');
});

test('plain text is tab separated and quotes awkward cells', () => {
  const tsv = tableTsv([['Dec 5', '10:00 AM', 'Market', 'Ben Thanh', 'Bring "cash"\nand bags', 'Lan\t0901']]);
  const [head, row] = tsv.split(/\n(?=Dec)/);
  assert.equal(head, 'Date\tTime\tActivity\tPlace\tNotes\tContact');
  assert.equal(row, 'Dec 5\t10:00 AM\tMarket\tBen Thanh\t"Bring ""cash""\nand bags"\t"Lan\t0901"');
});

test('the HTML table escapes text and keeps line breaks', () => {
  const html = tableHtml('December 2026', [['Dec 5', '', '<b>Market</b> & tea', '', 'a\nb', '']]);
  assert.match(html, /<h3>December 2026<\/h3><table/);
  assert.match(html, /&lt;b&gt;Market&lt;\/b&gt; &amp; tea/);
  assert.match(html, /a<br>b/);
  assert.equal((html.match(/<tr>/g) || []).length, 2);
});
