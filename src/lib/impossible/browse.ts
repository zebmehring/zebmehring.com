const root = document.querySelector<HTMLElement>('.impossible')!;
const form = root.querySelector('form')!;
const field = (name: string) => form.elements.namedItem(name) as HTMLInputElement | HTMLSelectElement;
const side = field('side') as HTMLInputElement;
const modes = [...form.querySelectorAll<HTMLButtonElement>('[data-mode]')];
const albums = [...root.querySelectorAll<HTMLDetailsElement>('.album')];
const quests = [...root.querySelectorAll<HTMLDetailsElement>('.quest')];
const categories = [...root.querySelectorAll<HTMLElement>('.category')];
const panels = ['catalog','timeline','calendar'].map(id => document.getElementById(id)!);
const filters = document.getElementById('filters')!;
const toggle = form.querySelector<HTMLButtonElement>('.filter-toggle')!;
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const names = ['q', 'category', 'status', 'collection', 'sort', 'year'];
const normalize = (s: string) => s.normalize('NFD').replace(/\p{M}/gu,'').toLowerCase();
const byId = new Map(quests.map(q => [q.id, q]));
const matches = new Map(quests.map(q => {
  const parent = q.closest<HTMLElement>('.album')!;
  return [q, normalize([q.dataset.search, parent.dataset.title, parent.closest<HTMLElement>('.category')!.dataset.category].join(' '))];
}));
let mode = 'grid';

function showFilters(open: boolean) {
  toggle.setAttribute('aria-expanded', String(open));
  filters.hidden = !open;
}

function readUrl() {
  const params = new URLSearchParams(location.search);
  mode = modes.find(b => b.dataset.mode === params.get('view'))?.dataset.mode ?? 'grid';
  for (const name of names) field(name).value = params.get(name) ?? '';
  side.checked = params.has('side');
  showFilters(names.slice(1).some(name => field(name).value));
}

function saveUrl(hash = '') {
  const url = new URL(location.href);
  url.hash = hash;
  for (const [key,value] of [...names.map(name => [name,field(name).value]),
    ['view', mode === 'grid' ? '' : mode], ['side', side.checked ? '1' : '']]) {
    if (value) url.searchParams.set(key, value);
    else url.searchParams.delete(key);
  }
  history.replaceState(null, '', url);
}

