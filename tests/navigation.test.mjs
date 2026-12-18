import test from 'node:test';
import assert from 'node:assert/strict';
import { externalLinkAttrs, scrollToIntro, saveHomeScroll } from '../src/lib/navigation.mjs';

test('external web links open securely in a new tab; internal routes and non-web schemes do not', () => {
  for (const href of ['https://www.instagram.com/project.zeb/', 'http://example.com', '//photos.app.goo.gl/xyz', 'https://thirty.zebmehring.com/']) {
    assert.deepEqual(externalLinkAttrs(href), { target: '_blank', rel: 'noopener noreferrer' });
  }
  for (const href of ['/', '/about/', '#N001', 'https://www.zebmehring.com/z-list/', 'https://zebmehring.com/', 'mailto:a@example.com', 'tel:123', '/videos/hero-mobile.mp4']) {
    assert.deepEqual(externalLinkAttrs(href), {}, href);
  }
});

test('the down arrow scrolls without creating a fragment or history entry', () => {
  const seen = [];
  const event = { button: 0, preventDefault: () => seen.push('prevented') };
  const doc = { getElementById: id => {
    assert.equal(id, 'about');
    return { focus: opts => seen.push(opts), scrollIntoView: opts => seen.push(opts) };
  }};
  const win = { location: { hash: '' }, history: { replaceState: () => assert.fail('unexpected history write') } };
  scrollToIntro(event, doc, win);
  assert.deepEqual(seen, ['prevented', { preventScroll: true }, { block: 'start' }]);
  scrollToIntro({ ...event, ctrlKey: true }, doc, win);
  assert.equal(seen.length, 3);
});

test('old arrow hashes are cleared without losing the existing history state', () => {
  const state = { index: 1, scrollY: 718 };
  const doc = { getElementById: () => ({ focus() {}, scrollIntoView() {} }) };
  const win = { location: { hash: '#about', pathname: '/', search: '?foo=bar' },
    history: { state, replaceState: (...args) => assert.deepEqual(args, [state, '', '/?foo=bar']) } };
  scrollToIntro({ button: 0, preventDefault() {} }, doc, win);
});

test('home reload saves the actual last scroll coordinates but preserves route history metadata', () => {
  const state = { index: 2, scrollX: 0, scrollY: 700, other: 'keep' };
  const doc = { documentElement: { classList: { contains: name => name === 'homepage' } } };
  let saved;
  const win = { scrollX: 0, scrollY: 1425, history: { state, replaceState: newState => { saved = newState; } } };
  saveHomeScroll(doc, win);
  assert.deepEqual(saved, { ...state, scrollY: 1425 });
});
