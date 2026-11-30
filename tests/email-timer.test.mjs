// node tests/email-timer.test.mjs - when the Cloudflare timer starts the summary email.
import assert from 'node:assert/strict';
import { emailDue, zonesOf } from '../workers/email-timer/worker.js';
const LA = ['America/Los_Angeles'];
// Nov 30 2026: Pacific is UTC-8.
const at = (utc) => new Date(`2026-11-30T${utc}:00Z`);
assert.equal(emailDue(at('15:31'), LA), true, '7:31 AM Pacific: morning email');
assert.equal(emailDue(at('15:01'), LA), false, '7:01 AM: too early for the 7:30 email');
assert.equal(emailDue(at('20:01'), LA), true, 'noon');
assert.equal(emailDue(at('01:01'), LA), true, '5 PM');
assert.equal(emailDue(at('05:01'), LA), true, '9 PM');
assert.equal(emailDue(at('05:31'), LA), false, '9:30 PM: nothing');
assert.equal(emailDue(at('18:01'), LA), false, '10 AM: nothing');
// Summer time: Pacific is UTC-7.
assert.equal(emailDue(new Date('2026-07-01T14:31:00Z'), LA), true, '7:31 AM PDT');
assert.equal(emailDue(new Date('2026-07-01T15:31:00Z'), LA), false, '8:31 AM PDT');
// Several zones.
assert.equal(emailDue(at('01:01'), ['Asia/Ho_Chi_Minh', ...LA]), true);
assert.equal(emailDue(at('05:01'), ['Asia/Ho_Chi_Minh']), true, 'noon in Vietnam');
// Over a whole day, Pacific alone starts exactly four runs.
let n = 0;
for (let t = Date.parse('2026-11-30T00:00:00Z'); t < Date.parse('2026-12-01T00:00:00Z'); t += 1800_000) n += emailDue(new Date(t + 60_000), LA);
assert.equal(n, 4);
assert.deepEqual(zonesOf({ TIMEZONES: ' A/B , C/D ' }), ['A/B', 'C/D']);
assert.deepEqual(zonesOf({}), LA);
console.log('email timer: all good');

// The scheduled handler asks GitHub for one run only when an email is due.
const { default: worker } = await import('../workers/email-timer/worker.js');
const calls = [];
globalThis.fetch = async (url, init) => { calls.push([url, JSON.parse(init.body), init.headers.Authorization]); return new Response(null, { status: 204 }); };
const env = { TIMEZONES: 'America/Los_Angeles', GITHUB_REPO: 'o/r', GH_DISPATCH_TOKEN: 't' };
const ctx = { waits: [], waitUntil(p) { this.waits.push(p); } };
await worker.scheduled({ scheduledTime: Date.parse('2026-11-30T15:30:00Z') }, env, ctx);
await worker.scheduled({ scheduledTime: Date.parse('2026-11-30T16:00:00Z') }, env, ctx);
await Promise.all(ctx.waits);
assert.equal(calls.length, 1);
assert.equal(calls[0][0], 'https://api.github.com/repos/o/r/actions/workflows/daily-email.yml/dispatches');
assert.deepEqual(calls[0][1], { ref: 'main', inputs: { timer: 'true' } });
assert.equal(calls[0][2], 'Bearer t');
console.log('email timer handler: all good');
