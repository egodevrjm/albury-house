import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import test from "node:test";
import {publishedSection,publishedRoom,getCollectionItem,getDateContext,getFloor,getHouseDay,getImage,listCollectionItems,eventsForDate} from "../lib/albury-data.js";
import {roomVisual,transition} from "../lib/visuals.js";
import {mcpWebHandler} from "../api/mcp.js";

test("B2 is the spa including legacy queries. Club Alex opens on B1 and includes B2",()=>{
 for(const floor of ["B1","B2"])assert.match(String(Reflect.get(getFloor(floor)!, "description")),/Club Alex/);
 for(const query of ["B2","Lower Ground","Lower Basement"])assert.equal(getFloor(query)?.id,"lower-basement");
 for(const query of ["B1","Upper Basement","Club Alex"])assert.equal(getFloor(query)?.id,"upper-basement");
 assert.ok(roomVisual({room_id:"pool",floor_id:"Lower Ground",detail:"brief"}));
});
test("each section, code, entry and photograph can be retrieved",()=>{
 const life=JSON.parse(readFileSync("site/data/public/life.json","utf8"));
 const seen=new Set<string>();
 for(const group of life){
   const html=readFileSync(group.file,"utf8");
   assert.equal(listCollectionItems({collectionId:group.id}).total,group.rooms.length);
   for(const r of group.rooms){
     assert.ok(!seen.has(r.code));seen.add(r.code);
     assert.equal(getCollectionItem(r.code)?.title,r.title,r.code);
     assert.ok(html.includes('id="'+r.code+'"'));
     if(r.path){
       assert.ok(html.includes(r.path));
       assert.equal(getImage(r.code)?.visible_details,r.visible_details);
       if(r.path.startsWith("images/life/"))assert.equal(getImage(r.image_id)?.path,r.path);
     }
   }
 }
 assert.equal([...seen].filter(id=>/^C\d+$/.test(id)).length,78);
 assert.equal(listCollectionItems({collectionId:"guest-register"}).total,95);
 assert.equal(getCollectionItem("HF21")?.quantity,72);
});
test("calendar, kitchen and daily suggestions agree without making bookings",()=>{
 const days=JSON.parse(readFileSync("site/data/public/house-days.json","utf8"));
 assert.equal(Object.keys(days).length,508);
 for(const date of Object.keys(days)){
   const day=getDateContext(date);
   assert.ok(day.menu.covered&&day.weather&&day.house.covered,date);
   assert.equal(day.house.cover?.kitchen,day.menu.kitchenLead,date);
   assert.deepEqual(day.house.confirmedEvents,[]);
 }
 assert.equal(getHouseDay("2027-01-01").covered,false);
 assert.equal(eventsForDate("2026-12-25").some(e=>e.title==="Christmas at Kew"),false);
 assert.ok(eventsForDate("2026-12-24").some(e=>e.title==="Christmas at Kew"));
});
test("read-only MCP exposes the new house day",async()=>{
 const res=await mcpWebHandler(new Request("http://localhost/mcp",{method:"POST",headers:{"content-type":"application/json",accept:"application/json, text/event-stream"},body:JSON.stringify({jsonrpc:"2.0",id:41,method:"tools/call",params:{name:"get_house_day",arguments:{date:"2026-12-20"}}})}));
 const raw=await res.text();
 assert.match(raw,/suggestions/);
 assert.match(raw,/Élodie/);
});
test("the studio store and music register share one Hammond and Leslie pair",()=>{
  const id="technical-instrument-storage";
  const store=publishedRoom(id,"music-nobile");
  assert.ok(store);
  const equipment=Reflect.get(store,"registered_equipment") as {code:string;title:string;paired_with:string}[];
  assert.deepEqual(equipment.map(v=>v.code),getCollectionItem("ST07")?.inventory_codes);
  assert.deepEqual(equipment.map(v=>v.title),["Hammond B-3","Leslie 122"]);
  for(const v of equipment){
    assert.equal(getCollectionItem(v.title)?.room_id,id);
    assert.equal(getCollectionItem(v.paired_with)?.paired_with,v.code);
    assert.ok(roomVisual({room_id:id}).room_note.includes(v.title));
  }
  assert.equal(getCollectionItem("Hammond B3")?.code,"M17");
  assert.equal(getCollectionItem("M12")?.title,"Nord Stage 4");
});

test("the first floor includes a separate instrument library with three photographs and a plan",()=>{
  const id="instrument-library", floor="music-nobile";
  const section=publishedSection(getFloor(floor))!;
  assert.equal(Reflect.get(section,"uniqueRooms"),13);
  const room=publishedRoom(id,floor)!;
  assert.equal(room.viewCount,3);
  assert.match(String(Reflect.get(room,"planUrl")),/west-end.svg$/);
  assert.equal(Reflect.get(room.dimensions as object,"areaSqFt"),356.25);
  const codes=(Reflect.get(room,"registered_equipment") as {code:string}[]).map(e=>e.code);
  assert.equal(codes.length,25);
  assert.deepEqual(codes,getCollectionItem("ST08")?.inventory_codes);
  for (const code of codes)assert.equal(getCollectionItem(code)?.room_id,id);
  assert.equal(getCollectionItem("Wurlitzer 200A")?.code,"M20");
  assert.equal(getCollectionItem("M15")?.title,"The 1956 Wurlitzer");
  assert.equal(getCollectionItem("EQ10")?.room_id,"control-room");
  assert.equal(roomVisual({room_id:id}).photo_count,3);
  for(const code of ["ST08","M19","M22"]){
    const photo=getImage(code);
    assert.equal(photo?.visible_details,getCollectionItem(code)?.visible_details);
  }
  assert.equal(transition({from_room_id:id,to_room_id:"live-tracking-room"}).steps.length,1);
  assert.equal(transition({from_room_id:"rear-acoustic-service-lobby",to_room_id:id}).route_documented,true);
  assert.match(String(publishedRoom("rec-room")?.description),/524 sq ft/);
});
