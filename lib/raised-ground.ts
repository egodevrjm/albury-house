// Room settings and captions describe different levels of detail in the tour.
type Row = Record<string, any>;
type Setting = {name?:string; aliases?:string[]; description:string; image:string; details?:Row};
export const overview = "Studio Ashby’s 2022 brief was ‘make me a house for music and people’. The Great Hall brings the entrance hall, stair hall and cross corridor together for receptions. Music and conversation spill into the Music Room and the Drawing Room gallery. The Snug is for games and books. The Garden Room and breakfast bay open flush onto the same terrace. The dining room has its own service entrance through the butler’s pantry.";
export const gallery = "Alex collected from fourteen with advice from Lena Carr. Studio Ashby worked with AW Holdings to hang the collection before handover. The register gives the opening locations. For temporary exhibitions Lena can select works already owned, including pieces in storage, or arrange loans. Judith Crane and AW Assets handle the register, insurance and moves. A temporary display is an option until a particular hanging is recorded. Moving a work takes it off its usual wall.";
export const service = "Rafael Bellocq joined in January 2025 and specified both kitchens. The nine kitchen posts include two porters and two stewards shared with house service. The team can take a late afternoon request for dinner for 20 or 30. The main kitchen handles daily cooking. The B1 event kitchen supports parties. The house team can cover about 50 guests on the day. Standing contracts with Rhubarb Events and Stave cover up to 120 with a day’s notice. Larger parties need at least a week.";
export const packaging = "Studio Frith designed the professionally printed Albury House labels for the private pantry. The preserves and table sauces carry dark labels with gold lettering and the house emblem. Cordials have pale labels. Batch and date details are printed in-house from the templates. The commercial Bellocq Foods packaging is a separate design.";
export const media = "The room description covers the whole space. Each caption describes the view and arrangement in that photograph.";
const terrace = "The Garden Room, breakfast bay and terrace were designed together. The Garden Room’s bronze-framed glass doors slide back to both sides. In the breakfast bay the door slides behind the fixed glazing beside the straight banquette. Pale limestone runs level across the flush thresholds, with a slip-resistant finish outside. Heating, lamps and seating make each room complete in winter. In summer the separate Albury Acoustics zones can play together.";
const express = "Crispin’s team makes coffee here for the raised ground floor and terrace. The plumbed two-group espresso machine has filtered water, two grinders for regular and decaf, chilled milk, a cup warmer and Pella’s Brera blend. Filter coffee and tea have their own counter.";
export const settings:Record<string,Setting> = {
 "entrance-reception-hall":{
  name:"Great Hall · Entrance Hall", aliases:["Great Hall","The Great Hall","Entrance hall","entrance reception hall","cross corridor"],
  description:"The first thing on the left as you enter is Yoshitomo Nara’s Sleepless Nights above the olive velvet bench. Directly opposite, Fabienne Verdier’s Black Brush Gesture on Raw Canvas hangs above the Qing scholar’s rock on a pale console. The Great Hall is the main reception space for parties. The entrance hall, stair hall and seven-foot cross corridor form one continuous space. From the front door the Music Room is on the left and The Snug on the right. Beyond the stair, the arch frames the breakfast bay, with the dining room opening just to its right. Turn west for the Drawing Room and Garden Room, east for the guest cloakroom. Two long consoles take welcome drinks and canapés. Loose chairs and small tables move to the sides for arrivals. Flowers come from the flower room. The two halls share one party allowance of about 45 people.",
  image:"Just inside the front door on the left, Yoshitomo Nara’s Sleepless Nights hangs above the olive bench. A black scholar’s rock sits beneath Verdier’s brushstroke opposite. Two consoles with flowers and lamps flank the breakfast arch. Beyond them, amber glass hangs above the stair and daylight falls through the breakfast arch.",
  details:{reception:{includes:["entrance-reception-hall","new-main-stair-hall","cross corridor"],standingCombined:45,areaSqFtCombinedHalls:650,areaBasis:"Existing approximate allowance for the two halls. The corridor has no separate party allocation."}}
 },
 "new-main-stair-hall":{
  aliases:["Main stair hall","Great Hall staircase"],
  description:"The main stair hall is the inner part of the Great Hall. The central route stays clear during receptions. Concealed sound, dimmable pendants, picture lights and floor sockets allow for music and temporary service stations. The open stair starts here and rises to the acoustic lobby of Studio Albury. Behind the stair and passenger lift, the cross corridor runs past the breakfast and dining entrances. The enclosed stair beside the lift descends past Tracey Emin’s red neon to Club Alex, then to the spa. There is also a direct spa stair.",
  image:"The oak rail curls past Kiefer’s ochre and grey painting. Amber and smoked glass pendants hang above the bronze bench and parquet. The bronze lift doors catch the red light of You Were Always Coming Home. The Music Room and The Snug open on opposite sides of the hall."
 },
 "music-room":{
  aliases:["Music Room","instrument cupboard","instrument closet"],
  description:"A sitting room for making music together, on the left as you come into the Great Hall from the street. Anyone can open the climate-controlled cupboard beside the records. There is more behind the matching panels opposite the bay. The restored 1930s Steinway Model B from No. 30 sits by the windows. Usually people just call it the piano. The supper table doubles as a place to spread scores. The drinks cupboard is separate. Albury Acoustics plays the records. Concealed two-way lines let the studio record separate parts and send sound back into the room.",
  image:"From the hall, look towards the street windows. The record wall is on your left, the fireplace on your right. Warm light under the walnut shelves catches the brass drawer pulls and the edges of the sleeves. Three guitars and a cello are within reach at the near end. Further along are the turntable, amplifier and speakers, then the red-and-black Scully before the bay. Opposite, Miró’s marks on cream hang over the pale surround. Two deep brown leather sofas, striped armchairs and low blue stools close around a broad, worn red lacquer table on a patterned rug. The piano sits beyond that group in daylight. Turn back towards the inner wall for the supper table, a long stretch of flush walnut panels and the separate drinks cupboard near the hall. With the panels shut, the second half of the instrument cupboard disappears into the woodwork.",
  details:{instrumentCupboard:{access:"House instruments for guests and players. Alex’s personal collection is separate.",contents:["Steel-string, classical and twelve-string guitars","Electric guitars, electric bass and small practice amps","Violin, viola, cello and double bass","Mandolin, ukulele and accordion","Cajón, tambourines, shakers, brushes and small drums","Stands, stools, bows, tuners, strings, capos, leads and picks"]},ordinaryUse:"Playing, trying a phrase and stopping are commonplace. The instrument register holds the maker and family history for specific enquiries."}
 },
 "formal-drawing-room":{
  aliases:["Drawing Room","Drawing Room gallery","cocktail bar","temporary exhibitions"],
  description:"The Drawing Room occupies the west end of the street front. The high doors open to the hall. The mood is Capri, 1969. A curved aubergine sofa and a green sofa face a low lacquer table, with smaller seats in the windows and a six-place card table. Bookmatched doors reveal a cocktail bar with antique mirror, stone counter, sink, ice, cold drawers and glassware. A turntable, a selection from the house records and concealed speakers serve the room. Loose furniture moves back for dancing. The room doubles as a gallery, with picture rails, adjustable lighting and space for a temporary hang selected by Lena Carr.",
  image:"Chalk-white walls, ivory sling chairs, polished walnut, slim chrome and a flash of tomato red give the room the lightness of a late-sixties Italian villa. An opal glass light hangs over the seating. Motherwell hangs over the marble fireplace, Lam between the fire and window, Cecily Brown opposite. A small dark panel sits between the windows and a wood-fired jar stands by the hearth.",
  details:{gallery,records:"A portable deck connects to the room system. Records are drawn from the existing collection and keep their registered shelves."}
 },
 "guest-salon-media-room":{
  name:"The Snug",aliases:["Snug","The Snug","Guest Salon","Guest salon / media room","Guest Salon and Media Room","games cupboard","games closet"],
  description:"The Snug is on the right as you come in, east of the stair hall. The deep corner sofa seats eight to ten. Two reading chairs, a window seat, cushions, throws and an ottoman surround a low table. A round games table extends from six to eight. A full-height games cupboard and a wall of open bookshelves are within reach. There are trays, charging points, a snack cupboard and a small fridge. The television and consoles disappear behind timber panels. The Hangout upstairs is the usual shared television room.",
  image:"Navy upholstery, a patterned rug and a leather ottoman fill the centre. Lamplight falls on a book left open on the window seat. Ines Carvalho’s navy, rust and cream painting hangs beside the reading lamp. A round table stands beside the games cupboard, with shelves of novels, illustrated books and magazines along the wall.",
  details:{gamesCupboard:["Chess, backgammon, draughts, dominoes, mahjong, playing cards and poker chips","Uno, Dobble, Monopoly, Cluedo, Scrabble, Risk and Trivial Pursuit","Catan, Ticket to Ride, Carcassonne, Azul and Codenames","Articulate, Pictionary, Herd Mentality, The Chameleon and Taskmaster","Children’s games, jigsaws, puzzles, charades and drawing materials"],bookshelf:"Several hundred volumes fit here. The registered shelf of art and essays sits alongside circulating novels, crime, science fiction, biographies, photography, music, sport, film, graphic novels and children’s books. The reading selection changes."}
 },
 "garden-room":{
  description:"Across the corridor from the Music Room, the Garden Room opens onto the western terrace lounge. It takes its character from Villa Serena, Alex’s family summer home at Porto Cervo on Sardinia’s Costa Smeralda. The daybed, sofas and shaded table for six to eight work as well for an indoor lunch as for a long summer afternoon. The dresser holds glasses, water, juices and house cordials. Coffee comes from the butler’s pantry. There is no television. "+terrace,
  image:"Frank Bowling’s pink, orange and green painting hangs over the olive sofa. A shallow plaster arch frames a timber dresser. Linen, woven rush, sun-worn wood, granite bowls and terracotta pots pick up the pale stone of the floor. The same upholstery colours continue under the bronze canopy, with an uninterrupted sightline from the daybed to the lawn."
 },
 "principal-kitchen-breakfast-room":{
  name:"Main Kitchen and Breakfast Bay", aliases:["kitchen","Kitchen and breakfast bay","principal kitchen","main kitchen","breakfast room","breakfast bay","Rafael’s kitchen"],
  description:"Through the arch behind the Great Hall stair, the breakfast bay has a slim, straight olive banquette against the fixed garden glazing, six loose chairs and an oval table for ten, twelve at a squeeze. A dresser holds bread, pastries and house preserves beside a guest fridge. At least six feet of clear floor separates the table from Rafael’s working kitchen. The 15 × 5 ft island has five feet clear on all sides and no stools. The main coffee machine is through the door in the butler’s pantry. "+terrace+" "+service,
  image:"The breakfast bay looks onto the garden through bronze-framed glazing. The straight upholstered bench ends short of the sliding door on the right as you look out. A shaded pendant hangs low over oak and six chairs, with terracotta, timber and bowls of fruit on the dresser. The broad stone island leads back to green joinery, three black pendants, a dark range and a bank of ovens.",
  details:{breakfastSeating:{usual:10,maximum:12},kitchen:{chef:"Rafael Bellocq",departmentPosts:9,staffing:"Five cooks including Rafael, two dedicated porters and two shared stewards. Shifts vary.",equipment:["Professional range with gas, induction, plancha and solid top, concealed extraction and combination and conventional ovens","Island prep sink, chilled drawers, separate vegetable and cold prep, hot pass and plate warming","Bethan’s marble pastry bench, mixer, proving cabinet and baking ovens","Dry pantry, segregated cold storage, freezer space, blast chilling, vacuum packing, sous vide and preserves equipment","Separate wash-up and dirty returns"],dinner:"The dining room seats 12, 16 extended or 18 for family. A late call for 20–30 can use the Long Table in The Prince’s Head with service via the goods lift."}}
 },
 "butlers-pantry-dining-service-lobby":{
  aliases:["butlers pantry","butler’s pantry","coffee station","espresso machine"],
  description:"The butler’s pantry connects the kitchen to the dining room through concealed doors. Its own service door opens onto the terrace near the eastern dining table and bar. A fourth connection reaches the service landing and goods lift to the B1 event kitchen. "+express+" Trays stand on the fitted counters, leaving the full aisle clear for service and for opening the cupboards. There is a glasswasher, dishwasher, ice machine, wine and champagne refrigeration, plate warming and fitted storage for china, glassware, linen, silver and cutlery.",
  image:"Dark fitted shelves of glasses face white china across a clear aisle. A two-group espresso machine and twin grinders stand on stone beneath rows of warm cups. From the terrace door a strip of pale limestone and the bronze canopy are visible beyond the counter."
 },
 "guest-cloakroom-powder-rooms":{
  description:"The coat room and two guest WCs, one accessible, sit between The Snug and dining room, east along the cross corridor.",
  image:"A long bench sits beneath a rail of wooden hangers. Two doorways open to red walls, lit mirrors and stone basins."
 },
 "rear-terrace":{
  aliases:["rear terrace","kitchen terrace"],
  description:"A bronze canopy shelters the 100 × 30 ft limestone terrace. The Garden Room joins the twelve-seat western lounge. The breakfast bay opens separately onto the same terrace. At the east end the table seats fourteen beside the bar, with direct service from the butler’s pantry. Three shallow steps lead down to the lawn. "+terrace,
  image:"Pale stone and the line of the canopy carry the eye along the house. Low timber sofas sit outside the Garden Room. Through the next opening the straight olive breakfast banquette is visible. The long table, bar and pantry door lie to the east. The steps are at the lawn edge."
 }
};

