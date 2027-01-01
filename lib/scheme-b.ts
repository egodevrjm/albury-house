// Private story geography, Scheme B revision 02. The public tour and media stay independent.
type Row = Record<string, any>;
export const B1 = "upper-basement", B2 = "lower-basement";
const listen = "wine-spirits-listening-lounge", taste = "wine-spirits-tasting-room";
const laundry = "laundry-garment-care";
const staff = "staff only";
export const b1CeilingFt = 20;
export const b1Ceiling = `${b1CeilingFt} ft above the main finished floor`;
export const pubProjection = "The 220-inch motorised, tensioned screen measures 16 × 9 ft (4.88 × 2.74 m). It drops over the centre of the stage, leaving both wings visible, and sits behind the DJ booth on club nights. A native 4K UHD laser projector (3840 × 2160, 12,000 lumens, up to 120 Hz) lowers from a concealed ceiling lift. The pub has its own playback equipment and custom Albury Acoustics sound. It shares the digital film library with The Victoria Bell Theatre. The two rooms can play different titles at the same time. Staff control the screen, projector and source from behind the bar or via the house intranet. Other sources include live television, satellite sport, streaming and gaming.";
export const footprint = { widthFt:100, depthFt:196, areaSqFt:19600, reachUnderGardenFt:131 };
export const history = "One broad 1860s villa was gradually altered, divided into Nos. 30 and 32 in the Edwardian period and extended. The basements were dug out in stages. The 2021–25 works reunited the house. Each basement now runs from Upper Phillimore Gardens in the south to the mews on Duchess of Bedford Walk in the north, beneath the whole house and garden. The Cedars is separate.";
export const floorText:Record<string,string> = {
  [B1]:"Iris named both basements Club Alex. B1 has a 20 ft ceiling throughout, measured from the main finished floor. From the lobby the green doors of The Prince’s Head are straight ahead. The Glass Staircase serves the foyer opposite The Victoria Bell Theatre. No Change Given opens to both the lobby and the pub. The Tasting Room opens off the bar. The club stair continues to Albury Spa on B2. The staff route connects the event kitchen, backstage room, receiving, six-bay garage, staff kitchen, staff room and goods lift. The laundry is downstairs on B2. The overnight staff rooms are on the third floor.",
  [B2]:"Albury Spa is one continuous guest facility. The club stair, separate spa stair and passenger lift open onto the dry landing. Walk north through the Long Gallery and Winter Garden to the loggia, Garden Bar and pool. Enclosed studios are west, with yin yoga, treatments and the thermal suite east. A glazed wet walk connects pool and hot rooms. Staff use the east passage and south landing for laundry, reserve cellar and plant."
};
export const theatre = {
  name:"The Victoria Bell Theatre", seats:30, rows:6, seatsPerRow:5, screenWidthFt:24, clearHeightAtScreenFt:b1CeilingFt,
  projectionBooth:"10 × 30 ft east booth behind the last row with film preparation bench. The 12 × 12 ft archive is across the staff landing.",
  projectionFormats:["70mm","35mm","DCI 4K laser"], film:"Two dual-gauge Philips DP70 projectors with changeover",
  audio:"Custom Albury Acoustics. Five screen speakers, twelve side surrounds, four rear surrounds, eight overheads and four subwoofers. Original mono, stereo and magnetic film sound, Dolby Stereo, Dolby Digital, DTS and SDDS where the print and playback media support them. Digital 5.1, 7.1 and Dolby Atmos. A separate home processor supports Dolby TrueHD, DTS-HD Master Audio and DTS:X. The projectionist preserves the original mix.",
  playback:"Independent of The Prince’s Head. Both can play different titles simultaneously from the same digital library."
};
type Spec={floor:string;name:string;description:string;image:string;size?:number[];aliases:string[];access?:string};
export const specs:Record<string,Spec> = {};
function room(floor:string,id:string,name:string,description:string,image:string,size?:number[],aliases:string[]=[],access?:string){
  specs[id]={floor,name,description,image,size,aliases,access};
}
room(B1,"club-lobby","Club lobby","The enclosed stair passes Tracey Emin’s red neon, You Were Always Coming Home. The painted sign sits on the left-hand green door above the brass handle. The lift is on the right facing the pub. The cinema approach and arcade entrance are on the left. The foyer counter leaves the line to the green doors clear.",
  "Parquet leads to green double doors. The sign hangs above the brass handle on the left door. The bronze lift is on the right, opposite the arcade entrance and the curved foyer counter.");
