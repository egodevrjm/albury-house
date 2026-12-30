// Private story geography, Scheme B revision 02. The public tour and media stay independent.
type Row = Record<string, any>;
export const B1 = "upper-basement", B2 = "lower-basement";
const listen = "wine-spirits-listening-lounge", taste = "wine-spirits-tasting-room";
const laundry = "laundry-garment-care";
const staff = "staff only";
export const footprint = { widthFt:100, depthFt:196, areaSqFt:19600, reachUnderGardenFt:131 };
export const history = "One broad 1860s villa was gradually altered, divided into Nos. 30 and 32 in the Edwardian period and extended. The basements were dug out in stages. The 2021–25 works reunited the house. Each basement now runs from Upper Phillimore Gardens in the south to the mews on Duchess of Bedford Walk in the north, beneath the whole house and garden. The Cedars is separate.";
export const floorText:Record<string,string> = {
  [B1]:"Iris named both basements Club Alex. From the lobby face north towards the green doors of The Prince’s Head. The Victoria Bell Theatre is down the passage on the left. The Glass Staircase serves the foyer. No Change Given has doors to the lobby and pub. The Tasting Room opens off the bar. A separate east service passage connects the goods lift to the staff rooms, event kitchen, receiving, loading court and six-bay mews garage. Laundry is on B2. Overnight staff rooms are on the third floor.",
  [B2]:"Albury Spa is one continuous guest facility. The club stair, separate spa stair and passenger lift open onto the dry landing. Walk north through the Long Gallery and Winter Garden to the loggia, Garden Bar and pool. Enclosed studios are west, with yin yoga, treatments and the thermal suite east. A glazed wet walk connects pool and hot rooms. Staff use the east passage and south landing for laundry, reserve cellar and plant."
};
export const theatre = {
  name:"The Victoria Bell Theatre", seats:30, rows:6, seatsPerRow:5, screenWidthFt:24, clearHeightAtScreenFt:15,
  projectionBooth:"10 × 30 ft east booth behind the last row with film preparation bench. The 12 × 12 ft archive is across the staff landing.",
  projectionFormats:["70mm","35mm","DCI 4K laser"], film:"Two dual-gauge Philips DP70 projectors with changeover",
  audio:"Custom Albury Acoustics. Five screen speakers, twelve side surrounds, four rear surrounds, eight overheads and four subwoofers. Original mono, stereo and magnetic film sound, Dolby Stereo, Dolby Digital, DTS and SDDS where the print and playback media support them. Digital 5.1, 7.1 and Dolby Atmos. A separate home processor supports Dolby TrueHD, DTS-HD Master Audio and DTS:X. Retain the original mix.",
  playback:"Independent of The Prince’s Head. Both can play different titles simultaneously from the same digital library."
};
type Spec={floor:string;name:string;description:string;image:string;size?:number[];aliases:string[];access?:string};
export const specs:Record<string,Spec> = {};
function room(floor:string,id:string,name:string,description:string,image:string,size?:number[],aliases:string[]=[],access?:string){
  specs[id]={floor,name,description,image,size,aliases,access};
}
room(B1,"club-lobby","Club lobby","The enclosed stair passes Tracey Emin’s red neon, You Were Always Coming Home. The painted sign sits on the left-hand green door above the brass handle. The lift is on the right facing the pub. The cinema approach and arcade entrance are on the left. The foyer counter leaves the line to the green doors clear.",
  "At the foot of the stair, look north across parquet to the sign on the upper panel of the left-hand door, above the brass handle. The bronze lift is right and a brass arcade sign and marble foyer counter are left.");
room(B1,"bar-games-room","The Prince’s Head","The 94 × 48 ft pub has a 36 × 16 ft north stage. The east bar opens to the Tasting Room and the west games end to No Change Given. Darts and table football join the existing games. The pub has an isolated inner shell above the dance studio and its own air supply.",
  "Look from the green doors to the raised stage and floor-level Welmar, with the limestone bar on the right. On the left, the billiards table and shuffleboard lead to the arcade door. Keep both Bally machines, Wurlitzer, darts and table football in the games end.",[94,48],["Prince's Head","bar and games room","pub","games room"]);
