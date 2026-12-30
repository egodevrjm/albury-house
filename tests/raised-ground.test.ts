import assert from 'node:assert/strict';
import test from 'node:test';
import {getFloor, publishedRoom, publishedSection, publishedSummary, searchPublishedAlbury, getPantryItem, listPantry, getPartner, getStaffMember, getImage} from '../lib/albury-data.js';
import {roomVisual,transition} from '../lib/visuals.js';
const room=(id:string)=>publishedRoom(id) as Record<string,any>;
test('Great Hall and breakfast bay keep the existing footprint and room identifiers',()=>{
 const floor=publishedSection(getFloor('raised-ground')) as Record<string,any>;
 assert.equal(floor.rooms.length,15);
 assert.equal(room('Great Hall').localId,'entrance-reception-hall');
 assert.equal(room('Guest Salon').name,'The Snug');
 assert.equal(room('Snug').gamesCupboard.length,5);
 assert.equal(room('breakfast bay').breakfastSeating.usual,10);
 assert.equal(room('dining-room').eventCapacity.seated,12);
 assert.equal(room('music-room').instrumentCupboard.access.includes('House instruments'),true);
 assert.match(room('Drawing Room').description,/Capri, 1969/);
 assert.match(room('garden-room').description,/Villa Serena/);
 assert.equal(publishedSummary().house.landingArt.length,7);
 assert.match(room('second-floor-landing').description,/Qureshi/);
 assert.ok(searchPublishedAlbury({query:'Lena Carr'}).total);
});
test('Reception photographs match the furniture and art at the front door',()=>{
 const current=roomVisual({room_id:'breakfast bay'});
 assert.match(current.room_note,/banquette/);
 const photo=getImage(current.perspectives[0]!.image_id)!;
 assert.match(String(photo.visible_details),/straight olive banquette/);
 assert.match(String(photo.visible_details),/six loose chairs/i);
 const entrance=room("Great Hall").views[0];
 assert.match(entrance.description,/left.*Nara.*Sleepless Nights.*Opposite.*Verdier/);
 assert.match(room("butlers-pantry-dining-service-lobby").description,/aisle clear/);
 assert.match(room("guest salon").views[0].description,/Walnut panels/);
 assert.match(String(photo.room_note),/banquette/);
 assert.equal(roomVisual({room_id:'guest salon'}).name,'The Snug');
 for(const from of ['butlers pantry','breakfast bay','garden-room']){
   const t=transition({from_room_id:from,to_room_id:'rear-terrace',detail:'full'});
   assert.equal(t.steps.length,1);
 }
});
test('Pantry and design records agree on the printed house labels',()=>{
 assert.equal((getPantryItem('P01')!.packaging as Record<string,string>).designer,'Studio Frith');
 assert.match(listPantry({}).packaging,/printed/);
 assert.match(String(getPartner('studio-frith')?.remit),/labels/);
 assert.match(String(getStaffMember('rafael-bellocq')?.remit),/both kitchens/);
});
