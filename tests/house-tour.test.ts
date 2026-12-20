import assert from "node:assert/strict";
import { readFileSync, statSync } from "node:fs";
import test from "node:test";
import { getImage, publishedRoom, searchPublishedImages } from "../lib/albury-data.js";

test("the eight tour destinations and MCP share 256 individually described images", () => {
  const page = readFileSync("ALBURY_HOUSE_TOUR.html", "utf8");
  const routes = readFileSync("site/house-tour.js", "utf8");
  const ids = new Set<string>(), links = new Set<string>(), floors = new Set<string>();
  for (let offset = 0; offset < 256; offset += 50) {
    const result = searchPublishedImages({tour_only:true, offset, limit:50});
    assert.equal(result.total,256);
    for (const photo of result.items) {
      const id = String(photo.id), link = String(photo.tour_url);
      assert.equal(getImage(id)?.description, photo.visible_details);
      assert.ok(String(photo.visible_details).length > 25);
      assert.ok(page.includes(String(photo.path)) && statSync(String(photo.path)).size > 0);
      assert.ok(routes.includes(JSON.stringify(new URL(link).hash.slice(2))));
      const room = publishedRoom(String(photo.room_id),String(photo.floor_id)) as Record<string, unknown>;
      assert.ok(((room.tourPhotographs ?? room.views) as {image_id:string}[]).some(v => v.image_id === id), id);
      if (photo.room_id === "bar-games-room") assert.equal(room.tourPhotographCount, 13);
      ids.add(id); links.add(link); floors.add(String(photo.floor_id));
    }
  }
  assert.deepEqual([ids.size, links.size, floors.size], [256,256,8]);
});

test("the six house tour chapters group the two basements and both suite floors", () => {
  const html = readFileSync("ALBURY_HOUSE_TOUR.html", "utf8");
  const floors = (nav: string) => Array.from(nav.matchAll(/data-floor="([^"]+)"/g), m => m[1]);
  const sections = Array.from(html.matchAll(/<nav class="(chapters|levels)"[^>]*>([\s\S]*?)<\/nav>/g), m => floors(m[2]));
  assert.deepEqual(sections, [
    ["outside", "club", "ground", "studio", "second", "apartment"],
    ["club", "spa"], ["second", "dorm"]
  ]);
  const order = Array.from(html.matchAll(/<main id="([^"]+)"/g), m => m[1]);
  const links = Array.from(html.matchAll(/class="tour-next">.*?data-floor="([^"]+)"/g), m => m[1]);
  assert.deepEqual(links, [...order.slice(1), order[0]]);
  const rooms = Array.from(html.matchAll(/<details id="([^"]+)"/g), m => m[1]);
  assert.ok(rooms.length > 0);
  for (const id of rooms) assert.ok(html.includes('id="text-' + id + '"'), id);
});

test("the westward view and both sightlines describe the cross corridor", () => {
  const hall = publishedRoom("entrance-reception-hall", "raised-ground") as {views: {description:string;viewSlug:string}[]};
  assert.deepEqual(hall.views.map(v=>v.viewSlug),["01-entrance-hall","reception-from-gallery","cross-corridor"]);
  for(const view of hall.views) assert.match(view.description,/cross corridor/i);
});