room(B1,"no-change-given","No Change Given","The 1,500 sq ft free-play arcade opens separately to the club lobby and the west end of the pub. The pub door can close during a gig. Linked racers, classic upright cabinets, five pinballs, ball lanes, table games and a photo booth flank a clear aisle. A change machine dispenses a souvenir brass token bearing Alex’s profile. Cabinets stand on resilient feet behind acoustic doors. The Hangout keeps its own games.",
  "From the lobby, four linked racing seats face the north wall. Cabinet light falls on the clear aisle, pinball glass and curtained photo booth. Show the token in the change tray in a detail view.",[50,30],["arcade","games arcade","free play"]);
room(B1,taste,"The Tasting Room","A door beside the pub bar leads to a ten-place limestone table under a copper pendant, bronze-mesh walnut cabinets, chilled Limestone Springs mixers and Wade Tollison’s Springhead. A staff door opens to the east passage. The former Listening Room is now a corner here with two leather chairs, Persian rug, turntable, all 200 records and Mirela Dragan’s portrait. Studio Albury’s Rec Room remains the main listening space. The reserve cellar is on B2.",
  "Look across the ten glasses towards Springhead. Beyond the copper light, frame the two leather chairs, record cabinet, Persian rug and Dragan portrait together in the same room.",[24,20],["tasting room","wine tasting room","listening room","The Listening Room","listening lounge",listen]);
room(B1,"cinema-approach","Cinema approach","The south-west passage leads left from the club stair to the theatre, past the navy bench and KAWS print. The foyer bar is open to the approach.",
  "Cream and navy KAWS print over the navy bench, bronze step lights beyond the theatre doors and brass letters spelling The Victoria Bell Theatre.",[78,6]);
room(B1,"glass-staircase","The Glass Staircase","Open foyer bar named for Victoria Bell’s film. The eight-foot black marble counter has a popcorn machine, extraction and chilled drinks storage. The route to the pub and arcade stays clear.",
  "Warm light from the popcorn cabinet falls on black marble. Victoria Bell’s Paramount portrait hangs by the brass theatre lettering. Keep the navy bench visible down the passage.",[18,12],["foyer bar","cinema bar","popcorn"]);
room(B1,"cinema",theatre.name,"Named for Alex’s great-grandmother Victoria Bell. Six rows of five navy velvet seats face a 24 ft acoustically transparent screen on the west wall with variable masking and curtains. Two entry-level seats are removable. The rake rises over a level slab, with 15 ft clear at the screen. The cellar and laundry below have independent ventilation. Bell Theatre Services installed two dual-gauge Philips DP70s for 35 mm and 70 mm changeovers and a DCI 4K laser projector. "+theatre.audio+" "+theatre.playback,
  "From the top of the rake, look down six rows of five navy seats to a wide, masked screen between drawn-back navy curtains. Bronze strips and amber aisle lights mark the steps.",[48,30],["The Cinema","cinema","theatre","Victoria Bell Theatre","screening room","70mm","35mm"]);
room(B1,"projection-booth","Projection booth",theatre.projectionBooth+" "+theatre.film+" and a central DCI 4K laser machine face west through separate ports. Staff enter from the landing.",
  "Across the film bench, two tall DP70s flank a compact digital projector. Reels, inspection light, sound rack and three ports face the auditorium.",[10,30],["film booth"],staff);
room(B1,"film-archive","Film archive","A compact climate-controlled store for selected prints across the staff landing from the booth. Preparation takes place in the booth.",
  "Film cans lie flat on low labelled shelves behind a solid door opposite the booth.",[12,12],["film store"],staff);
room(B1,"backstage-store-preparation-room","Backstage","The stage-level door and mews corridor door connect the north stage to the staff route. The PA, drums, microphones, amps, guitars and DJ kit are kept here. Furniture has its own bay.",
  "Cases and guitar stands against the side walls leave the stage door and the corridor entrance clear.",[14,18],["backstage"],"performers and staff");
room(B1,"event-kitchen-pantry","Event kitchen and pantry","The service kitchen opens into the bartender’s aisle and onto the mews service corridor. Staff have their own kitchen by the staff room.",
  "From the bar door, look along the prep counter towards the pantry and the service entrance.",[20,18],["event kitchen","service kitchen"],staff);
