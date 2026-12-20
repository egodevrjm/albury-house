import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import test from "node:test";
import {publishedRoom, publishedSection, getFloor, searchPublishedImages} from "../lib/albury-data.js";
import {roomVisual} from "../lib/visuals.js";

test("Iris named both levels and Rocco named the pub",()=>{
 const upper = publishedSection(getFloor("B1"));
 assert.match(JSON.stringify(upper), /Iris named both basements Club Alex/);
 for (const id of ["The Prince’s Head","The Prince's Head","Prince's Head","Bar and games room","upper-basement/bar-games-room","bar-games-room"]) {
   const r = publishedRoom(id) as Record<string,unknown>;
   assert.equal(r.name,"The Prince’s Head");
   assert.match(String(r.description),/Rocco named the pub/);
   assert.equal(r.tourPhotographCount,9);
   assert.equal((r.views as unknown[]).length,7);
 }
 for(const name of ["The Cinema","The Tasting Room","The Listening Room","The Prince’s Head"]){
   assert.equal(publishedRoom(name)?.name,name);
   assert.equal((roomVisual({room_id:name}) as Record<string,unknown>).name,name);
 }
 assert.match(JSON.stringify(publishedRoom("club-lobby")),/Emin/);
 assert.match(JSON.stringify(publishedRoom("spa-arrival-gallery")),/B1 lobby/);
});
test("Club guide, tour and stable photograph routes agree",()=>{
 const page=readFileSync("ALBURY_HOUSE_TOUR.html","utf8");
 const guide=readFileSync("ALBURY_CLUB.html","utf8");
 const routes=readFileSync("site/house-tour.js","utf8");
 for(const html of [page,guide])for(const name of ["The Prince’s Head","Albury Spa","Iris","Rocco"])assert.ok(html.includes(name));
 for(let offset=0;offset<250;offset+=50){
   const result=searchPublishedImages({tour_only:true,offset,limit:50});
   assert.equal(result.total,250);
   for(const photo of result.items){
     assert.ok(page.includes(String(photo.path)));
     assert.ok(routes.includes(JSON.stringify(new URL(String(photo.tour_url)).hash.slice(2))));
   }
 }
});