room(B1,"bar-games-room","The Prince’s Head","Rocco named the pub The Prince’s Head. Iris commissioned the hand-painted sign on the left-hand green door as a housewarming present. It shows Alex in profile beneath a coronet, flanked by a lion and a unicorn. The room measures 94 × 48 ft with a 20 ft ceiling. The permanent raised stage on the north wall measures 36 × 16 ft. The Welmar from the Freemasons Arms stands at floor level beside the east wing. Two-way audio lines connect the stage and piano to the Studio Albury control room. The stage door leads to a 14 × 18 ft backstage room. The pub has its own air supply and is acoustically isolated from the dance studio below. The Tasting Room opens off the east bar. The limestone counter has six green stools beneath copper pendants. At the west end there’s a 9 ft billiards table, a 16 ft shuffleboard, two Bally pinballs, a 1956 Wurlitzer, darts and table football. The door between the banquette and the shuffleboard leads to No Change Given. Seven café tables, eighteen chairs, the banquette and bar stools seat about 29. For dinner the team bring in modular oak tables and oxblood dining chairs from a separate furniture bay. The Long Table seats 24–32, Twin Tables 48 and The Banquet 64. The bar stays open and the event kitchen serves dinner. At the story opening, Alex’s eight Leica prints, including On the House (AW-661) and A Commission (AW-436), are still private. He hangs them later, without announcing it. The date and the first guest to notice them depend on the story. The pub photographs showing the prints record that later arrangement. The original concert posters and the photograph above the Welmar stay in place. Each signed print has a slim black frame, a white mount and its AW number in pencil. Display in the house does not make the archive public.",
  "The green doors face the raised stage. The Welmar stands on the floor beside its east wing. The limestone bar runs along the right, with billiards, shuffleboard, darts, table football, two Bally pinballs and the Wurlitzer on the left. The arcade door is between the banquette and the shuffleboard.",[94,48],["Prince's Head","bar and games room","pub","games room"]);
room(B1,"no-change-given","No Change Given","No Change Given is the 50 × 30 ft free-play arcade. Allow 40 guests at a party, including the people playing. The 1,500 sq ft room has four linked racing seats, three upright cabinets, five pinballs, two ball lanes, air hockey and a photo booth. The games flank a clear central aisle. A change machine dispenses souvenir brass tokens bearing Alex’s profile. The machines stand on resilient feet. Acoustic doors open separately to the club lobby and the west games end of the pub, so the arcade can stay open during a gig. The Hangout keeps its own games upstairs.",
  "Four linked racing seats face the north wall. Light from the cabinets falls across the central aisle, the pinball glass and the curtain of the photo booth. A brass souvenir token bearing Alex’s profile sits in the change tray.",[50,30],["arcade","games arcade","free play"]);
room(B1,taste,"The Tasting Room","A door beside the pub bar leads to a ten-place limestone table under a copper pendant, bronze-mesh walnut cabinets, chilled Limestone Springs mixers and Wade Tollison’s Springhead. A staff door opens to the east passage. The listening corner has two leather chairs, Persian rug, turntable, all 200 records and Mirela Dragan’s portrait. Studio Albury’s Rec Room remains the main listening space. The reserve cellar is on B2.",
  "The copper pendant lights a ten-place limestone table and the glass of the walnut cabinets. Two leather chairs stand on a Persian rug beside the turntable and record shelves. Dragan’s portrait hangs above them.",[24,20],["tasting room","wine tasting room","listening room","The Listening Room","listening lounge",listen]);
room(B1,"cinema-approach","Cinema approach","The south-west passage leads left from the club stair to the theatre, past the navy bench and KAWS print. The foyer bar is open to the approach.",
  "A cream and navy KAWS print hangs above the navy bench. Brass lettering over the doors spells out The Victoria Bell Theatre. Bronze step lights lead into the auditorium.",[78,6]);
