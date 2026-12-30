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
  assert.equal(view.photo_count,2);
  assert.ok(view.image_description);
  assert.ok(searchPublishedAlbury({query:"No Change Given",domains:["rooms"]}).total);
  assert.equal(roomVisual({room_id:"dance-studio"}).photo_count,2);
});

test("B1 shares one ceiling, the theatre seats thirty, and the pub has one specification",()=>{
  const b1=publishedRooms({floorId:"B1",limit:50}).items;
  for(const r of b1){
    assert.equal(Reflect.get(r,"ceilingHeight"),"20 ft above the main finished floor");
  }
  const theatre=publishedRoom("cinema")!;
  assert.equal((Reflect.get(theatre,"eventCapacity") as {seated:number}).seated,30);
  assert.equal(Reflect.get(publishedSummary().house.cinema,"clearHeightAtScreenFt"),20);
  assert.equal(Reflect.get(publishedRoom("dance-studio")!,"ceilingHeight"),"15 ft clear");
  const pub=publishedRoom("bar-games-room")!;
  const text=String(Reflect.get(pub,"description"));
  assert.equal(text.match(/94 × 48 ft/g)?.length,1);
  assert.equal(text.match(/36 × 16 ft/g)?.length,1);
  assert.match(text,/AW-661.*AW-436.*private.*later/);
  assert.doesNotMatch(JSON.stringify(pub),/counter-width|bar-width|(?:as wide as|same width as) the (?:east-wall )?limestone|covers the stage|Bar & Games Room —/i);
});
test("Basement photographs describe their frames, and room captions contain no rendering directions",()=>{
  const directions=/(?:^|[,.] )(?:look (?:from|north|along|across|past|down)|show |frame the|keep the|retain the|let the edge)/i;
  for(const floorId of ["B1","B2"]){
    for(const room of publishedRooms({floorId,limit:50}).items){
      assert.doesNotMatch(String(Reflect.get(room,"image_description")??""),directions);
      const full=publishedRoom(String(Reflect.get(room,"localId")),floorId)!;
      const photos=Reflect.get(full,"tourPhotographs")??Reflect.get(full,"views");
      for(const p of photos){
        assert.equal(p.description,p.visible_details,p.image_id);
        assert.equal(p.image_description,p.visible_details,p.image_id);
      }
    }
  }
  for(const [slug,configuration] of [["projector-screen","projection"],["playback-controls","speakeasy"]] as const){
    const v=roomVisual({room_id:"bar-games-room",configuration,detail:"full"}).perspectives.find(p=>p.tour_url?.endsWith("/"+slug));
    assert.ok(v,slug);
    assert.equal(v.description,v.visible_details);
    assert.doesNotMatch(v.description,directions);
  }
});
