import goals from '../../data/impossible/goals.json' with { type: 'json' };
import collections from '../../data/impossible/collections.json' with { type: 'json' };
import progress from '../../data/impossible/progress.json' with { type: 'json' };
import inventory from '../../data/impossible/inventory.json' with { type: 'json' };

export const library = { goals, collections, progress, inventory };
export const statuses = ['Open', 'In progress', 'Completed', 'Paused', 'Needs confirmation', 'Retired'];

export function formatDate(date) {
  if (!date) return 'Date unknown';
  if (date.length === 4) return date;
  return new Date(date).toLocaleDateString('en-GB', {
    year: 'numeric', month: 'long', day: date.length > 7 ? 'numeric' : undefined, timeZone: 'UTC',
  });
}

function inventoryFor(id, data) {
  const { regions, theatre, projectZ: z } = data;
  // UN M49 with the two observer states. Regional totals are views of one list.
  switch (id) {
    case 'N028': return { items: Object.values(regions).flat().sort(), target: 195, unit: 'countries' };
    case 'O052': return { items: regions.Americas, target: 35, unit: 'countries' };
    case 'O064': return { items: regions.Asia, target: 48, unit: 'countries' };
    case 'O072': return { items: regions.Europe, target: 44, unit: 'countries' };
    case 'O065': return { items: data.continents, target: 7, unit: 'continents' };
    case 'O070': return { items: data.states, target: 50, unit: 'states' };
    case 'O073': return { items: data.oceans, target: 5, unit: 'oceans' };
    case 'O074': return { count: data.residenceCount, target: 3, unit: 'countries' };
    case 'N037': return { items: data.christmasCities, target: 100, unit: 'cities' };
    case 'O103': return {
      count: theatre.distinctTitles,
      note: `${theatre.attendanceRows} visits, ${theatre.titleVenueCityCombinations} title, venue and city combinations through ${formatDate(theatre.through)}.`,
    };
    case 'N059': return {
      count: z.documentedEvents,
      note: `At least ${z.documentedEvents} events documented through ${formatDate(z.asOf)}, with ${z.goingRSVPs} Going RSVPs across those events. Turnout wasn’t verified.`,
    };
    case 'N060': return { count: z.largestEventGoing };
    default: return {};
  }
}

export function describe(goal, data = library) {
  const { id, status, date, editions } = goal;
  const record = data.progress[id] ?? {};
  const { steps = [], lifts = [], checked, languages = {} } = record;
  const { items, target, unit = record.unit, note, count: total } = inventoryFor(id, data.inventory);
  const count = id === 'O101' ? record.events.length : items?.length ?? total;
  const events = [...(record.events ?? [])];
  if (status === 'Completed') {
    for (const when of editions ?? [date]) events.push({ date: when, label: editions ? 'Attended' : 'Completed' });
  }

  let summary = target ? `${count ?? '?'} / ${target} ${unit}` : count != null ? `${count} ${unit}` : '';
  let reached = count != null ? steps.filter(n => n <= count).length : record.reached ?? 0;
  let provisional = record.provisional ?? 0;
  let bestRatio = 0;
  for (const lift of lifts) {
    const { kg, bodyweight, approximate, date } = lift;
    const ratio = kg / bodyweight;
    const label = `${kg} kg × 1 at ${approximate ? 'about ' : ''}${bodyweight} kg · ${approximate ? '≈' : ''}${ratio.toFixed(2)}×`;
    events.push({ date, label });
    if (ratio > bestRatio) {
      bestRatio = ratio;
      summary = 'Historical best · ' + label;
    }
    const clears = steps.filter(n => n <= ratio).length;
    if (approximate) provisional = Math.max(provisional, clears);
    else reached = Math.max(reached, clears);
  }
  const ladder = steps.map((step, index) => ({
    step, state: (checked ? checked.includes(step) : index < reached) ? 'Reached'
      : index < provisional ? 'Provisional' : 'Open',
  }));
  const next = ladder.find(s => s.state === 'Open');
  if (next && count !== null) next.state = 'Next';
  if (id === 'N059') summary = 'At least ' + summary;
  if (id === 'N060' && count === null) summary = 'Largest event unknown';
  if (id === 'N037' && next) summary = `${count} / ${next.step} cities so far`;
  const recent = events.map(e => e.date).filter(Boolean).sort().at(-1) ?? '';
  return { ...goal, summary, note, items, ladder, languages, unit, events, recent, current: record.current };
}

export function publicLibrary(data = library) {
  const active = data.goals.filter(g => g.status !== 'Retired').map(g => describe(g, data));
  return data.collections.map(c => ({
    ...c, goals: active.filter(g => g.collection === c.id),
    links: active.flatMap(g => (g.aliases ?? []).filter(a => a.collection === c.id && c.id !== g.collection)
      .map(a => ({ ...a, canonical: g.id }))),
  })).filter(c => c.goals.length);
}