room(B1,"glass-staircase","The Glass Staircase","Open foyer bar named for Victoria Bell’s film. The eight-foot black marble counter has a popcorn machine, extraction and chilled drinks storage. The route to the pub and arcade stays clear.",
  "Light from the popcorn cabinet falls on the black marble counter. Victoria Bell’s Paramount portrait hangs beside the brass lettering. The navy bench is visible down the passage.",[18,12],["foyer bar","cinema bar","popcorn"]);
room(B1,"cinema",theatre.name,"Named for Alex’s great-grandmother Victoria Bell. Six rows of five navy velvet seats face a 24 ft acoustically transparent screen on the west wall with variable masking and curtains. Two entry-level seats are removable. The rake rises over a level slab, with 20 ft clear at the screen. The cellar and laundry below have independent ventilation. Bell Theatre Services installed two dual-gauge Philips DP70s for 35 mm and 70 mm changeovers and a DCI 4K laser projector. "+theatre.audio+" "+theatre.playback,
  "Six rows of five navy seats descend towards a wide, masked screen between drawn-back curtains. Bronze strips and amber aisle lights mark the steps.",[48,30],["The Cinema","cinema","theatre","Victoria Bell Theatre","screening room","70mm","35mm"]);
room(B1,"projection-booth","Projection booth",theatre.projectionBooth+" "+theatre.film+" and a central DCI 4K laser machine face west through separate ports. Staff enter from the landing.",
  "Across the film bench, two tall DP70s flank a compact digital projector. Reels, inspection light, sound rack and three ports face the auditorium.",[10,30],["film booth"],staff);
room(B1,"film-archive","Film archive","A compact climate-controlled store for selected prints across the staff landing from the booth. Preparation takes place in the booth.",
  "Film cans lie flat on low labelled shelves behind a solid door opposite the booth.",[12,12],["film store"],staff);
room(B1,"backstage-store-preparation-room","Backstage","A 14 × 18 ft store and preparation room immediately behind the north stage. Performers come through from the stage or the mews service corridor. The pub has its own band instruments, microphones, PA and DJ equipment. Players can change the drum setup, plug in a bass or take just a microphone to the stage. The Welmar upright stays at floor level east of the stage. The service kitchen behind the bar is a separate room.",
  "Stand in the stage doorway looking north. The walnut instrument cupboards run down the left, with brass catches, lit shelves and low drawers. The green panelled wall on the right has a break between the equipment bays for an oxblood leather bench beneath a tall brass-framed mirror. Warm vertical lights illuminate faces at the mirror. A short shelf and coat hooks occupy the return beside the corridor door. There is room to open a microphone case on the bench while someone else carries a guitar straight through. Herringbone timber runs continuously between the two doors. The long view towards the corridor should stay open, with the drum cases, decks, monitors and folded booth inside the side fittings.",[14,18],["backstage","bar store","backstage store","store behind the bar"],"performers and staff");
room(B1,"event-kitchen-pantry","Event kitchen and pantry","The service kitchen opens into the bartender’s aisle and onto the mews service corridor. Staff have their own kitchen by the staff room.",
  "A preparation counter runs from the bar door towards the pantry and the entrance from the service passage.",[20,18],["event kitchen","service kitchen"],staff);
room(B1,"mews-garage-loading-court","Mews garage and loading court","A screened ramp from Duchess of Bedford Walk descends west under traffic-light control, one direction at a time. The west apron opens south onto the service court. Six side-by-side 10 × 20 ft bays face the court. Receiving and unloading are at the east end. Alex’s midnight-green Vanquish parks here. The ramp and garage span the pool hall on transfer beams, with separate ventilation. The laundry is beside the B2 goods lift.",
  "Six bays face a clear turning aisle. The screened ramp rises at the west end, opposite the loading area and separate pedestrian entrance to the east.",[60,20],["garage","mews garage","service yard","loading court","six bays"],staff);
room(B1,"service-core","Service corridor and goods lift","The six-foot east passage connects the cross-corridor, mews yard, receiving, event kitchen, backstage, Tasting Room service door and south staff landing. The goods lift and back stair continue to the B2 laundry and cellar.",
  "The goods lift opens onto a service corridor screened from the passenger lobby.",undefined,["goods lift","service passage"],staff);