export const landingArt:Record<string,string> = {
 "club-lobby":"On the approach from above, Tracey Emin’s red neon marks the stair. At the bottom, the painted portrait sign is fixed to the left pub door.",
 "spa-arrival-gallery":"The dry approach to the Long Gallery has wall space for temporary photographic prints before the Winter Garden. No individual work is assigned here at opening.",
 "new-main-stair-hall":"Kiefer’s monumental ochre and grey canvas follows the stair. The bronze bench sits beneath the pendants. At the front door, Nara’s Sleepless Nights on the left faces the Verdier and scholar’s rock on the right.",
 "main-acoustic-lobby":"At the studio landing, Lorenzo Battistel’s oil and gold leaf panel sets black squares and a pale disc against ochre.",
 "second-floor-landing":"Henrik Saelens’s tall pale canvas holds a single small figure. Mariam Qureshi’s dense ochre and umber abstract hangs in a dark frame over the bench.",
 "friends-floor-landing":"Maja Kowalczyk’s crowded figures hang above the rust bench. Luca Santangelo’s large colour photograph shows children in blue running up a Naples street.",
 "private-vestibule":"On the private landing Tomás Ibarra’s two black-and-white photographs show empty arcades and stairs. Nadia Belhadj’s charcoal arcs hang by the coat hooks."
};
export const landingList=Object.entries(landingArt).map(([roomId,text])=>({roomId,text}));
export function photo<T extends Row>(p:T):T & Row {
 const id=p.room_id, s=settings[id], art=landingArt[id];
 if(!s&&!art)return p;
 const room_note=s?.description??(p.room_note+" "+art);
 if(!s)return {...p,room_note};
 const names=new Set([...(p.room_aliases??[]),p.room_name,...(s.aliases??[])]);
 return {...p,room_name:s.name??p.room_name,room_note,room_aliases:[...names],
   image_description:p.visible_details,media_note:media};
}
export function apply(room:Row){
 const id=room.localId,s=settings[id],art=landingArt[id];
 if(art){
  room.landingArt=art;
  if(!s&&!room.description.includes(art))room.description+=" "+art;
 }
 if(!s)return;
 Object.assign(room,s.details??{},{description:s.description,image_description:s.image,media_note:media,
   aliases:[...new Set([...(room.aliases??[]),...(s.aliases??[])])]});
 if(s.name)room.name=s.name;
 if(id==="guest-salon-media-room"&&room.books)
   room.books={...room.books,name:"The Snug",description:"The registered shelf of art and essays forms part of the larger circulating bookshelf."};
}
export function labels<T extends Row>(item:T) {
 return {...item,packaging:{designer:"Studio Frith",brand:"Albury House",printing:"Professionally printed labels. Batch and date details are printed in-house.",
  design:item.category==="cordial"?"Pale house label.":/fruit preserves|house sauces|table condiments/.test(item.category)?"Dark label, gold lettering and the house emblem.":"Printed Albury House design for the product family."}};
}

export function location<T extends Row>(item:T):T{
 const updated:Row={...item};
 if(item.location?.roomId==="guest-salon-media-room")updated.location={...item.location,roomName:"The Snug"};
 for(const field of ["setting","shelving","roomName","room","where","shelf"]){
   if(typeof item[field]==="string"&&/guest salon/i.test(item[field])){
     updated[field]=item[field].replace(/guest salon( ?\/ ?media room)?/ig,"The Snug");
     updated.previousRoomName="Guest Salon";
   }
 }
 return updated as T;
}
