import test from "node:test";
import assert from "node:assert/strict";
import {publishedRoom, publishedRooms, publishedSummary, getFloor, publishedSection, getImage, searchPublishedImages, listCollectionItems, searchPublishedAlbury} from "../lib/albury-data.js";
import {roomVisual, transition} from "../lib/visuals.js";

test("Scheme B has two equal floors and one laundry on the staff route",()=>{
  const b1=publishedRooms({floorId:"B1",limit:50}).items;
  const b2=publishedRooms({floorId:"B2",limit:50}).items;
  const ids=(a:object[])=>a.map(r=>Reflect.get(r,"localId"));
  assert.ok(!ids(b1).includes("laundry-garment-care"));
  assert.ok(!ids(b1).includes("wine-spirits-listening-lounge"));
  assert.ok(ids(b2).includes("laundry-garment-care"));
  assert.equal(publishedRoom("upper-basement/laundry-garment-care")?.floorId,"lower-basement");
  assert.equal(Reflect.get(publishedRoom("garage")!,"parkingSpaces"),6);
  for(const [id,rooms] of [["B1",b1],["B2",b2]] as const){
    const floor=publishedSection(getFloor(id))!;
    assert.equal((Reflect.get(floor,"dimensions") as {areaSqFt:number}).areaSqFt,19600);
    assert.equal(Reflect.get(floor,"uniqueRooms"),rooms.length);
  }
  const h=publishedSummary().house;
  assert.equal(h.cinema.seats,30);
  assert.equal(h.dimensions.basementsAreaSqFt.min,39200);
  assert.ok(transition({from_room_id:"service-core",to_room_id:"laundry"}).route_documented);
  assert.ok(transition({from_room_id:"dance-studio",to_room_id:"yin yoga"}).route_documented);
});
test("The listening corner retains the records and every image keeps its identity",()=>{
  const tasting=publishedRoom("Listening Room")!;
  assert.equal(tasting.localId,"wine-spirits-tasting-room");
  assert.equal(Reflect.get(tasting,"vinyl").holding,200);
  assert.equal(listCollectionItems({collectionId:"vinyl",limit:1000}).total,1000);
  assert.equal(publishedSummary().totals.vinylRecords,4200);
  const cinema=searchPublishedImages({query:"Victoria Bell Theatre",tour_only:true});
  assert.ok(cinema.total>=4);
  const shot=getImage("images.albury.upper.basement.cinema.cinema")!;
  assert.ok(shot.visible_details);
  assert.match(String(shot.image_description),/six rows/);
  const view=roomVisual({room_id:"No Change Given"});
  assert.equal(view.photo_count,0);
  assert.ok(view.image_description);
  assert.ok(searchPublishedAlbury({query:"No Change Given",domains:["rooms"]}).total);
  assert.equal(roomVisual({room_id:"dance-studio"}).photo_count,0);
});