room(B2,laundry,"Laundry and garment care","The 408 sq ft household laundry is on the B2 south staff landing beside the goods lift. Used linen arrives at the east door. Machines east of the auditorium sit on isolated bases with separate drains and extract. Folding, pressing and clean dispatch run west to a second door. The sealed west wall separates the cooled cellar. Staff move clean and used linen on separate runs in covered carts. The third-floor linen workroom and B2 spa linen store are separate.",
  "The washer doors and lidded return carts stand near the lift. Beyond the folding bench, a pressing station and a rail of finished shirts flank the west door.",[34,12],["laundry","garment care","house laundry"],staff);
room(B2,"reserve-wine-spirits-cellar","Reserve wine and spirits cellar","Full-height racks below the theatre and a separately alarmed inner vault contain Crispin Vale’s opening stock of about 1,900 bottles, including 78 individually scheduled bottles and large formats and 72 bottles of Hatfield Alex Wilson 21-Year. The cellar has independent cooling and a sealed wall against the laundry. Cases go by goods lift to the Tasting Room.",
  "Dense racks line the west side. A clear aisle for cases leads to the secure inner vault at the east end.",[36,12],["wine cellar","reserve cellar","vault"],"household and authorised staff");

room(B2,"spa-arrival-gallery","Spa arrival gallery","From the B1 lobby the club stair descends one flight to the dry landing, alongside the passenger lift and private spa stair. A bench and robe point lead past the gym into the Long Gallery, which opens into the Winter Garden and continues as a pool loggia. No reception desk. A separate treatment lobby opens to the east.",
  "Oak benches and folded robes line the route from the bronze lift to the trees of the Winter Garden. Teal light from the pool is visible at the far end.",undefined,["Long Gallery","spa arrival","arrival gallery","robe point"]);
room(B2,"winter-garden","Winter Garden","The 700 sq ft planted heart of the spa connects the gallery and pool loggia. Curtained glass frames the Dance Studio west and yin yoga east. The gym, thermal walk and treatment lobby have independent access. Guests can sit here without interrupting a class.",
  "Mature trees rise from planted stone beds beneath a luminous ceiling. Beyond the timber bench and low table, linen curtains frame a view of the ballet barre through glass.",[20,35],["indoor garden"]);
room(B2,"dance-studio","Dance Studio","The Dance Studio is a 40 × 35 ft room for Alex’s regular ballet, tap and contemporary classes. He has danced since he was a toddler. The ceiling is 15 ft high. A charcoal dance surface covers the sprung floor, with removable boards for tap. There are two barres, curtained mirrors and a black Yamaha U3 upright against the timber end wall for an accompanist. The wall-mounted house tablet lets Alex or his teacher select a song or playlist, replay a passage, adjust the volume of the dedicated Albury Acoustics sound system, and set the lights, temperature and ventilation for this room alone. The studio has an isolated shell below the pub stage, a separate air supply, audio lines to Studio Albury and three rehearsal cameras that are off by default. The garden curtains close for privacy. The entrance is off the loggia.",
  "The Winter Garden is visible through glass behind the linen curtains. A long barre runs beside the charcoal dance surface. A black Yamaha U3 upright stands against the timber end wall. The removable tap boards stow flat.",[40,35],["dance","ballet studio","tap studio","rehearsal studio"]);
room(B2,"professional-gym","Professional gym","The 1,600 sq ft gym has a sled strip, free weights, cables, cardio stations and two isolated lifting platforms clear of shared walls. It opens to the gallery, Winter Garden and Pilates lobby. Three framed black-and-white press photographs of boxers date from the 1940s to the 1960s.",
  "Two lifting platforms face a mirrored strength wall. The sled strip runs along the west side and cardio equipment occupies the north end. Three framed boxing prints hang in the gym.",[40,40],["gym","weights"]);
room(B2,"pilates-studio","Pilates studio","Four reformers and floor space for instruction share a dedicated studio off the south gym lobby. The apparatus stays set up between classes.",
  "Four parallel reformers on warm timber with a low equipment cupboard, soft lighting and a clear teaching aisle.",[24,21],["pilates","reformer pilates"]);
