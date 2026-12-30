import * as scheme from "./scheme-b.js";
import { createRequire } from "node:module";
export type Visual = {
  valid_at_story_opening?:boolean; story_use?:string; id:string; image_id:string; kind:string; title:string; path:string; url:string; description:string; visible_details:string;
  groups?:string[]; staff?:{id:string;name:string;role:string}[]; activity?:string; page?:string;
  floor_id?:string; room_id?:string; room_name?:string; configuration?:string;
  pantry_id?:string; dish_id?:string; photo_season?:string;
};
const read = createRequire(import.meta.url);
const rows:Visual[] = read("../mcp-data/visual-references.json");
export const visualImages = rows.map(p=>scheme.photo(p)).map(p=>({...p,image_id:p.id,url:p.url??"https://albury-house.vercel.app/"+p.path}));
export const supplemental = visualImages.filter(v=>v.kind==="alex"||v.kind==="work");
const at = new Map(visualImages.map(v=>[v.path,v]));
export function enrichImage(i:Record<string,unknown>){
 const v=at.get(String(i.path));
 return v ? {...i, valid_at_story_opening:v.valid_at_story_opening,story_use:v.story_use, image_id:i.id, visible_details:v.visible_details, dish_id:v.dish_id, photo_season:v.photo_season, pantry_id:v.pantry_id}:i;
}
