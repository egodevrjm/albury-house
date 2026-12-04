import assert from 'node:assert/strict';
import fs from 'node:fs';
import test from 'node:test';
import vm from 'node:vm';
import { baseTourSections, getRoom } from '../lib/albury-data.js';
import { roomViewSlug, type TourSection } from '../lib/room-views.js';

test('the apartment tour and MCP share a catalogue with deployable images', () => {
  const window = {} as { ALBURY_CONTENT: { rooms: { tour: TourSection[] } } };
  vm.runInNewContext(fs.readFileSync('site/content-data.js', 'utf8'), { window });
  const browser = window.ALBURY_CONTENT.rooms.tour.find(section => section.id === 'top-floor');
  const mcp = baseTourSections.find(section => section.id === 'top-floor');
  assert.ok(browser);
  assert.ok(mcp);
  assert.equal(JSON.stringify(browser), JSON.stringify(mcp));
  assert.ok(typeof mcp.plan === 'string' && fs.existsSync(mcp.plan));

  const paths = new Set<string>();
  const roomLinks = new Set<string>();
  for (const view of mcp.rooms) {
    assert.ok(!paths.has(view.path), `Duplicate apartment photograph ${view.path}`);
    paths.add(view.path);
    for (const slug of [roomViewSlug(view), ...(view.legacySlugs ?? [])]) {
      const link = `${view.roomId}/${slug}`;
      assert.ok(!roomLinks.has(link), `Duplicate apartment view link ${link}`);
      roomLinks.add(link);
    }

    // Published editor uploads are served by the room-media endpoint.
    if (/^images\/albury\/managed\/[a-f0-9]{64}\.webp$/.test(view.path)) continue;
    const image = fs.readFileSync(view.path);
    if (/^images\/albury\/house-at-work\/\d{4}-\d{2}-\d{2}\/[^/]+\.jpg$/.test(view.path)) {
      assert.equal(image.subarray(0, 3).toString('hex'), 'ffd8ff', view.path);
      assert.equal(image.subarray(-2).toString('hex'), 'ffd9', view.path);
    } else {
      assert.equal(image.toString('ascii', 8, 12), 'WEBP', view.path);
    }
  }
});

test('the tour and MCP use fresh URLs for restored apartment photos', () => {
  const window = {} as { ALBURY_ROOM_IMAGE_URL: (view: { path: string; imageVersion?: string }) => string };
  vm.runInNewContext(fs.readFileSync('site/managed-room-views.js', 'utf8'), {
    window, AbortSignal, URLSearchParams, location: { search: '' }, fetch: async () => ({ ok: false }),
  });
  const archive = getRoom('fashion-archive', 'top-floor');
  assert.ok(archive);
  for (const view of archive.views) {
    assert.equal(typeof view.path, 'string');
    assert.equal(typeof view.imageVersion, 'string');
    const browserUrl = window.ALBURY_ROOM_IMAGE_URL({ path: String(view.path), imageVersion: String(view.imageVersion) });
    assert.match(browserUrl, /\?v=/);
    assert.equal(new URL(browserUrl, 'https://albury-house.vercel.app/').href, view.imageUrl);
  }
  const draftPath = '/api/room-editor?image=example';
  assert.equal(window.ALBURY_ROOM_IMAGE_URL({ path: draftPath }), draftPath);
});
