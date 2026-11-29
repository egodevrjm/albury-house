import assert from 'node:assert/strict';
import fs from 'node:fs';
import test from 'node:test';
import vm from 'node:vm';
import { baseTourSections } from '../lib/albury-data.js';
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
    assert.equal(image.toString('ascii', 8, 12), 'WEBP', view.path);
  }
});
