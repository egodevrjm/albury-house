import test from "node:test";
import assert from "node:assert/strict";
import { statSync,readFileSync } from "node:fs";
import { visualImages } from "../lib/visual-images.js";
import { publishedRoom, searchPublishedImages, getImage } from "../lib/albury-data.js";
import { roomVisual, foodVisual, alexVisual, workingScene,transition } from "../lib/visuals.js";
test("every visual reference resolves to the authored description and packaged image",()=>{
  assert.equal(new Set(visualImages.map(v=>v.id)).size,307);
  assert.equal(new Set(visualImages.map(v=>v.path)).size,307);
  assert.equal(alexVisual({}).total,70);
  assert.equal(workingScene({}).total,19);
  assert.equal(foodVisual({}).total,218);
  assert.equal(visualImages.filter(v=>v.dish_id).length,96);
  assert.equal(visualImages.filter(v=>v.pantry_id).length,46);
  const gallery=readFileSync("alex-around-albury/index.html","utf8");
  for(const row of visualImages){
    assert.ok(statSync(row.path).size>0,row.path);
    assert.ok(row.visible_details.length>=25,row.id);
    if(row.kind==="alex")assert.ok(gallery.includes(row.path.slice("alex-around-albury/".length)));
    const img=getImage(row.id);
    assert.equal(img?.visible_details,row.visible_details,row.id);
    if(row.room_id)assert.ok(roomVisual({room_id:row.room_id,floor_id:row.floor_id}).photo_count>0);
  }
  const photos=JSON.parse(readFileSync("site/data/public/tour-photographs.json","utf8"));
  for(const p of photos){
    const room=roomVisual({room_id:p.room_id,floor_id:p.floor_id,configuration:p.configuration,detail:"full"});
    assert.ok(room.perspectives.some(v=>v.image_id===p.image_id),p.image_id);
  }
  const swim=transition({from_room_id:"new-main-stair-hall",to_room_id:"25-metre-lap-pool"});
  assert.equal(swim.route_documented,true);
  assert.deepEqual(swim.steps.map(s=>s.room_id),["spa-arrival-gallery","winter-garden","25-metre-lap-pool"]);
});

test("suite doors and shared facilities resolve without inherited stories",()=>{
  for (const [query,total] of [["guest suite doors",8],["Literary Suites doors",3],["Vinyl Suites doors",5]] as const) {
    const shots=searchPublishedImages({query, tour_only:true});
    assert.equal(shots.total,total,query);
    assert.equal(new Set(shots.items.map(p=>p.room_id)).size,total);
    assert.ok(shots.items.every(p=>p.visible_details && !p.stay_preference));
  }
  for(const name of ["Wilde","Woolf","Wodehouse","Hendrix","Mercury","Mitchell","Jones","Bowie","The Hangout","Guest Pantry"]){
    const room=roomVisual({room_id:name});
    assert.equal(publishedRoom(name)?.description,room.room_note);
    assert.match(room.reference_use,/past events/);
    assert.doesNotMatch(JSON.stringify(room), /tends to fill|usually picks|Sunday papers|where people end up|partner sleeps|the dorm\b/i);
  }
});

test("Alex gallery labels describe photographs without production tags or unsupported identities",()=>{
  for(const v of visualImages.filter(v=>v.kind==="alex")){
    assert.doesNotMatch([v.title,v.description,v.visible_details].join(" "),/\b(?:Tolu|J-45|likeness revision|first take|alternate|earlier five-piece take)\b/i,v.id);
  }
});

test("story timing follows each photograph through room and gallery lookups",()=>{
  const photos = JSON.parse(readFileSync("site/data/public/tour-photographs.json","utf8"));
  const tour = readFileSync("ALBURY_HOUSE_TOUR.html","utf8");
  const message = "Not valid at story opening. Use only once the story has moved forward.";
  const occupied = photos.filter((p:any)=>p.valid_at_story_opening===false);
  assert.equal(occupied.length,46);
  for(const p of occupied){
    assert.equal(getImage(p.image_id)?.story_use,message,p.image_id);
    const views=roomVisual({room_id:p.room_id,floor_id:p.floor_id,configuration:p.configuration,detail:"full"}).perspectives;
    assert.equal(views.find(v=>v.image_id===p.image_id)?.valid_at_story_opening,false,p.image_id);
    const frame=tour.split("<figure").find(part=>part.split("</figure>")[0].includes('src="'+p.path));
    assert.ok(frame?.split("</figure>")[0].includes(message),p.image_id);
  }
  for(const row of visualImages.filter(x=>x.kind==="alex"||x.kind==="work")){
    const lookup=row.kind==="alex" ? alexVisual : workingScene;
    const result=lookup({image_id:row.id,detail:"brief"});
    assert.equal(result.items[0]?.story_use,message,row.id);
    assert.equal(getImage(row.id)?.valid_at_story_opening,false,row.id);
  }
  for(const id of ["images.albury.raised.ground.entrance.reception.hall.01.entrance.hall","images.albury.raised-ground.music-room.record-wall","images.albury.raised.ground.dining.room.summer.dinner.for.sixteen","images.albury.upper.basement.club.lobby.the.princes.head.sign","images.albury.upper.basement.bar.games.room.on.the.house","images.albury.upper.basement.bar.games.room.banquet"]){
    assert.notEqual(getImage(id)?.valid_at_story_opening,false,id);
  }
});