room(B1,"mews-garage-loading-court","Mews garage and loading court","A screened ramp from Duchess of Bedford Walk descends west under traffic-light control, one direction at a time. The west apron opens south onto the service court. Six side-by-side 10 × 20 ft bays face the court. Receiving and unloading are at the east end. Alex’s midnight-green Vanquish parks here. The ramp and garage span the pool hall on transfer beams, with separate ventilation. The laundry is beside the B2 goods lift.",
  "From the east loading area, show the full bank of six bays, clear turning aisle, screened ramp at the far west and a separate pedestrian entrance. The Vanquish occupies one bay.",[60,20],["garage","mews garage","service yard","loading court","six bays"],staff);
room(B1,"service-core","Service corridor and goods lift","The six-foot east passage connects the cross-corridor, mews yard, receiving, event kitchen, backstage, Tasting Room service door and south staff landing. The goods lift and back stair continue to the B2 laundry and cellar.",
  "From the goods lift, look along the separate service route. Keep the passenger lobby out of sight.",undefined,["goods lift","service passage"],staff);
room(B2,laundry,"Laundry and garment care","The 408 sq ft household laundry is on the B2 south staff landing beside the goods lift. Used linen arrives at the east door. Machines east of the auditorium sit on isolated bases with separate drains and extract. Folding, pressing and clean dispatch run west to a second door. The sealed west wall separates the cooled cellar. Use covered carts and separate runs for clean and used linen. The third-floor linen workroom and B2 spa linen store are separate.",
  "From the staff landing, look past the folding bench to the washer doors and lidded returns by the lift. Show a pressing station and rail of finished shirts by the west door.",[34,12],["laundry","garment care","house laundry"],staff);
room(B2,"reserve-wine-spirits-cellar","Reserve wine and spirits cellar","Full-height racks below the theatre and a separately alarmed inner vault contain Crispin Vale’s opening stock of about 1,900 bottles, including 78 individually scheduled bottles and large formats and 72 bottles of Hatfield Alex Wilson 21-Year. The cellar has independent cooling and a sealed wall against the laundry. Cases go by goods lift to the Tasting Room.",
  "From the staff landing door, show the dense racks to the west and the secure inner vault at the east end. Keep the case route clear.",[36,12],["wine cellar","reserve cellar","vault"],"household and authorised staff");

room(B2,"spa-arrival-gallery","Spa arrival gallery","From the B1 lobby the club stair descends one flight to the dry landing, alongside the passenger lift and private spa stair. A bench and robe point lead past the gym into the Long Gallery, which opens into the Winter Garden and continues as a pool loggia. No reception desk. A separate treatment lobby opens to the east.",
  "From the bronze lift, look north past folded robes and oak benches to trees under artificial daylight. The framed view ends in teal pool light.",undefined,["Long Gallery","spa arrival","arrival gallery","robe point"]);
room(B2,"winter-garden","Winter Garden","The 700 sq ft planted heart of the spa connects the gallery and pool loggia. Curtained glass frames the Dance Studio west and yin yoga east. The gym, thermal walk and treatment lobby have independent access. Guests can sit here without interrupting a class.",
  "Mature trees rise from planted stone beds beneath a luminous ceiling. From the timber bench, look across a small table to linen curtains and the ballet barre behind glass.",[20,35],["indoor garden"]);
room(B2,"dance-studio","Dance Studio","A 1,400 sq ft rehearsal room for Alex’s regular ballet, tap and contemporary classes. He has danced since toddlerhood. An isolated shell and separate air supply sit below the pub stage. A floating base carries the sprung dance floor with removable tap boards. There is 15 ft clear, with barres, curtained mirrors, an upright piano, Studio Albury audio ties and three rehearsal cameras off by default. Draw the garden curtains for privacy. Enter from the loggia.",
  "From the Winter Garden through parted linen curtains, show the long barre, charcoal dance surface, upright piano and an unobstructed diagonal across the studio. The tap boards stow flat.",[40,35],["dance","ballet studio","tap studio","rehearsal studio"]);
