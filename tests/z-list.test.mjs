import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { library, publicLibrary, describe } from '../src/lib/z-list/library.mjs';
import { compareEntries, compareEvents, groupOrder } from '../src/lib/z-list/order.mjs';
import { festivalCalendar } from '../src/lib/z-list/calendar.mjs';
import { validate } from '../src/lib/z-list/validate.mjs';
import credits from '../src/data/z-list/credits.json' with { type: 'json' };

const fixture = () => structuredClone(library);
const get = (data, id) => data.goals.find(g => g.id === id);
const publicGoals = data => publicLibrary(data).flatMap(c => c.goals);

test('the festival calendar sorts recurring and verified dates by month and day', () => {
  const festivals = [
    { event: { name: 'Variable', month: 0, window: 'Variable season' } },
    { event: { name: 'Undated', month: 6, window: 'Usually in June' } },
    { event: { name: 'Anniversary', month: 6, day: 21, window: '21 June' } },
    { event: { name: 'Festival', month: 5, window: 'Usually in May', dates: [
      { start: '2027-06-25', end: '2027-06-27' },
      { start: '2027-06-11', end: '2027-06-13' },
    ] } },
    { event: { name: 'New Year', month: 1, day: 1, window: '1 January' } },
    {},
  ];
  const calendar = today => festivalCalendar(festivals, today);
  const rows = calendar('2027-06-13');
  assert.deepEqual(rows.map(({ goal, month }) => [goal.event.name, month]), [
    ['New Year', 1], ['Festival', 6], ['Anniversary', 6], ['Undated', 6], ['Variable', 0],
  ]);
  assert.match(rows[1].dateLabel, /11.*13 June 2027 · 25.*27 June 2027/);
  assert.match(calendar('2027-06-14')[2].dateLabel, /^25.*27 June 2027$/);
  assert.equal(calendar('2027-06-28')[1].dateLabel, 'Usually in May');
});

test('the public library has one home per canonical goal and one entry per celebration', () => {
  validate(library);
  const goals = publicGoals(library);
  assert.equal(publicLibrary().filter(c => c.goals.some(g => g.tier === 'main')).length, 27);
  assert.equal(goals.filter(g => g.tier === 'main').length, 182);
  assert.equal(goals.filter(g => g.tier === 'side').length, 43);
  assert.equal(goals.filter(g => g.event).length, 35);
  assert.equal(goals.filter(g => g.event && g.status === 'Completed').length, 10);
  assert.equal(get({goals}, 'N011').events.length, 1);
  assert.equal(get({goals}, 'N075').date, '2025-11-05');
  assert.equal(get({goals}, 'N028').items.length, 62);
  assert.equal(get({goals}, 'O078').ladder[2].state, 'Reached');
  assert.equal(get({goals}, 'O081').ladder[0].state, 'Reached');
  assert.equal(get({goals}, 'O103').summary, '104 / 500 titles');
});

