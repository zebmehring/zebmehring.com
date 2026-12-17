import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';

const gallery = JSON.parse(readFileSync(new URL('../src/data/life-lately.json', import.meta.url), 'utf8'));
const expected = [['travel', 'Travel & discoveries'], ['people', 'People & occasions'], ['pursuits', 'A life beyond work']];
test('Life Lately has exactly three distinct editorial slots and Instagram posts', () => {
  assert.deepEqual(gallery.map(({slot,caption})=>[slot,caption]),expected);
  assert.equal(new Set(gallery.map(x=>x.src)).size,3);
  assert.equal(new Set(gallery.map(x=>x.href)).size,3);
});
test('Selected images are local optimized WebP assets with valid metadata',()=>{
  for (const item of gallery) {
    assert.match(item.src,/^\/images\/(?:library|life-lately)\/[a-f0-9]{20}\.webp$/);
    assert.match(item.href,/^https:\/\/www\.instagram\.com\/(?:p|reel)\/[A-Za-z0-9_-]+\/$/);
    assert.ok(typeof item.alt === 'string' && item.alt.trim().length >= 5 && item.alt.length <= 240);
    assert.ok(Number.isInteger(item.width) && item.width > 0 && item.width <= 1280);
    assert.ok(Number.isInteger(item.height) && item.height > 0 && item.height <= 1280);
    if (item.publishedAt !== undefined) assert.ok(Number.isFinite(Date.parse(item.publishedAt)));
    const bytes=readFileSync(new URL('../public'+item.src,import.meta.url));
    assert.equal(bytes.toString('ascii',0,4),'RIFF');
    assert.equal(bytes.toString('ascii',8,12),'WEBP');
    assert.ok(bytes.length <= 600_000, 'Photo exceeds 600 kB: '+item.src);
    if (item.src.startsWith('/images/life-lately/')) assert.equal(item.src.split('/').pop(),createHash('sha256').update(bytes).digest('hex').slice(0,20)+'.webp');
    // Keep the public manifest strictly display-only.
    assert.ok(Object.keys(item).every(k=>['slot','caption','src','href','alt','width','height','publishedAt'].includes(k)));
  }
});