room(B2,"professional-gym","Professional gym","The 1,600 sq ft gym has a sled strip, free weights, cables, cardio stations and two isolated lifting platforms clear of shared walls. It opens to the gallery, Winter Garden and Pilates lobby. Three framed black-and-white press photographs of boxers date from the 1940s to the 1960s.",
  "Across the two lifting platforms, frame the sled strip on the west, cardio equipment to the north and the three framed boxing prints.",[40,40],["gym","weights"]);
room(B2,"pilates-studio","Pilates studio","Four reformers and floor space for instruction share a dedicated studio off the south gym lobby. The apparatus stays set up between classes.",
  "Four parallel reformers on warm timber with a low equipment cupboard, soft lighting and a clear teaching aisle.",[24,21],["pilates","reformer pilates"]);
room(B2,"yin-yoga","Yin yoga","Six long mats, bolsters, blocks and folded blankets occupy a quiet room east of the Winter Garden. Linen curtains screen the glass for Alex’s yin yoga and breath work.",
  "Garden light falls across six mats on oak. Bolsters and blankets sit on low shelves. The garden glazing can be screened completely.",[22,20],["yoga","yin","yoga studio"]);
room(B2,"recovery-mobility-lounge","Recovery and mobility","Beside the Pilates studio near the dry landing. Mats, compression boots and three heated loungers support post-training recovery.",
  "Three recliners with rolled towels and compression boots face a low mobility bench.",[16,21],["recovery","mobility"]);
room(B2,"25-metre-lap-pool","25-metre lap pool","The 25 × 6 m pool runs east to west in a 94 × 36 ft hall. Two removable ropes give three lanes. Eight loungers and two double daybeds face the water on the south deck. The changing lobby, pool loggia, Garden Bar and wet walk are on that side. North–south transfer beams above the luminous ceiling span the hall without columns in the water. Garage and pool air are separate. Lighting is entirely artificial. A concealed screen has independent audio.",
  "Look along three lanes of teal mosaic under four luminous ceiling panels, with eight loungers and two daybeds clear of the central loggia. Keep daylight and exterior windows out of frame.",[94,36],["pool","swimming pool","lap pool"]);
room(B2,"pool-changing-suite","Pool changing suite","Two shared rooms each have 18 lockers, a shower, WC, bench and grooming counter. Across the changing lobby are four individual suites and a larger adaptable fifth. Access is from the pool loggia or deck.",
  "From the changing lobby, show two shared entrances towards the water, four private doors and the wider accessible suite opposite.",undefined,["changing","changing rooms"]);
room(B2,"wellness-hydration-lounge","Garden Bar","A self-service poolside café opening onto the loggia, with water, fruit, coffee and house cordials. Breakfast orders go through the house intranet. Staff bring trays from the goods lift via the east passage to the separate pantry. The shared threshold accommodates wet feet.",
  "Look from the loggia across small tables to a pale stone counter, glass carafes of cordial, fruit and cups. The pool is visible through glazing.",[22,20],["hydration lounge","hydration counter","pool café","pool bar","garden-bar"]);
room(B2,"vitality-pool","Vitality pool","A separate 16 × 12 ft jetted pool with submerged conversation seating sits south of the Garden Bar. Access from the wet walk and thermal walk keeps the lap lanes clear.",
  "Low jets disturb the water over the submerged bench. Warm light picks out the coping and a glazed door to the wet walk.",[22,18],["spa pool","hot tub"]);
room(B2,"hammam","Hammam","An enclosed warm room with a heated marble slab, bronze taps and individual bowls off the east end of the thermal walk.",
  "The central slab glows beneath a low luminous ceiling. Bronze taps and stone bowls line the side wall.",[14,15]);
room(B2,"thermal-walk","Thermal walk","Glazed doors separate the thermal suite from the Winter Garden. The wet walk leads north to the pool. Each room has its own door. From west to east the south side has sauna, steam, showers and plunge. The vitality pool and hammam are opposite.",
  "A wet stone passage, glazed doors, amber sauna light to the south and the blue-green vitality pool opposite.",[42,6],["thermal suite","wet walk","spa circuit"]);
