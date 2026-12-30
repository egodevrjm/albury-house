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
   assert.equal(r.tourPhotographCount, 16);
   assert.equal((r.views as unknown[]).length,10);
 }
 for(const [name,current] of [["The Cinema","The Victoria Bell Theatre"],["The Victoria Bell Theatre","The Victoria Bell Theatre"],["The Tasting Room","The Tasting Room"],["The Listening Room","The Tasting Room"],["The Prince’s Head","The Prince’s Head"],["No Change Given","No Change Given"]]){
   assert.equal(publishedRoom(name)?.name,current);
   assert.equal((roomVisual({room_id:name}) as Record<string,unknown>).name,current);
 }
 assert.match(JSON.stringify(publishedRoom("club-lobby")),/Emin/);
 assert.match(JSON.stringify(publishedRoom("spa-arrival-gallery")),/B1 lobby/);
});
test("Club guide, tour and stable photograph routes agree",()=>{
 const page=readFileSync("ALBURY_HOUSE_TOUR.html","utf8");
 const guide=readFileSync("ALBURY_CLUB.html","utf8");
 const routes=readFileSync("site/house-tour.js","utf8");
 for(const html of [page,guide])for(const name of ["The Prince’s Head","Albury Spa","Iris","Rocco"])assert.ok(html.includes(name));
 const total=JSON.parse(readFileSync("site/data/public/tour-photographs.json","utf8")).length;
 for(let offset=0;offset<total;offset+=50){
   const result=searchPublishedImages({tour_only:true,offset,limit:50});
   assert.equal(result.total,total);
   for(const photo of result.items){
     assert.ok(page.includes(String(photo.path)));
     assert.ok(routes.includes(JSON.stringify(new URL(String(photo.tour_url)).hash.slice(2))));
   }
 }
});

test("the lobby sign and eight prints have working links in the guide, tour and MCP",()=>{
 const page=readFileSync("ALBURY_HOUSE_TOUR.html","utf8");
 const guide=readFileSync("ALBURY_CLUB.html","utf8");
 const routes=readFileSync("site/house-tour.js","utf8");
 const photos=JSON.parse(readFileSync("site/data/public/tour-photographs.json","utf8")) as Array<{image_id:string;room_id:string;path:string;tour_url:string;visible_details:string}>;
 const added=photos.filter(p=>p.path.startsWith("images/albury/princes-head/"));
 assert.equal(added.length,5);
 assert.deepEqual(added.flatMap(p=>p.visible_details.match(/AW-\d{3}/g)??[]),["AW-661","AW-066","AW-143","AW-140","AW-436","AW-026","AW-139","AW-018"]);
 for(const p of added){
   const path=new URL(p.tour_url).hash.slice(2), position=photos.filter(q=>q.room_id===p.room_id).indexOf(p);
   assert.ok(routes.includes(JSON.stringify(path)+':'+JSON.stringify(['ub-'+p.room_id,position])));
   assert.ok(guide.includes(path)&&guide.includes(p.path)&&page.includes(p.path)&&page.includes(p.image_id));
   assert.ok(JSON.stringify(roomVisual({room_id:p.room_id,detail:"full"})).includes(p.image_id));
   assert.equal(searchPublishedImages({tour_only:true,query:p.image_id}).total,1);
 }
});

test("the lobby arrival shows the sign on the left-hand door in the tour and MCP",()=>{
 const image = searchPublishedImages({query:"images.albury.upper.basement.club.lobby.arrival",tour_only:true}).items[0];
 assert.equal(image.path,"images/albury/tour-20261219/upper-basement/072.webp");
 assert.match(String(image.description),/upper panel of the left-hand door, above the brass handle/);
 assert.match(String(image.room_note),/left-hand green door/);
 const page=readFileSync("ALBURY_HOUSE_TOUR.html","utf8");
 assert.ok(page.includes('alt="'+image.description+'"'));
 assert.ok(page.includes('<p>'+image.description+'</p>'));
 assert.ok(JSON.stringify(roomVisual({room_id:"club-lobby",detail:"full"})).includes(String(image.description)));
 assert.ok(readFileSync("ALBURY_CLUB.html","utf8").includes("ALBURY_HOUSE_TOUR.html#/upper-basement/club-lobby/arrival"));
});
