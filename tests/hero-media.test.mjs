import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { initHeroMedia } from '../src/lib/hero-media.mjs';

function fixture({ portrait = true, reduced = false, visible = true, blocked = false, observer = true, bootstrap = false } = {}) {
  class Element extends EventTarget {
    attrs = new Map();
    classes = new Set();
    classList = {
      add: key => this.classes.add(key),
      contains: key => this.classes.has(key),
      remove: key => this.classes.delete(key),
      toggle: (key, on) => on ? this.classes.add(key) : this.classes.delete(key),
    };
    setAttribute(key, value) { this.attrs.set(key, value); }
    getAttribute(key) { return this.attrs.get(key) ?? null; }
    removeAttribute(key) { this.attrs.delete(key); }
  }
  const video = new Element();
  Object.assign(video, {
    paused: true, attempts: 0, blocked, preload: 'none',
    dataset: { mobileSrc: '/videos/hero-mobile.mp4?v=2', desktopSrc: '/videos/hero-desktop.mp4',
      mobilePoster: '/videos/hero-mobile-poster.webp', desktopPoster: '/videos/hero-desktop-poster.webp' },
    canPlayType: () => 'probably',
    play() {
      this.attempts++;
      if (this.blocked) return Promise.reject(new DOMException('Autoplay blocked', 'NotAllowedError'));
      this.paused = false;
      this.dispatchEvent(new Event('playing'));
      return Promise.resolve();
    },
    pause() { this.paused = true; this.dispatchEvent(new Event('pause')); },
    load() { this.paused = true; },
  });
  Object.defineProperty(video, 'src', { set(url) { this.setAttribute('src', url); } });
  const toggle = new Element();
  const hero = new Element();
  hero.getBoundingClientRect = () => ({ top: visible ? 0 : 900, bottom: visible ? 750 : 1650, left: 0, right: 400 });
  const source = { media: '(max-aspect-ratio: 9/10)' };
  hero.querySelector = selector => selector === 'video' ? video : source;
  const doc = new EventTarget();
  doc.hidden = false;
  doc.baseURI = 'https://www.zebmehring.com/';
  doc.querySelector = selector => selector === '.hero-back' ? hero : toggle;
  const win = new EventTarget();
  win.innerHeight = 800;
  win.innerWidth = 400;
  const mq = Object.assign(new EventTarget(), { matches: portrait });
  const motion = Object.assign(new EventTarget(), { matches: reduced });
  win.matchMedia = query => query === source.media ? mq : motion;
  let observe;
  if (observer) win.IntersectionObserver = class {
    constructor(cb) { observe = value => cb([{isIntersecting: value}]); }
    observe() {}
    disconnect() {}
  };
  if (bootstrap) {
    // Execute the actual parser-time script before initializing the bundled controller.
    const markup = readFileSync(new URL('../src/components/home/HeroMedia.astro', import.meta.url), 'utf8');
    const script = markup.match(/<script is:inline data-astro-rerun>([\s\S]*?)<\/script>/)[1];
    // Simulate the browser's parser-selected native source, not a JS src attribute.
    video.querySelector = selector => selector === 'source' ? {} : null;
    if (!reduced && visible) video.currentSrc = new URL(portrait ? video.dataset.mobileSrc : video.dataset.desktopSrc, doc.baseURI).href;
    doc.currentScript = { parentElement: hero };
    runInNewContext(script, {document: doc, matchMedia: win.matchMedia, innerHeight: 800, innerWidth: 400});
  }
  const initialAttempts = video.attempts;
  const initialSource = video.currentSrc || video.getAttribute('src');
  initHeroMedia(doc, win);
  return {video, toggle, doc, win, mq, motion, initialAttempts, initialSource, intersect: value => { visible = value; observe?.(value); }};
}

test('portrait hero requests muted inline playback on initialization without waiting for intersection', () => {
  const {video, toggle} = fixture();
  assert.equal(video.getAttribute('src'), '/videos/hero-mobile.mp4?v=2');
  assert.notEqual(video.autoplay, true);
  assert.equal(video.defaultMuted, true);
  assert.equal(video.muted, true);
  assert.equal(video.playsInline, true);
  assert.equal(video.attempts, 1);
  assert.equal(video.paused, false);
  assert.equal(video.classes.has('ready'), true);
  assert.equal(toggle.getAttribute('aria-label'), 'Pause background video');
});
test('landscape and browsers without IntersectionObserver play on load too', () => {
  const { video } = fixture({portrait:false, observer:false});
  assert.equal(video.getAttribute('src'), '/videos/hero-desktop.mp4');
  assert.equal(video.paused, false);
});
test('reduced motion and offscreen hero do not fetch a video until requested or visible', () => {
  const reduced = fixture({reduced:true});
  assert.equal(reduced.video.getAttribute('src'), null);
  assert.equal(reduced.video.attempts, 0);
  reduced.toggle.dispatchEvent(new Event('click'));
  assert.equal(reduced.video.paused, false);
  const offscreen = fixture({visible:false});
  assert.equal(offscreen.video.getAttribute('src'), null);
  offscreen.intersect(true);
  assert.equal(offscreen.video.paused, false);
});
test('autoplay rejection retains a usable manual control and retries on readiness', async () => {
  const {video, toggle} = fixture({blocked:true});
  await Promise.resolve();
  assert.equal(toggle.hidden, false);
  assert.equal(video.classes.has('ready'), false);
  assert.equal(video.dataset.playError, 'NotAllowedError');
  video.blocked = false;
  video.dispatchEvent(new Event('canplay'));
  assert.equal(video.paused, false);
  assert.equal(video.classes.has('ready'), true);
});
test('manual pause is respected on reentry; responsive source changes and navigation cleanup work', () => {
  const {video, toggle, doc, mq, intersect} = fixture();
  toggle.dispatchEvent(new Event('click'));
  assert.equal(video.classes.has('ready'), false);
  assert.notEqual(video.autoplay, true);
  intersect(false);
  intersect(true);
  assert.equal(video.paused, true);
  toggle.dispatchEvent(new Event('click'));
  mq.matches = false;
  mq.dispatchEvent(new Event('change'));
  assert.equal(video.getAttribute('src'), '/videos/hero-desktop.mp4');
  assert.equal(video.paused, false);
  doc.dispatchEvent(new Event('astro:before-swap'));
  assert.equal(video.paused, true);
  assert.notEqual(video.autoplay, true);
  const attempts = video.attempts;
  intersect(true);
  assert.equal(video.attempts, attempts);
});