test('each original maps by position to a live ID or private history', () => {
  const originals = readFileSync('src/copy/z-list.md','utf8').split(/^### /m).slice(1);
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
  assert.equal(archived, 31);
});

test('unfinished goals use CC0 or public domain art and completions never use stock', () => {
  const seen = new Set();
  for (const g of publicGoals(library)) {
    const key = g.art ?? g.id;
    const credit = credits[key];
    const file = 'src/assets/z-list/'+key+'.webp';
    if (g.status === 'Completed') {
      assert(!credit && !existsSync(file));
      if (g.photo) assert(existsSync('public' + g.photo));
    } else {
      assert(existsSync(file) && credit?.author && credit.name && credit.license, g.id);
      assert(['CC0', 'Public domain'].includes(credit.license), g.id);
      assert.match(credit.source, /^https:\/\/commons\.wikimedia\.org\/wiki\/File:/);
      assert.match(credit.terms, /^https:\/\/creativecommons\.org\//);
      if (!g.art) {
        assert(!seen.has(credit.source), g.id);
        seen.add(credit.source);
      }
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
  assert.equal(g.events.at(-1).date,'2022-07-21');
  assert.equal(g.current, undefined);
});
test('editing a title keeps source history and links', () => {
  const data = fixture();
  get(data,'O065').title = 'Seven Up';
  validate(data);
  assert.equal(get(data,'O065').original.title, 'Pieces of 7');
  assert.equal(get(data,'O065').aliases[0].id,'N027');
  assert(!get({goals:publicGoals(data)},'N027'));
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
  for (const goal of data.goals.filter(q => q.collection === 'business')) goal.status = 'Retired';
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

test('goals and groups use the same ordering, with alphabetical defaults and newest first on request', () => {
  const members = [
    { title: 'Zoo', recent: '2025', active: true },
    { title: 'Art', recent: '', active: false },
    { title: 'Books', recent: '2025', active: false },
    { title: 'Music', recent: '2026-03', active: false },
  ];
  for (const items of [members, members.map(m => groupOrder(m.title, m.title, [m]))]) {
    const titles = mode => items.toSorted((a,b) => compareEntries(a,b,mode)).map(m => m.title);
    assert.deepEqual(titles(), ['Art','Books','Music','Zoo']);
    assert.deepEqual(titles('recent'), ['Music','Books','Zoo','Art']);
    assert.deepEqual(titles('active'), ['Zoo','Music','Books','Art']);
    assert.deepEqual(titles('title'), ['Art','Books','Music','Zoo']);
  }
  const events = members.map(({title, recent}) => ({label:title, date:recent || undefined}));
  assert.deepEqual(events.sort(compareEvents).map(e => e.label), ['Music','Books','Zoo','Art']);
});

test('confirmed milestones use the precision supplied, including the first Paris visit', () => {
  const data = { goals: publicGoals(library) };
  assert(!get(data,'O102'));
  assert.equal(get(data,'O081').events[0].date, '2026-10');
  assert.match(get(data,'O081').events[0].label, /freestanding/);
  assert.equal(get(data,'N028').events[0].date, '2023-09');
  assert.equal(get(data,'N059').events[0].date, '2026-07-16');
  assert.deepEqual(['O080','N101','N102'].map(id => get(data,id).events[0].date), ['2026-09','2024-05','2024-04']);
  assert.deepEqual(get(data,'N011').events.map(e => e.date), ['2016-07-14']);
  assert.equal(get(data,'N010').date, '2024-09-14');
  assert.equal(get(data,'N050').languages.Spanish, 'C1');
  assert.equal(get(data,'N050').recent, '2015');
  assert.match(get(data,'O075').events[0].label, /bar muscle-ups/);
});

test('splits and arms accept independent completions in any order', () => {
  const data = fixture();
  for (const id of ['O082','O084']) {
    const record = data.progress[id];
    record.checked = [record.steps.at(-1)];
    const g = describe(get(data,id),data);
    assert(g.independent);
    assert.equal(g.ladder[0].state,'Open');
    assert.equal(g.ladder.at(-1).state,'Reached');
    assert.equal(g.contribution,1 / record.steps.length);
  }
  validate(data);
});

test('only final dates reach the timeline, filters and completion sort', () => {
  const goals = publicGoals(library);
  assert.deepEqual(get({goals},'N041').completions.map(e => e.date), ['2020-04-17']);
  for (const g of goals) {
    if (g.status !== 'Completed') {
      assert.equal(g.recent, '');
      assert.deepEqual(g.completions, []);
    }
    if (g.video) assert(g.personalPhoto && existsSync('public' + g.video));
  }
});

test('reviewed milestones and titles use the updated rules', () => {
  const data = {goals:publicGoals(library)};
  assert(compareEntries({title:'The Alps'}, {title:'Berlin'}) < 0);
  assert.deepEqual(get(data,'N166').ladder.map(s=>s.step), ['Green','Blue','Red','Black']);
  assert.equal(get(data,'N037').meter.value,25);
  assert.equal(get(data,'N170').contribution,0.5);
  assert.deepEqual(get(data,'N041').events.map(e=>e.date), ['2020-04-17','2019-05-14','2018-07-16']);
  assert.equal(get(data,'N229').date,'2023-08-01');
  assert.equal(get(data,'N160').date,'2019-12-26');
});

test('maps and meters share the same inventory, including the smallest countries', () => {
  const {world: land, states, regions} = JSON.parse(readFileSync('src/data/z-list/maps/atlas.json','utf8'));
  const shapes = region => Object.fromEntries(regions[region].names.map(name =>
    [name, (region === 'States' ? states : land)[name]]));
  assert(land['Western Sahara'][0]);
  assert(!regions.Africa.names.includes('Western Sahara'));
  assert.equal(regions.World.names.length, 197);
  assert(regions.Americas.names.includes('Suriname'));
  assert(regions.Europe.names.includes('Kosovo'));
  assert(regions.Europe.names.includes('Cyprus'));
  assert(regions.Asia.names.includes('Taiwan'));
  assert(!regions.Asia.names.includes('Cyprus'));
  assert(library.inventory.regions.Asia.includes('Taiwan'));
  assert(library.inventory.regions.Europe.includes('Cyprus'));
  assert(!library.inventory.regions.Europe.includes('Kosovo'));
  assert.equal(new Set(Object.values(regions).filter(r => r !== regions.World && r !== regions.States).flatMap(r => r.names)).size, 197);
  for (const region of Object.keys(regions)) {
    assert(Object.values(shapes(region)).every(shape => shape[0].startsWith('M')));
  }
  const maps = publicGoals(library).filter(g => g.region && g.region !== 'States');
  assert.equal(Object.keys(shapes('States')).length,50);
  const us = describe(get(library,'O070'));
  assert.deepEqual(us.meter, {value:18, max:50});
  assert.equal(us.status, 'In progress');
  assert(us.items.every(name => shapes('States')[name]));
  assert(!regions.States.names.includes('District of Columbia'));
  const world = maps.find(g => g.region === 'World');
  const regional = maps.filter(g => g !== world);
  assert.equal(regional.length,5);
  assert.equal(regional.reduce((n,g) => n + g.meter.max,0),world.meter.max);
  assert.deepEqual(regional.flatMap(g => g.items).sort(),[...world.items].sort());
  for (const g of maps) {
    const borders = shapes(g.region);
    assert.equal(Object.keys(borders).length,g.meter.max);
    assert.equal(g.items.length,g.meter.value);
    for (const name of g.items) assert(borders[name]?.[0],name);
  }
  const attendance = describe(get(library,'N060'));
  assert.equal(attendance.meter, undefined);
  assert.deepEqual(attendance.ladder.map(s => s.step), [50, 100]);
  assert.match(attendance.description, /100 people/);
  assert.deepEqual(describe(get(library,'O076')).meter,{value:2.75,max:3});
});

test('language milestones, dance styles and newly tracked targets stay separate', () => {
  const data = {goals:publicGoals(library)};
  assert.equal(get(data,'N141').ladder.find(s => s.state === 'Next').step,'C1');
  assert.equal(get(data,'N141').languages.French,'B2');
  assert.deepEqual(get(data,'N054').meter,{value:0,max:10000});
  assert.equal(get(data,'O085').ladder.length,5);
  assert.equal(get(data,'O085').contribution,3/5);
  assert.equal(get(data,'O068').ladder.length,0);
  assert.equal(get(data,'O086').tier,'side');
  assert.equal(get(data,'O103').events.length,2);
  assert.equal(get(data,'O037').aliases[0].id,'N135');
  for (const id of ['N046','N057','N135']) assert(!get(data,id));
});

test('partial credit follows the measured fraction or reached steps', () => {
  const data = {goals:publicGoals(library)};
  for (const [id, value] of Object.entries({O001:1,N141:4/5,O080:1/4,N028:62/197,O076:2.75/3,O070:18/50,N054:0})) {
    assert.equal(get(data,id).contribution,value,id);
  }
  const edited = fixture();
  edited.progress.O085.checked = ['Swing'];
  assert.equal(describe(get(edited,'O085'),edited).contribution,1/5);
});

test('personal photos follow the achievement and only its matching timeline event', () => {
  const goals = publicGoals(library);
  assert.equal(get({goals}, 'O108').tier, 'side');
  for (const id of ['O085','O101','O103']) {
    const g = get({goals}, id);
    assert.equal(g.personalPhoto, g.original.image);
  }
  assert.equal(get({goals}, 'O081').personalPhoto, undefined);
  const muscleUp = get({goals}, 'O075');
  assert.equal(muscleUp.personalPhoto, muscleUp.original.image);
  assert.equal(muscleUp.events[0].photo, muscleUp.original.image);
  const eclipse = get({goals}, 'O101');
  assert.equal(eclipse.events.filter(e => e.photo).length, 1);
  assert.equal(eclipse.events.find(e => e.photo).date.slice(0,7), '2024-04');
});

test('a card photo does not replace a dated milestone or create a new event', () => {
  const data = fixture();
  const goal = get(data, 'N075');
  goal.cardPhoto = '/images/library/alternate.webp';
  const g = describe(goal, data);
  assert.equal(g.personalPhoto, goal.cardPhoto);
  assert.equal(g.events.length, 1);
  assert.equal(g.events[0].photo, goal.photo);
  delete goal.photo;
  assert.equal(describe(goal, data).events[0].photo, undefined);
  for (const entry of publicGoals(library)) {
    if (entry.personalPhoto) assert(existsSync('public' + entry.personalPhoto), entry.id);
    for (const event of entry.events) if (event.photo) assert(existsSync('public' + event.photo), entry.id);
  }
});

test('lake interiors are water across the atlas and Michigan has two peninsulas', () => {
  const {world, states} = JSON.parse(readFileSync('src/data/z-list/maps/atlas.json','utf8'));
  // Test the generated SVG rings with the same even-odd rule as the browser.
  function contains([path], lon, lat) {
    const x = lon * 1000;
    const y = -Math.asinh(Math.tan(lat * Math.PI / 180 * .55)) * 180000 / Math.PI / .55;
    let inside = false;
    for (const ring of path.split('Z').filter(Boolean)) {
      const points = ring.slice(1).split(' ').map(pair => pair.split(',').map(Number));
      let [a,b] = points.at(-1);
      for (const [c,d] of points) {
        if ((b > y) !== (d > y) && x < a + (c-a)*(y-b)/(d-b)) inside = !inside;
        [a,b] = [c,d];
      }
    }
    return inside;
  }
  for (const point of [[-87,44],[-88,47.9],[-82.5,44.8],[-81.5,42],[-77.8,43.6]]) {
    for (const region of [states.Michigan, states.Wisconsin, states.Ohio, states['New York'], world.Canada, world['United States']]) {
      assert(!contains(region,...point), 'Expected water at ' + point);
    }
  }
  for (const [country, lon, lat] of [
    ['Tanzania',32.87,-1.26], ['Russia',108.15,53.62], ['Bolivia',-69.31,-15.93],
    ['Switzerland',6.55,46.47], ['New Zealand',175.92,-38.83],
  ]) assert(!contains(world[country],lon,lat), 'Expected lake in ' + country);
  assert(contains(states.Michigan,-87.5,46.3)); // Upper Peninsula
  assert(contains(states.Michigan,-84.55,42.73)); // Lansing
});

test('new collections require an explicit sharedOutings decision', () => {
  const data = fixture();
  const collection = { id: 'new-outings', title: 'New outings' };
  data.collections.push(collection);
  for (const value of [undefined, 'false', null]) {
    collection.sharedOutings = value;
    assert.throws(() => validate(data), /sharedOutings.*new-outings/);
  }
  for (const value of [false, true]) {
    collection.sharedOutings = value;
    validate(data);
  }
});

test('footer invitations follow live goal descriptions, eligibility and project paths', async () => {
  const { footerInvitations } = await import('../src/lib/z-list/invitations.mjs');
  const goal = { id: 'new', type: 'singular', status: 'Open', description: 'Have a picnic at St. James’s Park.' };
  const collections = [{ sharedOutings: true, goals: [goal] }];
  const choices = () => footerInvitations(collections, '/project/');
  assert.deepEqual(choices(), [{ text: 'Anyone for a picnic at St. James’s Park?', href: '/project/z-list/#new' }]);
  goal.description = 'Dance in the rain.';
  goal.status = 'In progress';
  assert.equal(choices()[0].text, 'Shall we dance in the rain?');
  for (const status of ['Completed', 'Paused', 'Retired', 'Needs confirmation']) {
    goal.status = status;
    assert.deepEqual(choices(), []);
  }
  goal.status = 'Open';
  goal.type = 'counter';
  assert.deepEqual(choices(), []);
  goal.type = 'singular';
  collections[0].goals = [];
  assert.deepEqual(choices(), []);
  collections[0].goals.push(goal);
  assert.equal(choices().length, 1);
  collections[0].sharedOutings = false;
  assert.deepEqual(choices(), []);
});
