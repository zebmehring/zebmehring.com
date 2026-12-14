const collator = new Intl.Collator('en', { sensitivity: 'base', numeric: true });
const sortTitle = title => title.replace(/^the\s+/i, '');
export const byTitle = (a,b) => collator.compare(sortTitle(a),sortTitle(b)) || collator.compare(a,b);

// ISO dates sort at their recorded precision. Missing dates always follow dated entries.
export function compareEntries(a, b, mode = 'title') {
  if (mode === 'active' && a.active !== b.active) return Number(b.active) - Number(a.active);
  if (mode === 'recent' || mode === 'active') {
    const newest = (b.recent ?? '').localeCompare(a.recent ?? '');
    if (newest) return newest;
  }
  return byTitle(a.title, b.title) || byTitle(a.id, b.id);
}

export function groupOrder(id, title, members) {
  return {
    id, title,
    active: members.some(m => m.active),
    recent: members.reduce((latest, m) => m.recent > latest ? m.recent : latest, ''),
  };
}

export function compareEvents(a, b) {
  return compareEntries(
    { recent: a.date, title: a.goal?.title ?? a.label, id: a.goal?.id ?? '' },
    { recent: b.date, title: b.goal?.title ?? b.label, id: b.goal?.id ?? '' },
    'recent',
  ) || byTitle(a.label, b.label);
}
