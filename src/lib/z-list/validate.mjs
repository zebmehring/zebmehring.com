import assert from 'node:assert/strict';
import { statuses } from './library.mjs';

function validatePhoto(path) {
  if (path !== undefined) assert.match(path, /^\/images\/[\w/-]+\.webp$/);
}
function unique(entries, label) {
  assert.equal(new Set(entries).size, entries.length, 'Duplicate ' + label);
}
function date(value) {
  if (value === undefined) return;
  assert.match(value, /^\d{4}(-\d{2}(-\d{2})?)?$/);
  assert(new Date(value).toISOString().startsWith(value), 'Invalid date ' + value);
}

export function validate({ goals, collections, progress, inventory }) {
  const groups = collections.map(c => c.id);
  const keys = goals.map(g => g.id);
  const all = [...keys, ...goals.flatMap(g => g.aliases?.map(a => a.id) ?? [])];
  unique(all, 'goal ID');
  unique(groups, 'collection ID');
  for (const collection of collections) {
    assert.equal(typeof collection.sharedOutings, 'boolean',
      `Set sharedOutings to true or false for collection ${collection.id}`);
  }
  unique(goals.filter(g => g.event).map(g => g.event.name.toLowerCase()), 'festival');
  unique(Object.values(inventory.regions).flat(), 'country');
  for (const k of ['christmasCities', 'continents', 'states', 'oceans']) {
    unique(inventory[k] ?? [], k);
  }
  for (const id of all) assert.match(id, /^[ON]\d{3,}$/);
  for (const g of goals) {
    assert(g.title && g.description && groups.includes(g.collection), g.id);
    assert(['main', 'side'].includes(g.tier) && statuses.includes(g.status), g.id);
    assert(['singular','progressive','counter','checklist'].includes(g.type), g.id);
    if (['progressive','counter'].includes(g.type)) assert(progress[g.id], g.id);
    if (g.date || g.photo || g.editions) assert.equal(g.status, 'Completed', g.id);
    if (g.art) assert(g.status !== 'Completed' && keys.includes(g.art) && g.art !== g.id, g.id);
    if (g.video) assert.equal(g.video, '/videos/' + g.id + '.mp4');
    validatePhoto(g.photo);
    validatePhoto(g.cardPhoto);
    if (g.evidence) assert.match(g.evidence, /^(https:\/\/|\/(?!\/))/);
    date(g.date);
    date(g.original?.date);
    for (const a of g.aliases ?? []) assert(groups.includes(a.collection) && a.title && a.description);
    for (const id of g.related ?? []) assert(keys.includes(id) && id !== g.id);
    if (g.event) {
      const { name, location, window, month, day, next, dates } = g.event;
      assert(name && location && window && Number.isInteger(month) && month >= 0 && month <= 12, g.id);
      if (day !== undefined) {
        assert(month > 0 && Number.isInteger(day) && day >= 1 && day <= 31, g.id);
        date(`2000-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`);
      }
      date(next);
      if (dates !== undefined) {
        assert(Array.isArray(dates) && dates.length, g.id);
        unique(dates.map(({ start }) => start), g.id + ' festival date');
        for (const { start, end = start } of dates) {
          assert.match(start, /^\d{4}-\d{2}-\d{2}$/);
          assert.match(end, /^\d{4}-\d{2}-\d{2}$/);
          date(start);
          date(end);
          assert(end >= start, g.id);
        }
      }
      unique(g.editions ?? [], 'edition');
      g.editions?.forEach(date);
    }
  }
  for (const [id,r] of Object.entries(progress)) {
    assert(keys.includes(id) && r.unit && r.steps.length, id);
    unique(r.steps, id + ' steps');
    if (r.steps.every(Number.isFinite)) assert(r.steps.every((n,i) => n > (r.steps[i-1] ?? 0)), id);
    if (r.reached !== undefined) {
      assert(Number.isInteger(r.reached) && r.reached >= 0 && r.reached <= r.steps.length, id);
    }
    for (const step of r.checked ?? []) assert(r.steps.includes(step), id);
    for (const level of Object.values(r.languages ?? {})) assert(r.steps.includes(level), id);
    unique((r.events ?? []).map(e => [e.date, e.label].join('/')), id + ' event');
    for (const e of r.events ?? []) { assert(e.label); date(e.date); validatePhoto(e.photo); }
    for (const lift of r.lifts ?? []) {
      assert(lift.kg > 0 && lift.bodyweight > 0 && typeof lift.approximate === 'boolean');
      date(lift.date);
      validatePhoto(lift.photo);
    }
  }
}
