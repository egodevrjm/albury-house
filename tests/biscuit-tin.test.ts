import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import test from 'node:test';
import {getGuestProvision} from '../lib/albury-data.js';

test('Bethan’s gift tin and the kitchen share four of each of four varieties',()=>{
  const provision=getGuestProvision('biscuit tin').provisions.find(item=>item.id==='gift-biscuit-tin');
  assert.ok(provision);
  const tin=JSON.parse(JSON.stringify(provision));
  assert.deepEqual([tin.varietyCount,tin.perVariety,tin.biscuitCount,tin.layerCount],[4,4,16,1]);
  const ids=new Set(tin.biscuitChoices.map((choice:{id:string})=>choice.id));
  assert.equal(ids.size,tin.biscuitChoices.length);
  assert.ok(ids.size>=12);
  assert.equal(new Set(tin.houseFour).size,4);
  for(const id of tin.houseFour)assert.ok(ids.has(id));
  for(const choice of tin.biscuitChoices)assert.ok(existsSync(choice.image),choice.image);
  const browser=readFileSync('site/content-data.js','utf8');
  assert.ok(browser.includes(JSON.stringify(tin.biscuitChoices)));
  const page=readFileSync('ALBURY_GIFTS.html','utf8');
  assert.match(page,/id="biscuits"/);
  assert.match(page,/id="F10"/);
  assert.match(page,/site\/biscuit-tin.js/);
});
