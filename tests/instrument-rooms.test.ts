import assert from "node:assert/strict";
import test from "node:test";
import {getImage, publishedRoom, searchPublishedAlbury} from "../lib/albury-data.js";
import {roomVisual} from "../lib/visuals.js";

test("Instrument room settings, photographs and inventory remain distinct",()=>{
  let later=0;
  for(const [room_id,count] of [["music-room",9],["instrument-library",3],["backstage-store-preparation-room",3]] as const){
    const room=publishedRoom(room_id)!;
    const visual=roomVisual({room_id,detail:"full"});
    assert.deepEqual(visual.storageInventory,Reflect.get(room,"storageInventory"));
    assert.ok(Object.keys(visual.storageInventory??{}).length>=5);
    assert.equal(visual.image_description,Reflect.get(room,"image_description"));
    assert.equal(visual.perspectives.length,count);
    for(const v of visual.perspectives){
      assert.equal(getImage(v.image_id)?.visible_details,v.description);
      assert.ok(v.description.length>=500);
      assert.notEqual(v.description,visual.image_description);
      if(v.valid_at_story_opening===false)later++;
    }
  }
  for (const [room,slug,detail] of [
    ["raised-ground.music-room","inner-cupboard-open","accordion"],
    ["raised-ground.music-room","inner-cupboard-closed","panels"],
    ["upper-basement.backstage-store-preparation-room","dj-cupboard","jog wheels"]
  ]){
    const view=getImage("images.albury."+room+"."+slug);
    assert.ok(String(view?.visible_details).includes(detail));
    assert.notEqual(view?.valid_at_story_opening,false);
  }
  assert.equal(later,2);
  assert.equal(getImage("EQ09")?.valid_at_story_opening,false);
  assert.ok(searchPublishedAlbury({query:"Juno-106"}).results.some(v=>v.id==="instrument-library"));
});
