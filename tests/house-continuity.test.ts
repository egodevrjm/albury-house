import assert from "node:assert/strict";
import test from "node:test";
import { publishedRoom, publishedSummary, getImage } from "../lib/albury-data.js";
import { roomVisual } from "../lib/visuals.js";

test("Linen, party spaces, guest history and garage captions agree with the house",()=>{
  for(const room_id of ["satellite-pantry-linen","linen-housekeeping-workroom"]){
    assert.match(String(publishedRoom(room_id)?.description),/B2/);
    assert.match(roomVisual({room_id}).room_note,/lower basement/);
  }
  const h=publishedSummary().house;
  assert.ok(h.eventCapacity.wholeHouseSpaces.includes("The Snug"));
  assert.ok(!h.eventCapacity.wholeHouseSpaces.includes("Guest salon"));
  assert.match(JSON.stringify(h.guestHouse),/regular use since handover in early July 2025/);
  assert.match(String(publishedRoom("the-cedars")?.description),/regular use/);
  const garage=roomVisual({room_id:"mews-garage-loading-court"});
  assert.doesNotMatch(JSON.stringify(garage),/low ceiling/i);
  assert.doesNotMatch(JSON.stringify(getImage(garage.perspectives[0]!.image_id)),/low ceiling/i);
  assert.match(String(publishedRoom("mews-garage-loading-court")?.ceilingHeight),/20 ft/);
});
