import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import { publishedSection, getFloor, publishedRoom, publishedSummary, getGuestProvision, searchPublishedAlbury } from '../lib/albury-data.js';

test('All 17 suite tablets correspond to guest rooms across both houses',()=>{
 const page=readFileSync('ALBURY_YOUR_STAY.html','utf8');
 const rooms=[...page.matchAll(/<optgroup[^>]*>(.*?)<\/optgroup>/g)].flatMap(group=>[...group[1].matchAll(/<option>(.*?)<\/option>/g)].map(m=>m[1]));
 assert.equal(new Set(rooms).size,17);
 const records=rooms.map(name=>publishedRoom(name));
 assert.equal(records.filter(r=>r?.sectionId==='cedars').length,9);
 for(const record of records) assert.deepEqual(record?.guestTablet,getGuestProvision('tablet').guestTablet);
 assert.equal(publishedRoom('principal-guest-bathroom')?.guestTablet,undefined);
});

test('Climate, audio and intranet can be found with existing MCP queries',()=>{
 const systems=publishedSummary().house.connectedHouse as Record<string,string>;
 assert.match(systems.climate,/all seven levels/);
 assert.match(systems.requests,/confirm arrangements separately/);
 for(const query of ['intranet','bedroom tablet','air conditioning','hidden speakers','guest Wi-Fi']){
  assert.ok(searchPublishedAlbury({query}).total,query);
 }
});

test('The seven Albury levels have one consistent room, washroom and piano register',()=>{
 const house=publishedSummary().house as Record<string,any>;
 const rooms=(house.levels as {id:string}[]).flatMap(level=>Reflect.get(publishedSection(getFloor(level.id))!,'rooms') as Record<string,unknown>[]);
 const indoor=rooms.filter(r=>r.localId!=='roof-terrace');
 assert.equal(rooms.length,109);
 assert.equal(indoor.length,108);
 assert.equal(house.mainHouseSpaces.indoorSpaces,indoor.length);
 for(const room of indoor) assert.match(String(room.roomControls),/wall-mounted tablet/);
 assert.equal(indoor.filter(r=>r.piano).length,5);
 const wc=house.washrooms;
 assert.equal(wc.totalIncludingSeparateWCs,26);
 for(const key of ['bathOrShowerWithWC','separateWC'] as const)
   assert.equal(wc.byFloor.reduce((sum:number,r:Record<string,number>)=>sum+r[key]!,0),wc[key]);
 for(const p of house.pianos.instruments){
   const room=publishedRoom(p.roomId)!;
   assert.deepEqual(Reflect.get(room,'piano'),p);
   assert.match(Reflect.get(room,'roomControls'),/Albury Acoustics/);
 }
 assert.equal(Reflect.get(publishedRoom('dance-studio')!,'piano').model,'U3');
 assert.equal((Reflect.get(publishedRoom('no-change-given')!,'eventCapacity') as Record<string,number>).party,40);
 assert.equal((Reflect.get(publishedRoom('cinema')!,'eventCapacity') as Record<string,number>).seated,30);
});