room(B2,"sauna","Sauna","Tiered timber benches behind the first south door from the garden. Return to the thermal walk to reach steam, showers and plunge.",
  "Amber light under stepped timber benches, with a glazed door back to the thermal walk.",[9,15]);
room(B2,"steam-room","Steam room","An enclosed tiled room with an internal rinse between the sauna and showers. A separate door opens onto the thermal walk.",
  "Low diffused light through steam, a tiled bench and the internal rinse beside the door.",[8,15],["steam"]);
room(B2,"experience-showers","Experience showers","Three shower positions between the steam room and plunge open to the thermal walk.",
  "Three recessed overhead sprays and bronze controls above dark wet stone.",[7,15],["showers","rinse"]);
room(B2,"cold-plunge","Cold plunge","Full-immersion temperature-controlled basin with steps and a handrail beside the showers. Guests can enter directly from the thermal walk.",
  "Steps and a single handrail disappear into clear water at the east end of the suite.",[10,15],["plunge"]);
room(B2,"treatment-room","Massage room","A heated massage table, private shower and nineteenth-century wooded landscape occupy the first room off the treatment lobby.",
  "Look from the foot of the heated table to the landscape, with a screened shower in the corner.",[14,26],["treatment room","massage"]);
room(B2,"physiotherapy-room","Physiotherapy room","A private clinical room between massage and the quiet lounge with an adjustable plinth, assessment space, storage and its own shower.",
  "An adjustable plinth sits clear of the wall with a stool, folded towels and a closed equipment cupboard.",[14,26],["physio","physiotherapy"]);
room(B2,"quiet-lounge","Quiet lounge","Five loungers off the treatment lobby. The room is enclosed against noise from the gym and pool.",
  "Five reading lights pick out three loungers along one side and two opposite. Folded throws rest at their feet.",[14,26],["quiet room"]);
room(B2,"spa-linen","Spa linen store","Clean robes and towels arrive by covered cart via the east staff passage. Closed returns go separately to the main laundry on the same floor.",
  "Tall shelves of folded white linen and a separate closed trolley by the service door.",[12,20],["towel store"],staff);
room(B2,"protected-service-passage","Protected service passage","The east staff passage and south landing connect the back stair and goods lift to laundry, cellar, plant, spa linen and the Garden Bar pantry without crossing the guest gallery.",
  "At the south landing, the laundry doors are immediately west of the lift. The cellar door is farther along the same wall.",undefined,["staff landing"],staff);
room(B2,"plant-water-systems","Plant and water systems","The north filtration and balance tank strip, local pool controls and house plant together occupy 1,122 sq ft. Distributed ventilation separates wet and dry rooms, laundry, garage and cellar. Retain the twin sumps and attenuation systems.",
  "Labelled valves, filtration vessels and control panels along the service side of the pool. Keep clear working space by the sumps.",undefined,["plant","pool services"],staff);

