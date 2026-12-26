import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { canPlayHls, muxHlsUrl } from '../../src/lib/muxPlayback.js';
const read = (name) => readFileSync(name, 'utf8');
const inline = read('src/components/vibes/feed/MuxHlsVideo.jsx');
const select = read('src/components/vibes/feed/MuxFeedVideo.jsx');

test('uses native HLS, actual HLS.js support, or manual fallback', () => {
  assert.equal(canPlayHls({ nativeHls: true, hlsJs: false }), true);
  assert.equal(canPlayHls({ nativeHls: false, hlsJs: true }), true);
  assert.equal(canPlayHls({ nativeHls: false, hlsJs: false }), false);
  assert.equal(canPlayHls(), false);
});
test('playback source is validated and never synthesized from invalid IDs', () => {
  assert.equal(muxHlsUrl('invalid/id'), null);
  assert.equal(muxHlsUrl('example_video_123'), 'https://stream.mux.com/example_video_123.m3u8');
  assert.match(select, /if \(!muxHlsUrl\(props.playbackId\)\)/);
  assert.match(select, /key=\{props.playbackId\}/);
});
test('waits for actual video readiness before attempting inline playback', () => {
  assert.match(inline, /if \(!ready\) return;\s*const started = el.play\(\)/);
  assert.match(inline, /onCanPlay=\{\(\) => setReady\(true\)\}/);
  assert.doesNotMatch(inline, /MANIFEST_PARSED.*setReady/);
});
test('fatal errors, timeout and retries release the old HLS instance', () => {
  assert.match(inline, /if \(disposed \|\| !data\?\.fatal\) return/);
  assert.match(inline, /if \(instance\) instance.destroy\(\)/);
  assert.match(inline, /\[src, attempt, failed\]/);
  assert.match(inline, /setReady\(false\); setNeedsTap\(false\); setPaused\(false\); setFailed\(false\); setAttempt/);
  assert.match(inline, /Try alternate player/);
});
test('fallback uses same ID, provider controls and does not load offscreen', () => {
  assert.match(select, /if \(playing === false && !interactive\) return null/);
  assert.match(select, /<MuxPlayerEmbed playbackId=\{playbackId\} playing=\{playing\} onInteract=\{onInteract\} interactive/);
  assert.match(select, /setAlternate\(false\)/);
  for (const p of ['src/components/reels/branded/ReelsFeedItem.jsx','src/components/vibes/feed/VibesFeedCard.jsx']) {
    assert.match(read(p), /!vibe.access/);
  }
});