room(B2,"yin-yoga","Yin yoga","Six long mats, bolsters, blocks and folded blankets occupy a quiet room east of the Winter Garden. Linen curtains screen the glass for Alex’s yin yoga and breath work.",
  "Garden light falls across six mats on oak. Bolsters and blankets sit on low shelves. The garden glazing can be screened completely.",[22,20],["yoga","yin","yoga studio"]);
room(B2,"recovery-mobility-lounge","Recovery and mobility","Beside the Pilates studio near the dry landing. Mats, compression boots and three heated loungers support post-training recovery.",
  "Three recliners with rolled towels and compression boots face a low mobility bench.",[16,21],["recovery","mobility"]);
room(B2,"25-metre-lap-pool","25-metre lap pool","The 25 × 6 m pool runs east to west in a 94 × 36 ft hall. Two removable ropes give three lanes. Eight loungers and two double daybeds face the water on the south deck. The changing lobby, pool loggia, Garden Bar and wet walk are on that side. North–south transfer beams above the luminous ceiling span the hall without columns in the water. Garage and pool air are separate. Lighting is entirely artificial. A concealed screen has independent audio.",
  "Three lanes stretch over teal mosaic under four luminous ceiling panels. Eight loungers and two double daybeds stand along the deck, leaving the central loggia clear.",[94,36],["pool","swimming pool","lap pool"]);
room(B2,"pool-changing-suite","Pool changing suite","Two shared rooms each have 18 lockers, a shower, WC, bench and grooming counter. Across the changing lobby are four individual suites and a larger adaptable fifth. Access is from the pool loggia or deck.",
  "Two shared entrances face the pool. Opposite them are four private doors and the wider entrance to the accessible suite.",undefined,["changing","changing rooms"]);
room(B2,"wellness-hydration-lounge","Garden Bar","A self-service poolside café opening onto the loggia, with water, fruit, coffee and house cordials. Breakfast orders go through the house intranet. Staff bring trays from the goods lift via the east passage to the separate pantry. The shared threshold accommodates wet feet.",
  "Small tables stand between the pool loggia and a pale stone counter laid with glass carafes of cordial, fruit and cups. The pool is visible through the glass.",[22,20],["hydration lounge","hydration counter","pool café","pool bar","garden-bar"]);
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
  "A landscape hangs opposite the foot of the heated table. A screen separates the shower in the corner.",[14,26],["treatment room","massage"]);
room(B2,"physiotherapy-room","Physiotherapy room","A private clinical room between massage and the quiet lounge with an adjustable plinth, assessment space, storage and its own shower.",
  "An adjustable plinth sits clear of the wall with a stool, folded towels and a closed equipment cupboard.",[14,26],["physio","physiotherapy"]);
room(B2,"quiet-lounge","Quiet lounge","Five loungers off the treatment lobby. The room is enclosed against noise from the gym and pool.",
  "Five reading lights pick out three loungers along one side and two opposite. Folded throws rest at their feet.",[14,26],["quiet room"]);
room(B2,"spa-linen","Spa linen store","Clean robes and towels arrive by covered cart via the east staff passage. Closed returns go separately to the main laundry on the same floor.",
  "Tall shelves of folded white linen and a separate closed trolley by the service door.",[12,20],["towel store"],staff);
room(B2,"protected-service-passage","Protected service passage","The east staff passage and south landing connect the back stair and goods lift to laundry, cellar, plant, spa linen and the Garden Bar pantry without crossing the guest gallery.",
  "At the south landing, the laundry doors are immediately west of the lift. The cellar door is farther along the same wall.",undefined,["staff landing"],staff);
room(B2,"plant-water-systems","Plant and water systems","The north filtration and balance tank strip, local pool controls and house plant together occupy 1,122 sq ft. Distributed ventilation separates wet and dry rooms, laundry, garage and cellar. The drainage system includes twin sumps and attenuation tanks.",
  "Labelled valves, filtration vessels and control panels line the service side of the pool. There is clear working space beside the twin sumps.",undefined,["plant","pool services"],staff);