export function key(s:string){return s.toLowerCase().replace(/[’']/g,"").replace(/[^a-z0-9]+/g," ").trim().replace(/^the /,"");}
export function lookup(name:string){
  const id=name.split("/").pop()!;
  return Object.keys(specs).find(k=>[k,specs[k].name,...specs[k].aliases].some(n=>key(n)===key(id)));
}
export function floorId(name:string){
  return ["b1","upper basement","club alex","ub 1"].includes(key(name))?B1:
    ["b2","lower basement","lower ground","albury spa","lb 2"].includes(key(name))?B2:name;
}
const specific:Record<string,string> = {
  "from-the-double-doors":"Seven little pools of light mark out the tables on the herringbone floor. Three tables sit nearest the low stage, then two pairs flank the approach. Eighteen oxblood chairs surround them. Billiards and the arcade door are on the left. Six green stools and the Tasting Room door are on the right. The Welmar stays on the parquet beside the stage.",
  "the-princes-head-sign":"A hand-painted profile of Alex on the upper panel of the left green door above the brass handle. Keep the bronze lift on the right of the approach.",
  "games-end":"Look past the cue rack and two framed prints to the Bally pinballs, Wurlitzer, darts, table football and the separate door to No Change Given beyond the shuffleboard.",
  "projector-screen":"The 16 × 9 ft screen covers the stage, with the ceiling lift down and the Welmar still on the floor to the east. Retain the football picture and seven table lamps.",
  "playback-controls":"At the bar, show the pub’s screen controls and separate source selection. The library is shared with the theatre. Playback is independent.",
  "17-screening-in-progress":"From behind six ascending rows of five, show silhouettes against the stars on the 24 ft screen. Low amber lights edge the steps.",
  "cinema-projection-booth-doorway":specs["projection-booth"].image,
  "the-projection-check":"The projectionist works at the lit bench between the reel machines and the viewing ports. Keep the digital projector in line with the centre port.",
  "03-wine-bourbon-lounge":"The two leather chairs and Persian rug form a listening corner of the Tasting Room. Let the edge of the limestone table show beyond the record cabinet.",
  "wine-spirits-listening-lounge-closer-perspective":"Frame Dragan’s portrait, the tonearm and cabinet of 200 records beside the chairs, with the copper pendant in the distance.",
  "pressing-a-jacket":"At the clean end of the B2 laundry, a jacket lies on the pressing board by the rail. The return carts stay at the far end.",
  "spa-descent":"The club stair arrives beside the passenger lift. Past the robe bench the dry route opens towards the planted Winter Garden.",
  "passenger-lift":"From the dry landing, look back at the bronze lift between the enclosed club stair and the separate spa stair.",
  "looking-back-to-the-house":"A swimmer looking south sees the pool loggia, Garden Bar, planting and pale glow from the Winter Garden beyond.",
  "dry-deck":"The eight loungers and two daybeds flank the approach. The pool loggia meets the wet walk behind glazed doors.",
  "thermal-circuit":specs["thermal-walk"].image,
  "10a-secure-trophy-reserve-detail":"Tight detail of the separately alarmed inner vault at the east end of the cooled cellar. Keep the laundry fully separated."
};
export const mediaNote="For each photograph, visible_details describes the frame. The room description covers the current layout.";
export function photo<T extends Row>(p:T):T & Row {
  if(![B1,B2].includes(p.floor_id))return p;
  const id=p.room_id===listen?taste:p.room_id;
  const s:Spec|undefined=specs[id];
  if(!s)return {...p,image_description:p.visible_details,media_note:mediaNote};
  const pub=id==="bar-games-room";
  const note=pub?(p.room_note??"").replace(/100 × 45 ft/g,"94 × 48 ft")+" "+s.description:s.description;
  const keepFrame=pub || ["work","alex"].includes(p.kind) || ["before-the-first-swim","13-morning-laps","09-pool-changing-shower-suite","second-changing-room","professional-gym-closer-perspective","14-training-session","twin-sumps","the-engineers-round","getting-the-stage-ready","04-sauna"].includes(p.view_slug) || (id==="event-kitchen-pantry"&&p.view_slug!=="from-the-bar");
  const detail=p.photo_edition==="scheme-b"?p.visible_details:specific[p.view_slug]??(keepFrame?p.visible_details:s.image);
  return {...p,room_id:id,room_name:s.name,floor_id:s.floor,room_note:note,
    room_aliases:[...new Set([...(p.room_aliases??[]),...s.aliases])],
    image_description:detail,media_note:p.photo_edition==="scheme-b"?"Scheme B photograph.":mediaNote};
}
// Images remain real, including their IDs and original file paths. Unphotographed spaces have zero views.
export function rooms(source:Row[]):Row[]{
  const out=source.filter(r=>r.localId!==listen);
  for(const [id,s] of Object.entries(specs)){
    const found=out.find(r=>r.localId===id&&[B1,B2].includes(r.sectionId));
    const r:Row=found??{id,localId:id,kind:"floor",outdoorAreaId:null,views:[],viewCount:0};
    if(!found)out.push(r);
    const name=s.floor===B1?"Club Alex":"Albury Spa";
    Object.assign(r,{sectionId:s.floor,floorId:s.floor,sectionName:name,floorName:name,level:s.floor===B1?"Upper Basement":"Lower Basement",
      access:s.access??r.access??"house guests",name:s.name,aliases:s.aliases,
      description:id==="bar-games-room"&&found?r.description:s.description,
      image_description:s.image,media_note:r.viewCount?mediaNote:"Written setting only. No photograph has been made for this room."});
    if(s.size){
      const [widthFt,depthFt]=s.size;
      r.dimensions={widthFt,depthFt,areaSqFt:widthFt*depthFt,basis:id==="mews-garage-loading-court"?"Parking bank only, excluding ramp and court":"Scheme B gross room allowance"};
    }
    if(id==="cinema")Object.assign(r,{cinema:theatre,comfortableCapacity:30,seatingArrangement:"Six rows of five, including two removable seats",ceilingHeight:"15 ft clear at screen"});
    if(id==="dance-studio")r.ceilingHeight="15 ft clear";
    if(id==="mews-garage-loading-court")r.parkingSpaces=6;
    if(id==="25-metre-lap-pool")r.water={lengthM:25,widthM:6,lanes:3};
    if(id==="pool-changing-suite")r.lockers=36;
    if(id===laundry&&!r.viewCount)delete r.tour_url;
    if(id===taste&&r.vinyl)r.vinyl={...r.vinyl,where:"Club Alex · Tasting Room listening corner",description:"Two leather chairs and the 200-record cabinet beside the tasting table."};
  }
  return out;
}
export function section<T extends Row>(x:T){
  if(!floorText[x.id])return x;
  return {...x,description:floorText[x.id],dimensions:footprint,plan:null,planUrl:null,additionalPlans:[],floorPlanDocuments:[],
    layout:"Scheme B · north at the mews. The legacy tour plan predates this layout."};
}
export function house<T extends Row>(h:T,all:Row[]){
  const area={min:19600,max:19600};
  const level={...footprint,areaSqFt:area};
  const audio="Albury Acoustics designed the Music Room, Studio Albury, Victoria Bell Theatre, Prince’s Head, Tasting Room listening corner, dance studio isolation and distributed household sound.";
  return {...h,history,
    facts:h.facts.map((v:Row)=>v.label==="square feet internally"?{value:"68,200–69,200",label:"sq ft gross planning allowance, including ramp, yard and voids"}:v.label==="joined basements"?{...v,label:"full-footprint basements"}:v),
    dimensions:{...h.dimensions,totalInternalAreaSqFt:null,grossPlanningAreaSqFt:{min:68200,max:69200},
      basis:"The two 19,600 sq ft gross footprints include ramp, yard and voids. Exact enclosed internal area is unmeasured.",
      basementsAreaSqFt:{min:39200,max:39200},upperBasement:level,lowerBasement:level},
    levels:h.levels.map((v:Row)=>floorText[v.id]?{...section(v),roomCount:all.filter(r=>r.sectionId===v.id).length}:v),
    cinema:{...h.cinema,...theatre},audioSystems:audio,
    designTeam:h.designTeam.map((v:Row)=>v.id==="albury-acoustics"?{...v,remit:audio}:v),
    staffAndService:h.staffAndService+" The six-bay garage and receiving are on B1. The household laundry and reserve cellar have separate doors off the B2 staff landing.",
    eventCapacity:{...h.eventCapacity,wholeHouseSpaces:h.eventCapacity.wholeHouseSpaces.map((n:string)=>n==="The Listening Room"?"No Change Given":n==="Cinema"?theatre.name:n)},
    floorPlanDocuments:h.floorPlanDocuments.map((v:Row)=>({...v,notes:"Archive study only. For both basements use the current MCP room and floor descriptions."}))};
}
// Reassign locations without altering print IDs, LP numbers, ownership, dates or catalogue links.
export function relocate<T extends Row>(item:T):T {
  const out:Row={...item};
  for(const field of ["setting","shelving","roomName","room","where","locationName","shelf"]){
    if(typeof out[field]==="string")out[field]=out[field].replace(/(?:The )?Listening (?:Room|Lounge)/gi,"The Tasting Room");
  }
  if(item.roomId===listen)out.roomId=taste;
  if(item.location?.roomId===listen)out.location={...item.location,roomId:taste,roomName:"The Tasting Room",placement:"Above the two leather chairs"};
  return out as T;
}
