import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import {getImage,getCollectionItem,getGuestProvision,listCollectionItems,searchPublishedImages} from '../lib/albury-data.js';

test('each guest item and gift has a unique online portrait, description and stable code',()=>{
 const rows = JSON.parse(readFileSync('site/data/public/guest-register.json','utf8')).rooms;
 assert.equal(rows.length,95);
 assert.equal(listCollectionItems({collectionId:'guest-register'}).total,95);
 assert.equal(new Set(rows.map((row:{path:string})=>row.path)).size,95);
 const gallery=readFileSync('ALBURY_GUEST_COLLECTION.html','utf8');
 for(const row of rows){
   assert.ok(existsSync(row.path),row.path);
   assert.ok(gallery.includes('id="'+row.code+'"'));
   assert.ok(readFileSync(row.page.split('#')[0],'utf8').includes('id="'+row.code+'"'));
   assert.equal(getImage(row.image_id)?.visible_details,row.visible_details);
   assert.equal(getCollectionItem(row.code)?.id,row.id);
   assert.equal(searchPublishedImages({query:row.image_id}).total,1,row.image_id);
 }
 assert.equal(getGuestProvision('G01').register?.length,1);
 assert.equal(getGuestProvision('F10').register?.length,1);
 assert.equal(getGuestProvision('gift-breakfast-parcel').provisions[0]?.registerCode,'F05');
 assert.equal(getGuestProvision('G01').register?.[0]?.title,'Bedroom robe');
 assert.equal(getGuestProvision('F01').register?.[0]?.title,'The dressing gown case');
});