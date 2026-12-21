import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import { publishedRoom, publishedSummary, getGuestProvision, searchPublishedAlbury } from '../lib/albury-data.js';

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