export function key(s:string){return s.toLowerCase().replace(/[’']/g,"").replace(/[^a-z0-9]+/g," ").trim().replace(/^the /,"");}
export function lookup(name:string){
  const id=name.split("/").pop()!;
  return Object.keys(specs).find(k=>[k,specs[k].name,...specs[k].aliases].some(n=>key(n)===key(id)));
}
export function floorId(name:string){
  return ["b1","upper basement","club alex","ub 1"].includes(key(name))?B1:
    ["b2","lower basement","lower ground","albury spa","lb 2"].includes(key(name))?B2:name;
}
export const mediaNote="For each photograph, visible_details describes the frame. The room description covers the current layout.";
export function photo<T extends Row>(p:T):T & Row {
  if(![B1,B2].includes(p.floor_id))return p;
  const id=p.room_id===listen?taste:p.room_id;
  const s:Spec|undefined=specs[id];
  if(!s)return {...p,image_description:p.visible_details,media_note:mediaNote};
  // Describe the actual photograph. The room record supplies the current layout.
  const detail=p.visible_details;
  return {...p,room_id:id,room_name:s.name,floor_id:s.floor,room_note:s.description,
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
    if(id==="cinema")Object.assign(r,{cinema:theatre,comfortableCapacity:30,seatingArrangement:"Six rows of five, including two removable seats",eventCapacity:{...r.eventCapacity,seated:theatre.seats}});
    if(id==="no-change-given"){
      r.comfortableCapacity=40;
      r.eventCapacity={standing:40,party:40,basis:"Comfortable party estimate, including players and spectators."};
    }
    if(id==="dance-studio")r.ceilingHeight="15 ft clear";
    if(id==="mews-garage-loading-court")r.parkingSpaces=6;
    if(id==="25-metre-lap-pool")r.water={lengthM:25,widthM:6,lanes:3};
    if(id==="pool-changing-suite")r.lockers=36;
    if(id===laundry&&!r.viewCount)delete r.tour_url;
    if(id===taste&&r.vinyl)r.vinyl={...r.vinyl,where:"Club Alex · Tasting Room listening corner",description:"Two leather chairs and the 200-record cabinet beside the tasting table."};
  }
  for(const r of out)if(r.sectionId===B1)r.ceilingHeight=b1Ceiling;
  return out;
}
export function section<T extends Row>(x:T){
  if(!floorText[x.id])return x;
  return {...x,description:floorText[x.id],...(x.id===B1?{ceilingHeight:b1Ceiling}:{}),dimensions:footprint,plan:null,planUrl:null,additionalPlans:[],floorPlanDocuments:[],
    layout:"Scheme B · north at the mews. The legacy tour plan predates this layout."};
}
export function house<T extends Row>(h:T,all:Row[]){
  const area={min:19600,max:19600};
  const level={...footprint,areaSqFt:area};
  const audio=h.audioSystems;
  const levels=h.levels.map((level:Row)=>({...section(level),roomCount:all.filter(r=>r.sectionId===level.id).length}));
  const main=all.filter(r=>levels.some((level:Row)=>level.id===r.sectionId));
  const indoor=main.filter(r=>r.localId!=="roof-terrace");
  return {...h,history,
    facts:h.facts.map((v:Row)=>v.label==="square feet internally"?{value:"68,200–69,200",label:"sq ft gross planning allowance, including ramp, yard and voids"}:v.label==="joined basements"?{...v,label:"full-footprint basements"}:v),
    dimensions:{...h.dimensions,totalInternalAreaSqFt:null,grossPlanningAreaSqFt:{min:68200,max:69200},
      basis:h.dimensions.basis,
      basementsAreaSqFt:{min:39200,max:39200},upperBasement:{...level,ceilingHeightFt:b1CeilingFt},lowerBasement:level},
    levels,
    mainHouseSpaces:{floorEntries:main.length,indoorSpaces:indoor.length,includesRoofTerrace:true,description:"Albury House has over 100 rooms and spaces across seven levels. The floor directory includes landings, service areas and grouped suites. It lists the roof terrace on the top floor. The garden and The Cedars are separate."},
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
