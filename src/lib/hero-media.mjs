// Native sources start during parsing; this controller owns playback lifecycle.
const initialized = new WeakSet();
export function initHeroMedia(doc, win) {
  const hero = doc.querySelector('.hero-back');
  const video = hero?.querySelector('video');
  const toggle = doc.querySelector('.film-toggle');
  const source = hero?.querySelector('source');
  if (!video || !toggle || !source || !video.canPlayType('video/mp4') || initialized.has(video)) return;
  initialized.add(video);

  const portrait = win.matchMedia(source.media);
  const reduce = win.matchMedia('(prefers-reduced-motion: reduce)');
  const controller = new AbortController();
  const { signal } = controller;
  let wanted = !reduce.matches;
  let visible = false;
  // Set both the attributes and live properties before setting a source (including iOS Safari).
  video.defaultMuted = true;
  video.muted = true;
  video.playsInline = true;
  toggle.hidden = false;
  const state = playing => {
    toggle.classList.toggle('playing', playing);
    toggle.setAttribute('aria-label', playing ? 'Pause background video' : 'Play background video');
  };
  const refreshVisibility = () => {
    const rect = hero.getBoundingClientRect();
    visible = rect.bottom > 0 && rect.top < win.innerHeight &&
      rect.right > 0 && rect.left < win.innerWidth;
  };
  const sync = () => {
    if (signal.aborted) return;
    if (!wanted || !visible || doc.hidden) {
      video.autoplay = false;
      video.pause();
      return;
    }
    const url = portrait.matches ? video.dataset.mobileSrc : video.dataset.desktopSrc;
    video.poster = portrait.matches ? video.dataset.mobilePoster : video.dataset.desktopPoster;
    video.autoplay = true;
    video.preload = 'auto';
    // Do not replace an in-flight native request with an identical scripted request.
    const native = !reduce.matches && !video.getAttribute('src') && video.querySelector?.('source') &&
      (!video.currentSrc || video.currentSrc === new URL(url, doc.baseURI).href);
    if (!native && video.getAttribute('src') !== url) video.src = url;
    if (!video.paused) {
      // The inline bootstrap may already have started playback before this module loaded.
      if (video.classList.contains('ready') || video.readyState >= 3) {
        video.classList.add('ready');
        state(true);
      }
      return;
    }
    // Native autoplay plus an explicit attempt. A policy rejection is not a user pause:
    // retry on readiness/visibility, and allow a direct tap in restrictive environments.
    video.play().catch(error => {
      if (error.name !== 'AbortError' && !signal.aborted && video.paused) {
        video.dataset.playError = error.name;
        state(false);
      }
    });
  };
  const refresh = () => {
    refreshVisibility();
    sync();
  };
  const reset = () => {
    video.autoplay = false;
    video.pause();
    video.classList.remove('ready');
    video.removeAttribute('src');
    video.preload = 'none';
    video.load();
    toggle.hidden = false;
    state(false);
    refresh();
  };
  video.addEventListener('playing', () => {
    if (!wanted || !visible || doc.hidden) {
      video.pause();
      return;
    }
    video.classList.add('ready');
    delete video.dataset.playError;
    state(true);
  }, { signal });
  video.addEventListener('pause', () => state(false), { signal });
  video.addEventListener('canplay', sync, { signal });
  video.addEventListener('error', () => {
    video.classList.remove('ready');
    // Keep the manual retry available rather than trapping visitors on the poster.
    state(false);
  }, { signal });
  toggle.addEventListener('click', () => {
    wanted = video.paused;
    if (wanted && video.error) video.load();
    refresh();
  }, { signal });
  portrait.addEventListener('change', reset, { signal });
  reduce.addEventListener('change', () => {
    wanted = !reduce.matches;
    reset();
  }, { signal });
  doc.addEventListener('visibilitychange', refresh, { signal });
  win.addEventListener('pageshow', refresh, { signal });
  let observer;
  if ('IntersectionObserver' in win) {
    observer = new win.IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      sync();
    });
    observer.observe(hero);
  } else {
    win.addEventListener('scroll', refresh, { signal, passive: true });
    win.addEventListener('resize', refresh, { signal, passive: true });
  }
  doc.addEventListener('astro:before-swap', () => {
    observer?.disconnect();
    initialized.delete(video);
    controller.abort();
    video.autoplay = false;
    video.pause();
  }, { once: true, signal });
  if (new URLSearchParams(win.location?.search ?? '').get('hero-debug') === '1') {
    const panel = doc.createElement('pre');
    panel.style.cssText = 'position:fixed;z-index:100;left:8px;right:8px;bottom:8px;max-width:580px;padding:12px;background:#111e;color:white;font:12px/1.4 monospace;white-space:pre-wrap;pointer-events:none';
    doc.body.append(panel);
    const report = () => {
      const rect = video.getBoundingClientRect();
      panel.textContent = JSON.stringify({ source: video.currentSrc?.split('/').pop() || '(none)', paused: video.paused,
        time: Number(video.currentTime.toFixed(2)), readyState: video.readyState, networkState: video.networkState,
        muted: video.muted, autoplay: video.autoplay, visible, hidden: doc.hidden, reducedMotion: reduce.matches,
        size: [Math.round(rect.width), Math.round(rect.height)],
        playbackError: video.dataset.playError || video.error?.message || null }, null, 2);
    };
    report();
    const timer = win.setInterval(report, 500);
    signal.addEventListener('abort', () => { win.clearInterval(timer); panel.remove(); }, {once:true});
  }
  // No need to wait for the observer or a user gesture to start an above-the-fold video.
  refresh();
}
