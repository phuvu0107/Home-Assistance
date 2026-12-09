// Run with: node --test tests/*.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { itineraryMonths, tableHtml, tableText } from '../schedule.js';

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

test('plain text lists each day with its activities under it', () => {
  const text = tableText('January 2027', [
    ['Thu, Jan 14', '6:00 AM – 7:00 AM', 'Depart to Việt Nam!', 'SFO', '', ''],
    ['Sat, Jan 16', '2:00 PM – 4:00 PM', 'Thu do cuoi', 'Fustudio.vn', 'Ba concept\nmột ngày', 'Fustudio.vn (ig)'],
    ['Sat, Jan 16', 'Any time', 'May vest', '', '', ''],
  ]);
  assert.equal(text, [
    'January 2027', '',
    'Thu, Jan 14', '  6:00 AM – 7:00 AM  Depart to Việt Nam!', '      Place: SFO', '',
    'Sat, Jan 16', '  2:00 PM – 4:00 PM  Thu do cuoi', '      Place: Fustudio.vn', '      Notes: Ba concept', '        một ngày', '      Contact: Fustudio.vn (ig)',
    '  Any time  May vest',
  ].join('\n'));
  assert.doesNotMatch(text, /\t/);
});

test('the HTML table escapes text and keeps line breaks', () => {
  const html = tableHtml('December 2026', [['Dec 5', '', '<b>Market</b> & tea', '', 'a\nb', '']]);
  assert.match(html, /<h3>December 2026<\/h3><table/);
  assert.match(html, /&lt;b&gt;Market&lt;\/b&gt; &amp; tea/);
  assert.match(html, /a<br>b/);
  assert.equal((html.match(/<tr>/g) || []).length, 2);
});
