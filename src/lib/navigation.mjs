// Treat the site's canonical and apex hosts as internal; leave non-web schemes alone.
export function externalLinkAttrs(href) {
  if (!href) return {};
  try {
    const url = new URL(href, 'https://www.zebmehring.com');
    if (['http:', 'https:'].includes(url.protocol) &&
        !['zebmehring.com', 'www.zebmehring.com'].includes(url.hostname)) {
      return { target: '_blank', rel: 'noopener noreferrer' };
    }
  } catch {
    // An invalid URL is not an external link.
  }
  return {};
}

// Keep the href for native/no-JS fallback, but normal activation is scroll-only.
export function scrollToIntro(event, doc, win) {
  if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey ||
      event.shiftKey || event.altKey) return;
  const intro = doc.getElementById('about');
  if (!intro) return;
  event.preventDefault();
  // Clear the fragment left by the old down-arrow behavior, if present.
  if (win.location.hash === '#about') {
    win.history.replaceState(win.history.state, '', win.location.pathname + win.location.search);
  }
  intro.focus({ preventScroll: true });
  intro.scrollIntoView({ block: 'start' });
}

// The Astro router saves positions on scrollend. Capture the actual position when
// leaving/hiding the home document too, including a mobile reload during a scroll.
export function saveHomeScroll(doc, win) {
  if (!doc.documentElement.classList.contains('homepage')) return;
  const state = win.history.state;
  if (!state || !Number.isInteger(state.index)) return;
  if (state.scrollX === win.scrollX && state.scrollY === win.scrollY) return;
  win.history.replaceState({ ...state, scrollX: win.scrollX, scrollY: win.scrollY }, '');
}