function render() {
  const [query, category, status, collection, sort, year] = names.map(name => field(name).value);
  const words = normalize(query).trim().split(/\s+/);
  const inCatalog = mode === 'grid' || mode === 'list';
  const filtering = !!(query || status || year || collection);
  const changedMode = mode !== root.dataset.view;
  root.dataset.view = mode;
  root.classList.toggle('browsing', mode === 'grid' && !filtering);
  for (const button of modes) button.setAttribute('aria-pressed', String(mode === button.dataset.mode));
  panels.forEach(panel => panel.hidden = panel.id !== (inCatalog ? 'catalog' : mode));
  field('sort').parentElement!.hidden = !inCatalog;

  const found = new Set<string>();
  const ranking = new Map<HTMLElement, { recent:string, active:boolean }>();
  for (const album of albums) {
    // In the unfiltered grid one open panel sits beneath its row of covers.
    if (mode === 'grid' && !filtering) album.name = album.closest<HTMLElement>('.category')!.dataset.category!;
    else album.removeAttribute('name');
    const inScope = (!category || album.closest<HTMLElement>('.category')!.dataset.category === category)
      && (!collection || album.id === collection);
    const children = [...album.querySelectorAll<HTMLDetailsElement>('.quest')];
    const visible = children.filter(q => {
      const d = q.dataset;
      q.hidden = !inScope || (!side.checked && d.tier === 'side')
        || !!status && (status === 'remaining' ? d.status === 'Completed' : status !== d.status)
        || !!year && !d.years!.split(' ').includes(year)
        || !words.every(w => matches.get(q)!.includes(w));
      if (!q.hidden) found.add(q.id);
      ranking.set(q, { recent:d.recent!, active:d.status === 'In progress' });
      return !q.hidden;
    });
    album.hidden = !visible.length;
    const complete = visible.filter(q => q.dataset.status === 'Completed').length;
    album.querySelector('.tally')!.textContent = `${visible.length} goal${visible.length === 1 ? '' : 's'} · ${complete} completed`;
    ranking.set(album, {
      recent:visible.map(q => q.dataset.recent!).sort().at(-1) ?? '',
      active:visible.some(q => q.dataset.status === 'In progress'),
    });
    if (changedMode || filtering || album.dataset.filtered) album.open = mode === 'list' || filtering;
    album.dataset.filtered = filtering ? 'true' : '';
    for (const link of album.querySelectorAll<HTMLElement>('.linked')) link.hidden = filtering;
  }
  function rank(items: HTMLElement[]) {
    const ordered = [...items].sort((a,b) => {
      const left = ranking.get(a)!, right = ranking.get(b)!;
      if (sort === 'title') return a.dataset.title!.localeCompare(b.dataset.title!);
      if (sort === 'active') return Number(right.active) - Number(left.active);
      if (sort === 'recent') return right.recent.localeCompare(left.recent);
      return 0;
    });
    // Match keyboard navigation to visual order, including after resetting the sort.
    if (ordered.some((item, index) => item.parentElement!.children[index] !== item)) {
      for (const item of ordered) item.parentElement!.append(item);
    }
  }
  for (const group of categories) {
    const cards = albums.filter(c => group.contains(c));
    group.hidden = cards.every(c => c.hidden);
    rank(cards);
    for (const card of cards) rank(quests.filter(q => card.contains(q)));
  }

  const total = (n: number, noun: string) => `${n} ${noun}${n === 1 ? '' : 's'}`;
  let message = total(albums.filter(c => !c.hidden).length, 'collection') + ' · ' + total(found.size, 'goal');
  if (!inCatalog) {
    const rows = [...document.querySelectorAll<HTMLElement>(`#${mode} [data-id]`)];
    const shown = rows.filter(row => {
      row.hidden = !found.has(row.dataset.id!) || !!(year && row.dataset.year && year !== row.dataset.year);
      return !row.hidden;
    });
    for (const period of root.querySelectorAll<HTMLElement>('#'+mode+' .period')) {
      period.hidden = !period.querySelector('a:not([hidden])');
    }
    const done = shown.filter(row => byId.get(row.dataset.id!)?.dataset.status === 'Completed').length;
    message = mode === 'calendar' ? `${total(shown.length, 'festival')} · ${done} completed` : total(shown.length, 'milestone');
  }
  form.querySelector('output')!.textContent = message;
  document.getElementById('nothing')!.hidden = !message.startsWith('0 ');
}

function update() {
  saveUrl();
  if (!reduced.matches && document.startViewTransition && mode === 'grid' && root.dataset.view === 'grid') {
    document.startViewTransition(render);
  } else render();
}

function followLink() {
  const target = document.getElementById(location.hash.slice(1));
  const quest = target?.closest<HTMLDetailsElement>('.quest');
  const album = target?.closest<HTMLDetailsElement>('.album');
  if (!album) return;
  if (album.hidden || quest?.hidden) {
    for (const name of names) field(name).value = '';
    if (quest?.dataset.tier === 'side' || album.id === 'playful') side.checked = true;
  }
  if (mode !== 'list') mode = 'grid';
  render();
  album.open = true;
  if (quest) quest.open = true;
  saveUrl(location.hash);
  const summary = (quest ?? album).querySelector('summary')!;
  summary.focus({preventScroll:true});
  summary.scrollIntoView({block:'start'});
}

for (const album of albums) album.style.viewTransitionName = 'album-' + album.id;
toggle.addEventListener('click', () => showFilters(filters.hidden));
form.addEventListener('submit', event => event.preventDefault());
form.addEventListener('reset', () => requestAnimationFrame(update));
form.addEventListener('input', event => {
  if (event.target === field('collection') && field('collection').value === 'playful') side.checked = true;
  update();
});
for (const button of modes) button.addEventListener('click', () => {
  mode = button.dataset.mode!;
  update();
});
window.addEventListener('popstate', () => {
  readUrl();
  render();
});
window.addEventListener('hashchange', followLink);
root.addEventListener('click', e => {
  const anchor = (e.target as Element).closest('a');
  if (anchor?.hash && anchor.hash === location.hash) {
    e.preventDefault();
    followLink();
  }
});
root.classList.add('enhanced');
form.hidden = false;
readUrl();
render();
followLink();
