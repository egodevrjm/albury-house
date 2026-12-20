import assert from "node:assert/strict";
import { readFileSync, statSync } from "node:fs";
import test from "node:test";
import { getImage, publishedRoom, searchPublishedImages } from "../lib/albury-data.js";

test("the eight tour chapters and MCP share 255 individually described images", () => {
  const page = readFileSync("ALBURY_HOUSE_TOUR.html", "utf8");
  const routes = readFileSync("site/house-tour.js", "utf8");
  const ids = new Set<string>(), links = new Set<string>(), floors = new Set<string>();
  for (let offset = 0; offset < 255; offset += 50) {
    const result = searchPublishedImages({tour_only:true, offset, limit:50});
    assert.equal(result.total,255);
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
  assert.deepEqual([ids.size, links.size, floors.size], [255,255,8]);
});
