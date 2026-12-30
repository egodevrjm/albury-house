import * as ground from "./raised-ground.js";
import * as scheme from "./scheme-b.js";
import { createRequire } from "node:module";
import { instrumentLibrary, referenceUse, guestRoomId, guestFloorId, PUBLIC_BASE_URL, getMenuForDate, getForecast, publishedRoom } from "./albury-data.js";
import { visualImages, type Visual } from "./visual-images.js";

const read = createRequire(import.meta.url);
type Photo = {
  valid_at_story_opening?:boolean; story_use?:string;
  image_id:string; room_id:string; room_name:string; floor_id:string; access:string; room_note:string;
  image_description?:string; media_note?:string; written?:boolean; view:string; view_slug:string; visible_details:string; tour_url:string; configuration?:string; room_aliases?:string[];
};
const tour:Photo[] = (read("../site/data/public/tour-photographs.json") as Photo[]).map(p=>ground.photo(scheme.photo(p)));
// Descriptions without images can be endpoints of a route, never photographic results.
const places = [...tour];
if (!tour.some(p=>p.room_id==="instrument-library")) {
  const r=instrumentLibrary();
  places.push({room_id:r.localId,room_name:r.name,floor_id:r.sectionId,access:r.access,
    room_note:r.description,room_aliases:["Studio Instrument Library","Studio Albury Instrument Library","The Instrument Library","ST08"],
    written:true,image_description:r.image_description,image_id:"",view:"",view_slug:"",visible_details:"",tour_url:r.tour_url});
}
for (const [id,s] of Object.entries(scheme.specs)) {
  if (tour.some(p=>p.room_id===id&&p.floor_id===s.floor)) continue;
  places.push({room_id:id,room_name:s.name,floor_id:s.floor,access:s.access??"house guests",
    room_note:s.description,room_aliases:s.aliases,written:true,image_description:s.image,
    image_id:"",view:"",view_slug:"",visible_details:"",tour_url:""});
}
const calendar: {dishes:Record<string, {versions:Record<string,string>; category:string}>} = read("../site/data/public/dining-calendar.json");
const staff: {id:string; name:string; role:string}[] = read("../site/data/public/staff.json").people;
const key = (s:string) => s.toLowerCase().normalize("NFKD").replace(/[\u0300-\u036f'’]/g,"").replace(/[^a-z0-9]+/g," ").trim();
const matches = (q:string, text:string) => key(q).split(" ").every(w=>key(text).includes(w));
type Detail = "brief"|"standard"|"full";
type Request = {room_id:string;floor_id?:string;configuration?:string;detail?:Detail};
type Filter = {detail?:Detail; query?:string; image_id?:string; offset?:number; limit?:number};
type RecordData = Record<string,unknown>;
const guidance = referenceUse;
const aliases:Record<string,string> = {"service kitchen":"event-kitchen-pantry","event kitchen":"event-kitchen-pantry","principal kitchen":"principal-kitchen-breakfast-room","club alex":"bar-games-room","princes head":"bar-games-room","bar and games room":"bar-games-room","listening room":"wine-spirits-tasting-room","tasting room":"wine-spirits-tasting-room","main staircase":"new-main-stair-hall","pool":"25-metre-lap-pool","private lounge":"private-lounge","writing room":"study-writing-room"};
function resolve(name:string, floor?:string){
  if(floor) floor=guestFloorId(floor);
  if(floor) floor=({"lower ground":"lower-basement","lower basement":"lower-basement","b2":"lower-basement","club alex":"upper-basement","upper basement":"upper-basement","b1":"upper-basement"} as Record<string,string>)[key(floor)]??floor;
  const pieces=name.split("/");
  if (pieces.length>1) {
    if (floor && floor!==pieces[0]) throw Error("Conflicting floor identifiers.");
    floor=pieces[0];name=pieces[1];
  }
  const id=scheme.lookup(name)??aliases[key(name)]??guestRoomId(name);
  if (id==="laundry-garment-care"&&floor===scheme.B1) floor=scheme.B2;
  const list=places.filter(p=>(!floor||floor===p.floor_id)&&[p.room_id,p.room_name,...(Array.isArray(p.room_aliases)?p.room_aliases:[])].some(v=>key(v)===key(id)));
  if (!list.length) throw Error("No tour photographs for "+name+". Use a room_id from list_rooms and its floor_id.");
  if(new Set(list.map(p=>p.floor_id+"/"+p.room_id)).size!==1) throw Error("Ambiguous room. Specify floor_id or floor/room.");
  return list[0];
}
function configuration(p:Photo, raw?:string) {
  if(p.room_id==="dining-room"){
    if(!raw) return undefined;
    const val=key(raw);
    const config=({"12":"twelve",everyday:"twelve","16":"sixteen",extended:"sixteen","18":"eighteen",christmas:"eighteen",family:"eighteen"} as Record<string,string>)[val]
      ?? ["twelve","sixteen","eighteen"].find(n=>val.split(" ").includes(n));
    if(!config) throw Error("Choose twelve, sixteen or eighteen.");
    return config;
  }
  if(p.room_id!=="bar-games-room"){
    if(raw) throw Error("This room has no separate photographic configurations.");
    return undefined;
  }
  const value=key(raw??"speakeasy");
  const config=({"the long table":"long table","the banquet":"banquet","24":"long table","32":"long table","48":"twin tables","64":"banquet",normal:"speakeasy","live":"live music","club night":"nightclub","screen":"projection"} as Record<string,string>)[value]??value;
  if(!["speakeasy","live music","quartet","projection","nightclub","long table","twin tables","banquet"].includes(config)) throw Error("Choose speakeasy, live music, quartet, nightclub, projection, long table, twin tables or banquet.");
  return config;
}
function views(p:Photo, config?:string) {
  return tour.filter(v=>v.room_id===p.room_id && v.floor_id===p.floor_id && (!config||v.configuration===config));
}
const ref=(p:Photo)=>({valid_at_story_opening:p.valid_at_story_opening,story_use:p.story_use,image_id:p.image_id,view:p.view,description:p.image_description??p.visible_details,visible_details:p.visible_details,media_note:p.media_note,tour_url:p.tour_url});
const roomKey=(p:Photo)=>({reference_use:guidance,room_id:p.room_id,floor_id:p.floor_id,name:p.room_name,access:p.access,image_description:ground.settings[p.room_id]?.image??p.image_description,media_note:p.written?"Written setting only. No photograph available.":p.media_note});
const club = {
  orientation:"From the south lobby doors the fixed stage is straight ahead on the north wall. The east bar is on the right and the games end on the left. Looking back from the stage reverses those sides.",
  fixed_features:"A 36 × 16 ft stage, the floor-level mahogany Welmar at its east wing, the east-wall limestone counter with six bottle-green stools, the 13 ft oxblood banquette opposite the stage and the games area remain in place.",
  connections:"The north stage door leads backstage. The door behind the bartender leads to the service kitchen. The south double doors open to the stair and lift lobby. The west games end connects to No Change Given and the east bar to the Tasting Room.",
  finishes:"Bottle-green panelling, herringbone timber, brass, copper pendants and ribbed oxblood leather. Two concert posters hang to the left of the stage and a framed pianist hangs over the Welmar."
};
export function roomVisual(input:Request){
  const p=resolve(input.room_id,input.floor_id), config=configuration(p,input.configuration), list=views(p,config);
  const detail=input.detail??"standard";
  const r=publishedRoom(p.room_id,p.floor_id) as RecordData|undefined;
  const mode=config==="speakeasy"?"normal":config==="quartet"?"live-music":config?.replace(" ","-");
  const setup=(r?.configurations as RecordData[]|undefined)?.find(c=>c.id===mode);
  const chosen=detail==="brief"?list.slice(0,1):detail==="standard"?list.slice(0,3):list;
  return {...roomKey(p),configuration:config,room_note:p.room_note,photo_count:list.length,
    ...(config && detail!=="brief"?{layout:p.room_id==="dining-room"?r?.seatingArrangement:club,setup:config==="quartet"?list[0].visible_details:setup?.description}:{}),
    ...(detail==="full"?{dimensions:r?.dimensions??undefined,ceiling:r?.ceilingHeight??undefined,artworks:r?.artworks,connections:neighbours(p)}:{}),
    perspectives:chosen.map(ref),other_image_ids:list.slice(chosen.length).map(v=>v.image_id)};
}
export function perspective(input: Request & {perspective?:string;image_id?:string}) {
  const p=resolve(input.room_id,input.floor_id);
  if(p.written)return {...roomKey(p),matched:false,available:[],room_note:p.room_note};
  const config=input.configuration?configuration(p,input.configuration):undefined;
  const list=views(p,config);
  const term=input.perspective??"";
  const q=({"entrance":"from-the-double-doors","from the entrance":"from-the-double-doors","stage":"from-the-stage","bar":"evening-speakeasy","games":"games-end"} as Record<string,string>)[key(term)];
  const exact=list.filter(v=>input.image_id?v.image_id===input.image_id:[v.view,v.view_slug,v.image_id].some(s=>key(s)===key(term))||(p.room_id==="bar-games-room" && q===v.view_slug));
  const found=exact.length||input.image_id||!term?exact:list.filter(v=>matches(term,v.view+" "+v.view_slug));
  if(found.length!==1) return {...roomKey(p),matched:false,available:(found.length?found:list).map(v=>({valid_at_story_opening:v.valid_at_story_opening,story_use:v.story_use,view:v.view,image_id:v.image_id,configuration:v.configuration}))};
  const v=found[0];return {...roomKey(p),matched:true,configuration:v.configuration,...ref(v),room_note:p.room_note};
}

// Edges describe documented connections, including approaches across a lobby.
// Never infer a door from neighbouring rectangles on the schematic.
const edges: [string,string,string][] = [
 ["private-vestibule","private-gallery","The oak door separates the shared landing from the gallery."],
 ["private-gallery","private-lounge","The west opening frames the sofa and the open score on the Steinway."],
 ["private-gallery","study-writing-room","Sliding doors on the street side lead into the writing room."],
 ["private-gallery","library-awards-secure-collection","The reading room is on the street side of the gallery."],
 ["private-gallery","roof-terrace","The north passage runs beside the dressing room to the glazed terrace doors."],
 ["private-suite-lobby","alexs-bedroom","The foot of the bed is visible through the bedroom doorway."],
 ["private-suite-lobby","principal-bathroom","The white bath shows through the separate bathroom door."],
 ["private-suite-lobby","current-season-dressing","The brass rail is visible beyond the end of the runner."],
 ["street-arrival","entrance-reception-hall","The front door opens from the forecourt into the raised-ground hall."],
 ["entrance-reception-hall","new-main-stair-hall","The main stair starts on raised ground. A seven-foot-wide cross corridor runs behind the stairs."],
 ["entrance-reception-hall","music-room","On entering from the street, the Music Room is on the left."],
 ["entrance-reception-hall","guest-salon-media-room","On entering from the street, The Snug is on the right."],
 ["entrance-reception-hall","formal-drawing-room","Turn left along the cross corridor behind the stairs. The drawing room is on the street side beyond the Music Room."],
 ["entrance-reception-hall","principal-kitchen-breakfast-room","Walk past the stair and across the cross corridor. The arch ahead frames the breakfast bay."],
 ["entrance-reception-hall","dining-room","Cross the seven-foot corridor behind the main stair. The smaller opening to the right of the breakfast arch leads to the dining room."],
 ["principal-kitchen-breakfast-room","butlers-pantry-dining-service-lobby","Service passes from the kitchen into the butler’s pantry."],
 ["butlers-pantry-dining-service-lobby","dining-room","The pantry provides the dining room service entrance."],
 ["music-room","garden-room","Leave the Music Room through its rear door and turn left along the cross corridor. The Garden Room opens on the right and leads out to the terrace."],
 ["garden-room","rear-terrace","Bronze-framed doors slide clear at the flush western threshold onto the terrace lounge."],
 ["principal-kitchen-breakfast-room","rear-terrace","The glazed breakfast bay doors slide back onto the level terrace. The dining table and bar are to the east."],
 ["butlers-pantry-dining-service-lobby","rear-terrace","The pantry service door opens beside the eastern terrace dining area and bar."],
 ["butlers-pantry-dining-service-lobby","rear-service-landing","The service door connects the pantry to the raised-ground goods lift and back stair."],
 ["dining-room","rear-terrace","Garden doors connect the dining room to the terrace."],
 ["rear-terrace","garden-lawn","The terrace steps face the lawn."],
 ["garden-lawn","east-garden-border","The border path runs past the bench and pleached limes."],
 ["east-garden-border","the-cedars","The gravel path passes through the yew arch into the garden at No. 34."],
 ["main-acoustic-lobby","instrument-library","The sound lock leads directly between the main lobby and the library."],
 ["instrument-library","live-tracking-room","Six-foot double doors open into the live room beside the voice booth."],
 ["main-acoustic-lobby","rec-room","The lounge door is on the street side of the library sound lock."],
 ["main-acoustic-lobby","live-tracking-room","The passage beside the machine room bypasses the library."],
 ["main-acoustic-lobby","rear-acoustic-service-lobby","A 4½ ft passage links the lobbies past the WC, coat and cleaning stores."],
 ["main-acoustic-lobby","technical-instrument-storage","The technical store opens off the live-room passage beside the machine room."],
 ["new-main-stair-hall","main-acoustic-lobby","One flight up from raised ground leads to Studio Albury."],
 ["new-main-stair-hall","club-lobby","The open stair ends at raised ground. Take the separate enclosed stair beside the lift past the red Emin neon."],
 ["club-lobby","spa-arrival-gallery","The club stair continues down one flight from the B1 lobby to the dry side of Albury Spa on B2."],
 ["new-main-stair-hall","spa-arrival-gallery","The separate spa stair and passenger lift also give direct access to B2."],
 ["club-lobby","bar-games-room","Green double doors lead into The Prince’s Head. The painted sign is on the left-hand door above the brass handle as you approach from the lobby."],
 ["club-lobby","cinema-approach","Facing The Prince’s Head, the cinema is to the left."],
 ["cinema-approach","cinema","The guest approach ends at the screening room doors."],
 ["bar-games-room","event-kitchen-pantry","The service kitchen door is at the rear of the bartender’s aisle."],
 ["bar-games-room","backstage-store-preparation-room","The stage door is at platform level in the north wall."],
 ["staff-room-changing","staff-kitchen","An adjoining door connects the staff kitchen."],
 ["protected-service-passage","reserve-wine-spirits-cellar","The service passage gives access without crossing the pool deck."],
 ["protected-service-passage","plant-water-systems","Plant is reached from the protected passage."],
 ["club-lobby","no-change-given","The arcade opens on the left before the pub doors."],
 ["no-change-given","bar-games-room","The second arcade door opens to the west games end. Use the lobby if closed."],
 ["bar-games-room","wine-spirits-tasting-room","A door beside the bar leads to the Tasting Room."],
 ["club-lobby","glass-staircase","The foyer bar opens directly onto the lobby."],
 ["glass-staircase","cinema-approach","The marble counter faces the theatre approach."],
 ["club-lobby","powder-room","Follow the guest passage beside the foyer."],
 ["club-lobby","accessible-wc","The accessible WC has its own entrance off the guest passage."],
 ["spa-arrival-gallery","winter-garden","The Long Gallery opens into the planted court."],
 ["spa-arrival-gallery","professional-gym","The gym opens off the dry gallery."],
 ["spa-arrival-gallery","recovery-mobility-lounge","Use the studio lobby beside the robe point."],
 ["spa-arrival-gallery","pilates-studio","The studio lobby leads to the reformers."],
 ["professional-gym","pilates-studio","Use the shared studio lobby."],
 ["professional-gym","recovery-mobility-lounge","The south gym door opens into the studio lobby."],
 ["professional-gym","winter-garden","The northeast door opens beside the garden bench."],
 ["winter-garden","yin-yoga","The curtained door faces the garden."],
 ["winter-garden","dance-studio","The door is just north of the studio glass in the loggia."],
 ["winter-garden","25-metre-lap-pool","The pool loggia runs north to the deck."],
 ["winter-garden","wellness-hydration-lounge","The Garden Bar opens off the pool loggia."],
 ["winter-garden","pool-changing-suite","Use the western changing lobby off the loggia."],
 ["winter-garden","treatment-room","Use the first door in the treatment lobby."],
 ["winter-garden","physiotherapy-room","The middle treatment door leads to physio."],
 ["winter-garden","quiet-lounge","Follow the treatment lobby to the last door."],
 ["winter-garden","thermal-walk","Glazed doors separate the dry garden from the thermal walk."],
 ["25-metre-lap-pool","pool-changing-suite","Both shared rooms open onto the deck."],
 ["25-metre-lap-pool","wellness-hydration-lounge","Use the shared threshold on the south deck."],
 ["25-metre-lap-pool","thermal-walk","The wet walk runs alongside the pool loggia."],
 ["thermal-walk","sauna","The first south door opens into the sauna."],
 ["thermal-walk","steam-room","Use the second south door."],
 ["thermal-walk","experience-showers","The showers are between steam and plunge."],
 ["thermal-walk","cold-plunge","The plunge is at the east end."],
 ["thermal-walk","hammam","The hammam faces the plunge."],
 ["thermal-walk","vitality-pool","A separate door leads to the jetted pool."],
 ["service-core","protected-service-passage","The goods lift and back stair link the two staff landings."],
 ["protected-service-passage","laundry-garment-care","The return door is beside the lift. Clean linen leaves by the west door."],
 ["protected-service-passage","spa-linen","Follow the east staff passage to the linen store."],
 ["protected-service-passage","wellness-hydration-lounge","Staff can enter via the pantry."],
 ["service-core","projection-booth","Staff enter the booth off the south landing."],
 ["service-core","film-archive","The archive opens to the staff landing across from the booth."],
 ["service-core","mews-garage-loading-court","The east passage reaches the mews cross-corridor and court."],
 ["service-core","delivery-staging","Receiving opens off the mews service passage."],
 ["service-core","staff-room-changing","The staff room is on the cross-corridor."],
 ["service-core","wine-spirits-tasting-room","Staff use the separate east passage door."],
 ["service-core","event-kitchen-pantry","The event kitchen has a second door on the cross-corridor."],
 ["sauna","steam-room","Follow the wet route between these separate rooms."],
 ["steam-room","cold-plunge","The wet route continues past the steam room to the plunge."]
];
function neighbours(p:Photo){
  return edges.filter(([a,b])=>(a===p.room_id||b===p.room_id)&&(p.room_id!=="rear-service-landing"||p.floor_id==="raised-ground")).map(([a,b,note])=>({room_id:a===p.room_id?b:a,note}));
}
export function transition(input:{from_room_id:string;to_room_id:string;from_floor_id?:string;to_floor_id?:string;detail?:Detail}){
 const a=resolve(input.from_room_id,input.from_floor_id),b=resolve(input.to_room_id,input.to_floor_id);
 const queue=[{p:a,steps:[] as {room_id:string;note:string}[]}],seen=new Set<Photo>([a]);
 let route:typeof queue[number]|undefined;
 while(queue.length){
   const here=queue.shift()!;
   if(here.p===b){route=here;break}
   for(const link of neighbours(here.p)){
     const p=resolve(link.room_id,link.room_id==="rear-service-landing"?"raised-ground":undefined);
     if(seen.has(p)||(!/staff|service/i.test(a.access+" "+b.access)&&/staff|service/i.test(p.access)))continue;
     seen.add(p);queue.push({p,steps:[...here.steps,link]});
   }
 }
 const endpoint=(p:Photo)=>({...roomKey(p),room_note:p.room_note,view:p.written?undefined:ref(p)});
 return {from:endpoint(a),to:endpoint(b),route_documented:!!route,
   steps:route?.steps.map(step=>({...step,...(input.detail==="full"?{reference:resolve(step.room_id,step.room_id==="rear-service-landing"?"raised-ground":undefined).written?roomKey(resolve(step.room_id,step.room_id==="rear-service-landing"?"raised-ground":undefined)):ref(resolve(step.room_id,step.room_id==="rear-service-landing"?"raised-ground":undefined))}:{})}))??[],
   guidance:route?"Use the recorded approaches. A step may cross a lobby or passage.":"Only the endpoints are documented here. Do not invent a connecting door or turn."};
}

function present(v:Visual,detail:Detail){
 const {image_id,title,description,visible_details,room_id,floor_id,configuration,staff,activity,kind,dish_id,pantry_id,photo_season}=v;
 const base={valid_at_story_opening:v.valid_at_story_opening,story_use:v.story_use,image_id,title,kind,room_id,floor_id,activity,configuration,dish_id,pantry_id,photo_season};
 if(detail==="brief")return {...base,caption:description,visible_details};
 if(detail==="full")return {...v,room_context:room_id?resolve(room_id,floor_id).room_note:undefined};
 return {...base,caption:description,visible_details,staff,groups:v.groups};
}
function select(data:Visual[],f:Filter) {
 const id=f.image_id;
 const filtered=data.filter(v=>(!id||[v.id,v.path,v.id.replace(/^(alex|work)\./,"")].includes(id))
   && (!f.query||matches(f.query,[v.id,v.title,v.description,v.visible_details,v.room_name,v.room_id,v.groups?.join(" "),v.activity,v.staff?.map(s=>s.name+" "+s.role).join(" ")].join(" "))));
 const off=f.offset??0,limit=f.limit??(f.detail==="full"?4:6);
 const items=filtered.slice(off,off+limit).map(v=>present(v,f.detail??"standard"));
 return {total:filtered.length,offset:off,next_offset:off+limit<filtered.length?off+limit:null,items,reference_use:guidance};
}
type LocationFilter=Filter & {location?:string;room_id?:string;floor_id?:string;configuration?:string};
function locationSet(kind:"alex"|"work",input:LocationFilter){
 const location=input.room_id??input.location;
 const p=location?resolve(location,input.floor_id):undefined;
 const mode=input.configuration?configuration(p??resolve("bar-games-room"),input.configuration):undefined;
 return visualImages.filter(v=>v.kind===kind&&(!p||v.room_id===p.room_id&&v.floor_id===p.floor_id)
   &&(!input.floor_id||guestFloorId(input.floor_id)===v.floor_id)&&(!mode||mode===v.configuration));
}
export function alexVisual(input:LocationFilter & {group?:string}){
 return select(locationSet("alex",input).filter(v=>!input.group||v.groups?.some(g=>key(g)===key(input.group!))),input);
}
export function workingScene(input:LocationFilter & {activity?:string; staff_id?:string}){
 const data=locationSet("work",input).filter(v=>(!input.activity||matches(input.activity,v.activity+" "+v.title))
   &&(!input.staff_id||v.staff?.some(s=>key(s.id)===key(input.staff_id!)||key(s.name)===key(input.staff_id!))));
 return select(data,input);
}
const food=visualImages.filter(v=>["culinary","pantry","hospitality"].includes(v.kind));
type FoodFilter=Filter & {dish_id?:string;pantry_id?:string;kind?:string;date?:string};
function menuRefs(date:string){
 const menu=getMenuForDate(date);
 const list:{dishId:string; description:string;meal:string}[]=[];
 function collect(row:unknown,meal:string) {
   if (!row||typeof row!=="object") return;
   const item=row as RecordData;
   if(typeof item.dishId==="string")list.push({dishId:item.dishId,meal,description:String(item.main??item.description)});
   for(const field of ["pudding","vegan","standby"])collect(item[field],meal+" "+field);
 }
 for (const row of menu.meals) collect(row,String(row.meal));
 for (const row of menu.snackOptions) collect(row,"Snack");
 return {menu,list};
}
export function foodVisual(input:FoodFilter) {
 const dish=input.dish_id?.toUpperCase(),pantry=input.pantry_id?.toUpperCase();
 const dated=input.date?menuRefs(input.date):undefined;
 const data=food.filter(v=>(!dish||dish===v.dish_id)&&(!pantry||pantry===v.pantry_id)&&(!input.kind||v.kind===input.kind)
   &&(!dated||dish||pantry||input.image_id||!v.dish_id&&!!input.query||dated.list.some(d=>d.dishId===v.dish_id)));
 const result=select(data,input);
 return {...result,date:input.date,calendar_covered:dated?.menu.covered,calendar_season:dated?.menu.seasonLabel,
   reference_use:"Visible details describe the pictured version. Use the dated menu for service. Unlisted dishes, portions and presentation are not guaranteed.",
   items:result.items.map(row=>{
     const d=row.dish_id?calendar.dishes[row.dish_id]:undefined;
     const onMenu=dated?.list.filter(m=>m.dishId===row.dish_id);
     return {...row,category:d?.category,seasonal_versions:input.detail==="full"?d?.versions:undefined,
       dated_service:d&&dated?.menu.covered?onMenu:undefined,
       matches_photo_season:row.photo_season&&dated?.menu.covered?row.photo_season===dated.menu.seasonLabel:undefined};
   })};
}
type Scene=Request & {characters?:string[];date?:string;time?:string;meal?:string;include?:string[];dish_id?:string;activity?:string};
export function scene(input:Scene){
 const p=resolve(input.room_id,input.floor_id);
 const config=configuration(p,input.configuration);
 const chars=input.characters??[];
 const wants=(part:string)=>!input.include||input.include.includes(part);
 const limit=input.detail==="full"?4:input.detail==="brief"?1:2;
 const requested=chars.map(c=>{
   const person=staff.find(s=>key(s.id)===key(c)||key(s.name)===key(c));
   return person?{id:person.id,name:person.name,role:person.role}:{id:c};
 });
 const rank=(v:Visual)=>chars.filter(c=>matches(c,v.description+" "+(v.staff??[]).map(s=>s.name).join(" "))).length;
 const sorted=(items:Visual[])=>items.sort((a,b)=>rank(b)-rank(a));
 const ctx={...input,configuration:config,limit};
 const dated=input.date&&wants("food")?menuRefs(input.date):undefined;
 const hour=input.time?Number(input.time.slice(0,2)):undefined;
 const meal=input.meal??(hour===undefined?undefined:hour>=6&&hour<11?"Breakfast":hour>=12&&hour<15?"Lunch":hour>=18&&hour<23?"Dinner":"Snack");
 let food_context;
 if(wants("food")){
   const menu=dated?.menu;
   const relevant=dated?.list.filter(x=>!meal||x.meal.startsWith(meal));
   const picks=input.dish_id?[input.dish_id.toUpperCase()]:relevant?.map(x=>x.dishId)??[];
   const photos=picks.map(id=>food.find(v=>v.dish_id===id)).filter((v):v is Visual=>!!v);
   if(!input.dish_id&&meal==="Breakfast"&&menu?.covered)photos.push(...food.filter(v=>/breakfast-eggs|bethan-morning-pastries/.test(v.path)));
   food_context={calendar_covered:menu?.covered,season:menu?.seasonLabel,meal_filter:meal,filter_from_time:!!input.time&&!input.meal,
    kitchen_lead:menu?.kitchenLead,menu_url:menu?.menuUrl,breakfast:(!meal||meal==="Breakfast")?menu?.meals.find(r=>r.meal==="Breakfast")?.main:undefined,
    menu_choices:relevant,reference_photos:photos.slice(0,limit).map(v=>present(v,input.detail??"standard")),
    guidance:"Time narrows the menu search only. The menu and example plating do not establish what anyone ordered or ate."};
 }
 let lighting;
 if(wants("lighting")){
   let weather;
   if(input.date){
     try{const f=getForecast(input.date) as RecordData; weather={condition:f.condition,source:f.forecastUrl};}catch{weather=null}
   }
   const details=views(p,config).flatMap(v=>v.visible_details.split(/(?<=\.) /).filter(line=>/\b(light|lights|glow|lit|daylight|window\w*|lamps?|pendants?|dusk|sun\w*|shadow\w*|glazed|dark|illuminated)\b/i.test(line)).map(description=>({image_id:v.image_id,description})));
   lighting={observations:details.slice(0,limit),weather,guidance:"Lighting belongs to each photograph. Weather is a daily story reference, not a light reading at the requested time."};
 }
 const alex=()=>sorted(locationSet("alex",ctx)).filter(v=>!chars.length||chars.some(c=>["alex","alex wilson"].includes(key(c)))||rank(v)>0);
 const work=()=>sorted(locationSet("work",{...ctx,configuration:undefined})).filter(v=>!input.activity||matches(input.activity,v.activity+" "+v.title));
 return {...roomKey(p),room_note:p.room_note,date:input.date,time:input.time,configuration:config,
   architecture:wants("architecture")?roomVisual(input):undefined,
   character_references:wants("character_references")?{requested,photographs:select(alex(),ctx).items}:undefined,
   working_activity:wants("working_activity")?select(work(),ctx).items:undefined,
   food:food_context,lighting};
}