test('parser-time bootstrap starts mobile playback before the controller and is adopted without restarting', () => {
  const result = fixture({bootstrap:true});
  const {video, toggle, doc, win} = result;
  assert.equal(result.initialAttempts, 1);
  assert.equal(result.initialSource, 'https://www.zebmehring.com/videos/hero-mobile.mp4?v=2');
  assert.equal(video.getAttribute('src'), null, 'controller must not replace the native source');
  assert.equal(video.poster, '/videos/hero-mobile-poster.webp');
  assert.equal(video.attempts, 1);
  assert.equal(video.classes.has('ready'), true);
  assert.equal(toggle.getAttribute('aria-label'), 'Pause background video');
  initHeroMedia(doc, win);
  assert.equal(video.attempts, 1);
});
test('parser-time bootstrap skips reduced motion and offscreen heroes', () => {
  for (const opts of [{reduced:true}, {visible:false}]) {
    const result = fixture({bootstrap:true, ...opts});
    assert.equal(result.initialSource, null);
    assert.equal(result.initialAttempts, 0);
  }
});

test('hero-first intro releases on playback or a bounded timeout and skips reduced motion / restored scroll', () => {
  const markup = readFileSync(new URL('../src/pages/index.astro', import.meta.url), 'utf8');
  const script = markup.match(/<script is:inline data-astro-rerun>([\s\S]*?)<\/script>/)[1];
  function run({ reduced = false, scroll = 0 } = {}) {
    const document = new EventTarget();
    document.documentElement = { dataset: {}, classList: { contains: name => name === 'homepage' } };
    let fire;
    runInNewContext(script, {
      document, matchMedia: () => ({ matches: reduced }), location: { hash: '' },
      history: { state: { scrollY: scroll } }, scrollY: scroll, clearTimeout() {},
      setTimeout(fn, delay) { assert.equal(delay, 1200); fire = fn; return 1; },
    });
    return { document, root: document.documentElement, expire: () => fire?.() };
  }
  const first = run();
  assert.equal(first.root.dataset.heroIntro, 'waiting');
  const playing = new Event('playing');
  // The event target is a video in the browser; the captured listener identifies it.
  Object.defineProperty(playing, 'target', { value: { matches: selector => selector === '.hero-back video' } });
  first.document.dispatchEvent(playing);
  assert.equal(first.root.dataset.heroIntro, 'ready');
  const fallback = run();
  fallback.expire();
  assert.equal(fallback.root.dataset.heroIntro, 'ready');
  const interactive = run();
  interactive.document.dispatchEvent(new Event('pointerdown'));
  assert.equal(interactive.root.dataset.heroIntro, 'ready');
  assert.equal(run({reduced:true}).root.dataset.heroIntro, undefined);
  assert.equal(run({scroll:500}).root.dataset.heroIntro, undefined);
});

test('native video sources exist in the HTML before scripts; the fallback picture is behind the video', () => {
  const markup = readFileSync(new URL('../src/components/home/HeroMedia.astro', import.meta.url), 'utf8');
  const video = markup.match(/<video[\s\S]*?<\/video>/)[0];
  for (const attr of ['muted','loop','playsinline','preload="auto"']) assert(video.includes(attr));
  assert.match(video, /<source src="\/videos\/hero-mobile.mp4\?v=2" media="\(max-aspect-ratio: 9\/10\) and \(prefers-reduced-motion: no-preference\)"/);
  assert.match(video, /<source src="\/videos\/hero-desktop.mp4" media="\(prefers-reduced-motion: no-preference\)"/);
  assert(markup.indexOf('</picture>') < markup.indexOf('<video'));
  assert.doesNotMatch(video, /\b(?:autoplay|controls)(?:\s|=|>)/);
  assert.match(markup, /video \{ opacity: 0; pointer-events: none;/);
  assert.match(markup, /video\.ready \{ opacity: 1; \}/);
});

test('blocked parser-time playback keeps the poster visible; one explicit tap starts the film', async () => {
  const {video, toggle} = fixture({bootstrap:true, blocked:true});
  await Promise.resolve();
  assert.equal(video.classes.has('ready'), false);
  assert.equal(video.dataset.playError, 'NotAllowedError');
  assert.equal(toggle.hidden, false);
  video.blocked = false;
  toggle.dispatchEvent(new Event('click'));
  assert.equal(video.classes.has('ready'), true);
  assert.equal(video.paused, false);
  assert.equal(video.dataset.playError, undefined);
  video.pause();
  assert.equal(video.classes.has('ready'), false);
});
