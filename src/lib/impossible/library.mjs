import { contribution } from './completion.mjs';
import { byTitle, compareEntries, compareEvents, groupOrder } from './order.mjs';
import goals from '../../data/impossible/goals.json' with { type: 'json' };
import collections from '../../data/impossible/collections.json' with { type: 'json' };
import progress from '../../data/impossible/progress.json' with { type: 'json' };
import inventory from '../../data/impossible/inventory.json' with { type: 'json' };

export const library = { goals, collections, progress, inventory };
export const statuses = ['Open', 'In progress', 'Completed', 'Paused', 'Needs confirmation', 'Retired'];

export function formatDate(date) {
  if (!date) return '';
  if (date.length === 4) return date;
  return new Date(date).toLocaleDateString('en-GB', {
    year: 'numeric', month: 'long', day: date.length > 7 ? 'numeric' : undefined, timeZone: 'UTC',
  });
}

function inventoryFor(id, data) {
  const { regions, theatre, projectZ: z } = data;
  // UN M49 with the two observer states. Regional totals are views of one list.
  switch (id) {
    case 'N028': return { items: Object.values(regions).flat(), target: 195, unit: 'countries', region: 'World' };
    case 'O052': return { items: regions.Americas, target: 35, unit: 'countries', region: 'Americas' };
    case 'O064': return { items: regions.Asia, target: 48, unit: 'countries', region: 'Asia' };
    case 'O072': return { items: regions.Europe, target: 44, unit: 'countries', region: 'Europe' };
    case 'N117': return { items: regions.Africa, target: 54, unit: 'countries', region: 'Africa' };
    case 'N118': return { items: regions.Oceania, target: 14, unit: 'countries', region: 'Oceania' };
    case 'O065': return { items: data.continents, target: 7, unit: 'continents' };
    case 'O070': return { items: data.states, target: 50, unit: 'states', region: 'States' };
    case 'O073': return { items: data.oceans, target: 5, unit: 'oceans' };
    case 'O074': return { count: data.residenceCount, target: 3, unit: 'countries' };
    case 'N037': return { items: data.christmasCities, target: 100, unit: 'cities' };
    case 'O103': return {
      count: theatre.distinctTitles,
      note: `${theatre.attendanceRows} visits, counting each title once.`,
    };
    case 'N059': return {
      count: z.documentedEvents,
      note: `${z.goingRSVPs} “Going” RSVPs across ${z.documentedEvents} events as of ${formatDate(z.asOf)}.`,
    };
    case 'N060': return { count: z.largestEventGoing };
    default: return {};
  }
}

export function describe(goal, data = library) {
  const { id, status, date, editions } = goal;
  const record = data.progress[id] ?? {};
  const { steps = [], lifts = [], checked, languages = {} } = record;
  const { items, target, region, unit = record.unit, note, count: total } = inventoryFor(id, data.inventory);
  const count = id === 'O101' ? record.events.length : items?.length ?? total;
  // Source progress records stay available for photos and scoring, not public dates.
  const completions = status === 'Completed' ? (editions ?? [date]).map(when => ({
    date: when, label: editions ? 'Attended' : goal.completionLabel ?? 'Completed',
    ...(goal.photo && when === date && { photo: goal.photo }),
  })).sort(compareEvents) : [];
  const events = [...(record.events ?? []), ...completions];
  let summary = '';
  let reached = count != null ? steps.filter(n => n <= count).length : record.reached ?? 0;
  let bestRatio = 0;
  for (const lift of lifts) {
    const { kg, bodyweight, date } = lift;
    const ratio = kg / bodyweight;
    const label = `${kg} kg × 1 at ${bodyweight} kg · ${Number(ratio.toFixed(2))}× bodyweight`;
    events.push({ date, label, lift: true, ...(lift.photo && { photo: lift.photo }) });
    if (ratio > bestRatio) {
      bestRatio = ratio;
      summary = 'Personal best · ' + label;
    }
    const clears = steps.filter(n => n <= ratio).length;
    reached = Math.max(reached, clears);
  }
  const ladder = steps.map((step, index) => ({
    step, state: (checked ? checked.includes(step) : index < reached) ? 'Reached'
      : 'Open',
  }));
  const next = ladder.find(s => s.state === 'Open');
  if (next && !checked && count !== null) next.state = 'Next';
  const max = target ?? (steps.every(Number.isFinite) ? steps.at(-1) : undefined);
  const value = lifts.length ? bestRatio : count ?? steps[reached - 1];
  const format = n => n.toLocaleString('en-US', {maximumFractionDigits: 3});
  let meter = max && Number.isFinite(value) ? { value, max } : undefined;
  if (meter && !lifts.length) summary = `${format(value)} / ${format(max)} ${unit}`;
  if (!meter && max && count !== null && steps.length) {
    meter = { value: 0, max };
    summary = `Target · ${format(max)} ${unit}`;
  }
  if (id === 'O079' && reached) {
    const distances = [5, 10, 21.0975, 42.195];
    meter = { value: distances[reached - 1], max: distances.at(-1) };
    summary = `${meter.value} / ${meter.max} km`;
  }
  events.sort(compareEvents);
  // Only a dated original documents a personal achievement. Undated originals can be stock.
  const originalPhoto = goal.original?.date ? goal.original.image : undefined;
  const history = events.map(event => {
    const photo = event.photo ?? (event.date && event.date === date ? goal.photo : undefined)
      ?? (originalPhoto && event.date?.startsWith(goal.original.date) ? originalPhoto : undefined);
    return photo ? { ...event, photo } : event;
  });
  const personalPhoto = goal.cardPhoto ?? goal.photo ?? history.find(event => event.photo)?.photo ?? originalPhoto;
  const recent = completions[0]?.date ?? '';
  return {
    ...goal, contribution: contribution({status, meter, ladder}), summary, note, meter, independent: !!checked, region, items: items?.toSorted(byTitle), ladder, languages, unit,
    events: history, completions, personalPhoto, recent, active: status === 'In progress', current: record.current,
  };
}

export function publicLibrary(data = library) {
  const active = data.goals.filter(g => g.status !== 'Retired').map(g => describe(g, data));
  return data.collections.map(c => {
    const members = active.filter(g => g.collection === c.id).sort((a,b) => compareEntries(a,b));
    const main = members.filter(g => g.tier === 'main');
    return { ...c, ...groupOrder(c.id, c.title, main.length ? main : members), goals: members };
  }).filter(c => c.goals.length).sort((a,b) => compareEntries(a,b));
}
