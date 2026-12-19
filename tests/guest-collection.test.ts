import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { getImage, getGuestProvision, listCollectionItems, getCollectionItem, searchPublishedImages } from '../lib/albury-data.js';

test('the guest gallery and MCP resolve all eighteen photographs by their stable IDs', () => {
  const html = readFileSync('ALBURY_GUEST_COLLECTION.html','utf8');
  const photos = getGuestProvision().photographs;
  assert.equal(photos.length,18);
  assert.equal(new Set(photos.map(p => p.path)).size,18);
  assert.equal(listCollectionItems({collectionId:'guest-collection'}).total,18);
  for (const row of photos) {
    const id = String(row.image_id);
    assert.equal(getImage(id)?.visible_details,row.visible_details,id);
    assert.equal(getCollectionItem(id)?.description,row.visible_details,id);
    assert.ok(html.includes('id="'+row.viewSlug+'"'));
    assert.ok(html.includes('src="'+row.path+'"'));
    assert.ok(html.includes(String(row.visible_details)));
    assert.equal(searchPublishedImages({query:id}).total,1,id);
  }
  assert.equal(getGuestProvision('albury.guest.desk').photographs.length,1);
  assert.equal(getGuestProvision('Hendrix').photographs.length,5);
  assert.equal(getGuestProvision('sent gifts').provisions.length,6);
});
