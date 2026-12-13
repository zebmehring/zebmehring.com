import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { library, publicLibrary, describe } from '../src/lib/impossible/library.mjs';
import { validate } from '../src/lib/impossible/validate.mjs';
import credits from '../src/data/impossible/credits.json' with { type: 'json' };

const fixture = () => structuredClone(library);
const get = (data, id) => data.goals.find(g => g.id === id);
const publicGoals = data => publicLibrary(data).flatMap(c => c.goals);

test('the public library has one home per canonical goal and one entry per celebration', () => {
  validate(library);
  const goals = publicGoals(library);
  assert.equal(publicLibrary().filter(c => c.goals.some(g => g.tier === 'main')).length, 27);
  assert.equal(goals.filter(g => g.tier === 'main').length, 122);
  assert.equal(goals.filter(g => g.tier === 'side').length, 13);
  assert.equal(goals.filter(g => g.event).length, 31);
  assert.equal(goals.filter(g => g.event && g.status === 'Completed').length, 9);
  assert.equal(get({goals}, 'N011').events.length, 2);
  assert.equal(get({goals}, 'N075').date, undefined);
  assert.equal(get({goals}, 'N028').items.length, 61);
  assert.equal(get({goals}, 'O078').ladder[2].state, 'Provisional');
  assert.equal(get({goals}, 'O081').ladder[0].state, 'Provisional');
  assert.equal(get({goals}, 'O103').summary, '104 titles');
});

test('each original maps by position to a live ID or private history', () => {
  const originals = readFileSync('src/copy/impossible-list.md','utf8').split(/^### /m).slice(1);
  assert.equal(originals.length, 115);
  let archived = 0;
  originals.forEach((text, index) => {
    const id = 'O' + String(index+1).padStart(3, '0');
    const g = get(library, id);
    if (!g) { archived++; return; }
    assert.equal(text.split('\n')[0], g.original.title);
    assert(text.includes(g.original.image));
    assert(existsSync('public' + g.original.image));
    if (text.includes('[Completed](')) assert(g.evidence && text.includes(g.evidence));
  });
  assert.equal(archived, 29);
});

test('each unfinished goal uses a distinct credited illustration and completions never use stock', () => {
  const seen = new Set();
  for (const g of publicGoals(library)) {
    const credit = credits[g.id];
    const file = 'src/assets/impossible/'+g.id+'.webp';
    if (g.status === 'Completed') {
      assert(!credit && !existsSync(file));
      if (g.photo) assert(existsSync('public' + g.photo));
    } else {
      assert(existsSync(file) && credit?.author && credit.name && credit.license, g.id);
      assert.match(credit.source, /^https:\/\/commons\.wikimedia\.org\/wiki\/File:/);
      assert.match(credit.terms, /^https:\/\/creativecommons\.org\//);
      assert(!seen.has(credit.source), g.id);
      seen.add(credit.source);
    }
  }
});

test('completion preserves the supplied precision', () => {
  const data = fixture();
  const g = get(data, 'N013');
  Object.assign(g, {status:'Completed', date:'2030'});
  validate(data);
  assert.deepEqual(describe(g,data).events,[{label:'Completed',date:'2030'}]);
});

test('a later PB keeps the old measurement and uses the new bodyweight', () => {
  const data = fixture();
  data.progress.O076.lifts.push({kg:180, bodyweight:60, approximate:false, date:'2030-07'});
  validate(data);
  const g = describe(get(data,'O076'),data);
  assert.equal(g.ladder.at(-1).state,'Reached');
  assert.equal(g.events[0].date,'2022-07-21');
  assert.equal(g.current, undefined);
});
test('editing a title keeps source history and links', () => {
  const data = fixture();
  get(data,'O065').title = 'Seven Up';
  validate(data);
  assert.equal(get(data,'O065').original.title, 'Pieces of 7');
  assert.equal(publicLibrary(data).find(c => c.id === 'journeys').links[0].canonical,'O065');
});
test('recategorization changes the home once and rejects unknown collections', () => {
  const data = fixture();
  const g = get(data,'N047');
  g.collection = 'mastery';
  validate(data);
  assert.equal(publicLibrary(data).find(c => c.goals.some(q => q.id === g.id)).id,'mastery');
  g.collection = 'none';
  assert.throws(() => validate(data));
});
test('retirement is reversible and suppresses empty collections', () => {
  const data = fixture();
  const g = get(data,'O115');
  g.status = 'Retired';
  assert(!publicLibrary(data).some(c => c.id === 'business'));
  g.status = 'Open';
  assert.equal(get(data,'O115').original.criterion,'Start a business.');
});
test('invalid milestones, duplicate IDs and repeated countries fail validation', () => {
  for (const change of [
    d => d.progress.O075.reached = 99,
    d => d.goals.push(d.goals[0]),
    d => d.inventory.regions.Asia.push('France'),
    d => get(d,'O001').date = '2023-02-30',
  ]) {
    const data = fixture();
    change(data);
    assert.throws(() => validate(data));
  }
});
