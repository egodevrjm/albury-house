import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

import {
  eventsForDate,
  getDateContext,
  getFloor,
  getOutdoorArea,
  getMenuForDate,
  getPantryItem,
  getRoom,
  getSummary,
  listEvents,
  listFloors,
  listOutdoorAreas,
  listPantry,
  listPartners,
  listRooms,
  listStaff,
  searchImages,
} from "../lib/albury-data.js";

test("summary exposes the complete Albury reference", () => {
  const summary = getSummary();
  assert.equal(summary.asOf, "2025-08-11");
  assert.equal(summary.totals.floors, 7);
  assert.equal(summary.totals.outdoorAreas, 1);
  assert.equal(summary.totals.tourSections, 9);
  assert.equal(summary.totals.permanentStaff, 48);
  assert.equal(summary.totals.scheduledSpecialists, 5);
  assert.equal(summary.totals.externalPartners, 15);
  assert.equal(summary.totals.pantryOpeningItems, 47);
  assert.equal(summary.totals.pantrySeasonalRecipes, 2);
  assert.equal(summary.totals.pantryImageGroups, 21);
  assert.ok(Number(summary.totals.rooms) > 80);
  assert.ok(summary.totals.images > 400);
});

test("named internal floors are distinct from the combined outdoor area", () => {
  assert.deepEqual(listFloors().map((floor) => [floor.name, floor.level]), [
    ["Albury Spa", "Lower Basement"],
    ["Club Alex", "Upper Basement"],
    ["Raised Ground", "Raised Ground"],
    ["Music Nobile", "First Floor"],
    ["The Literary Suites", "Second Floor"],
    ["The Vinyl Suites", "Third Floor"],
    ["Alex's Apartment", "Top Floor"],
  ]);
  assert.equal(getFloor("Music Nobile")?.name, "Music Nobile");
  assert.equal(getFloor("Studio Albury"), undefined);
  assert.equal(getFloor("Albury Spa")?.level, "Lower Basement");
  assert.equal(getFloor("Alex’s Apartment")?.level, "Top Floor");
  assert.equal(getFloor("garden"), undefined);
  assert.equal(getFloor("exterior"), undefined);
  assert.equal(listOutdoorAreas().length, 1);
  const outside = getOutdoorArea("garden");
  assert.equal(outside?.name, "Exterior & Garden");
  assert.equal(outside?.kind, "outdoor");
  assert.equal(outside?.level, null);
  assert.ok(outside?.rooms.some((room) => room.id === "front-elevation"));
  assert.ok(outside?.rooms.some((room) => room.id === "far-garden-salon"));
  assert.ok(outside?.rooms.every((room) => room.floorId === null));
  assert.deepEqual(listRooms({ floorId: "garden" }), listRooms({ outdoorAreaId: "exterior" }));
});

test("floor-plan PDFs appear alongside the current floor diagram", () => {
  const [housePlan] = getSummary().house.floorPlanDocuments;
  const floor = getFloor("upper-basement");
  const room = getRoom("bar-games-room");
  const backstage = getRoom("backstage-store-preparation-room");
  const clubPlan = floor?.floorPlanDocuments?.[0];
  assert.ok(floor?.planUrl?.endsWith(".svg"));
  assert.equal(housePlan?.status, "concept-study");
  assert.equal(clubPlan?.status, "layout-study");
  assert.deepEqual(room?.floorPlanDocuments, [clubPlan]);
  assert.deepEqual(backstage?.floorPlanDocuments, [clubPlan]);
  assert.equal(getFloor("raised-ground")?.floorPlanDocuments, undefined);

  for (const document of [housePlan, clubPlan]) {
    assert.ok(document);
    assert.equal(document.mimeType, "application/pdf");
    const path = new URL(document.url).pathname;
    assert.equal(readFileSync(new URL(`..${path}`, import.meta.url)).subarray(0, 5).toString(), "%PDF-");
  }
});

test("Studio Albury is within Music Nobile and both normal-height booths are inside its live room", () => {
  assert.equal(getSummary().house.name, "Albury House");
  const live = getRoom("live-tracking-room");
  const control = getRoom("control-room");
  assert.equal(live?.floorName, "Music Nobile");
  assert.equal(control?.floorName, "Music Nobile");
  assert.equal(live?.studioName, "Studio Albury");
  assert.equal(control?.studioName, "Studio Albury");
  assert.equal(getRoom("rec-room")?.studioName, null);
  assert.equal(live?.ceilingHeight, "east half double height; west half normal room height");
  assert.equal((live?.dimensions as { widthFt?: number })?.widthFt, 100);
  assert.equal((live?.eventCapacity as { standing?: number })?.standing, 200);
  assert.deepEqual(live?.containedRoomIds, ["vocal-booth", "instrument-isolation-booth"]);
  const voice = getRoom("vocal-booth");
  const strings = getRoom("instrument-isolation-booth");
  for (const booth of [voice, strings]) {
    assert.equal(booth?.parentRoomId, "live-tracking-room");
    assert.equal(booth?.ceilingHeight, "normal room height");
  }
  assert.equal(voice?.comfortableCapacity, "3–4 people");
  assert.equal(strings?.comfortableCapacity, "string quartet (4 musicians)");
  assert.equal(strings?.seatingArrangement, "in the round");
});

test("opening-day menus include kitchen lead and standing breakfast provision", () => {
  const opening = getMenuForDate("2025-08-11");
  assert.equal(opening.covered, true);
  assert.equal(opening.day, "Monday");
  assert.equal(opening.kitchenLead, "Élodie Martin");
  assert.deepEqual(opening.meals.map((meal) => meal.meal), ["Breakfast", "Lunch", "Dinner"]);
  assert.match(String(opening.meals[0].main), /Continental breakfast/);
  assert.equal(opening.meals[1].dishId, "L01");
  assert.equal(opening.snackOptions.length, 2);
});

test("pantry exposes every P-number and seasonal recipes only on request", () => {
  const opening = listPantry({ includeSeasonal: false });
  assert.equal(opening.total, 47);
  assert.deepEqual(opening.items.map((item) => item.id), Array.from({ length: 47 }, (_, index) => `P${String(index + 1).padStart(2, "0")}`));
  assert.equal(opening.summary.imageGroups, 21);
  assert.equal(opening.summary.seasonalRecipes, 2);
  assert.ok(opening.categories.includes("house sauces"));
  assert.equal(getPantryItem("P26")?.labelFamily, "albury-drinks");
  assert.equal(getPantryItem("P26")?.specificationLead, "crispin-vale");
  assert.equal(getPantryItem("P26")?.productionLead, "rafael-bellocq");
  assert.match(String(getPantryItem("P26")?.productionNotes), /vanilla syrup/);
  assert.match(String(getPantryItem("P05")?.uses), /Hatfield bourbon/);
  assert.equal(listPantry({ includeSeasonal: true }).total, 49);
  for (const [id, name, group] of [
    ["P34", "Albury brown sauce", "11-house-sauces"],
    ["P35", "Espelette chilli sauce", "11-house-sauces"],
    ["P36", "Salted caramel sauce", "11-house-sauces"],
    ["P37", "Chocolate fudge sauce", "11-house-sauces"],
    ["P38", "Cherry and bourbon swirl ice cream", "10-house-ice-creams"],
  ]) {
    const item = getPantryItem(id);
    assert.equal(item?.name, name);
    assert.equal(item?.imageGroupId, group);
    assert.equal(item?.labelFamily, "pantry");
    assert.match(String(item?.imageUrl), /^https:\/\/albury-house\.vercel\.app\/images\//);
  }
  assert.deepEqual((getPantryItem("P34")?.imageGroup as { ids: string[] }).ids, ["P34", "P35", "P36", "P37"]);
  assert.deepEqual((getPantryItem("P38")?.imageGroup as { ids: string[] }).ids, ["P29", "P30", "P38"]);
  for (const [id, name] of [["P39", "White peach and thyme cordial"], ["P40", "Pink grapefruit and rosemary cordial"], ["P41", "Pear and green cardamom cordial"], ["P42", "Demerara syrup"]]) {
    const item = getPantryItem(id);
    assert.equal(item?.name, name);
    assert.equal(item?.labelFamily, "albury-drinks");
    assert.equal(item?.imageGroupId, "12-house-drinks");
    assert.equal(item?.specificationLead, "crispin-vale");
    assert.equal(item?.productionLead, "rafael-bellocq");
  }
});

test("rooms group coherent views and expose public images", () => {
  const bar = getRoom("bar-games-room");
  assert.equal(bar?.floorId, "upper-basement");
  assert.ok((bar?.views.length ?? 0) > 1);
  assert.match(String(bar?.views[0].imageUrl), /^https:\/\/albury-house\.vercel\.app\/images\//);
  assert.ok(listRooms({ floorId: "upper-basement", query: "bar" }).total > 0);
});

test("staff and partners preserve the opening establishment", () => {
  assert.equal(listStaff({ employmentType: "permanent" }).total, 48);
  assert.equal(listStaff({ employmentType: "scheduled" }).total, 5);
  assert.equal(listPartners().length, 15);
  assert.equal(listPartners("studio")[0]?.name, "Miloco");
});

test("event lookup uses inclusive overlap semantics", () => {
  const openingEvents = eventsForDate("2025-08-11");
  assert.ok(openingEvents.some((event) => event.id === "bbc-proms-2025"));
  const range = listEvents({ startDate: "2026-06-14", endDate: "2026-06-14", query: "Queen" });
  assert.ok(range.items.some((event) => event.id === "queens-cup"));
  assert.equal(getDateContext("2025-08-11").isStoryOpeningDate, true);
});

test("image search returns directly viewable URLs", () => {
  const result = searchImages({ query: "Bethan bread", limit: 10 });
  assert.ok(result.total >= 1);
  assert.ok(result.items.every((item) => String(item.url).startsWith("https://albury-house.vercel.app/")));
});

test("repeated room names cannot silently resolve to another floor", () => {
  const all = listRooms({limit:100}).items;
  assert.equal(new Set(all.map(room => room.id)).size, all.length);
  const upper = getRoom("second-floor/rear-service-landing");
  const ground = getRoom("raised-ground/rear-service-landing");
  assert.equal(upper?.floorId, "second-floor");
  assert.equal(ground?.floorId, "raised-ground");
  assert.ok(upper?.views.every(view => String(view.path).includes("second-floor")));
  assert.equal(getRoom("rear-service-landing", "second-floor")?.id, upper?.id);
  assert.throws(() => getRoom("rear-service-landing"), /Ambiguous room/);
});

test("staff biographies, descriptions and portraits are complete in the intended fields", async () => {
  const { existsSync } = await import("node:fs");
  const people = listStaff({limit:100}).items;
  for (const person of people) {
    assert.ok(person.image && person.imageAlt, String(person.id));
    assert.ok(existsSync(String(person.image)), String(person.image));
    assert.doesNotMatch(String(person.description), /original.*establishment|placeholder|TBD/i);
  }
  for (const id of ["denise-barrett", "gareth-palmer", "lewis-donnelly"]) {
    const person = people.find(person => person.id === id)!;
    assert.ok(String(person.career).length > 80);
    assert.doesNotMatch(String(person.remit), /-born|-raised|began in|worked restaurant/);
  }
  assert.match(String(people.find(person => person.id === "clem-frobisher")?.remit), /The Cedars.*kitchen garden/);
  assert.doesNotMatch(getRoom("staff-kitchen")!.description, /No\. 34|Cedars|planning/);
  assert.ok(listRooms({limit:100}).items.every(room => room.name.length < 100));
});

test("the published figures distinguish the room, the club footprint and the whole house", () => {
  const bar = getRoom("bar-games-room");
  assert.match(bar?.description ?? "", /full 100-foot width/);
  assert.equal((bar?.dimensions as { depthFt?: number })?.depthFt, 45);
  assert.equal((bar?.eventCapacity as { standing?: number })?.standing, 250);
  const eventCapacity = getSummary().house.eventCapacity as { inStoryClubFloorSafetyLimit: number; plannedWholeHouseGuestLimit: number };
  assert.equal(eventCapacity.inStoryClubFloorSafetyLimit, 400);
  assert.equal(eventCapacity.plannedWholeHouseGuestLimit, 800);
});

test("guest floor names, individual suites and bathrooms tell the same story", () => {
  const dorm = getFloor("The Vinyl Suites")!;
  assert.equal(getFloor("The Dorm")!.id,dorm.id);
  assert.equal(getFloor("Principal Guest Suites")!.name,"The Literary Suites");
  assert.equal(getRoom("The Hangout")!.id, "friends-salon");
  assert.equal(getRoom("Guest Pantry","The Vinyl Suites")!.name,"The Hangout pantry");
  const suites = dorm.rooms.filter(r => /^guest-room-(four|five|six|seven|eight)$/.test(r.id));
  assert.equal(suites.length, 5);
  assert.match(getRoom("friends-floor-landing")!.description, /five private luxury suites/i);
  for (const suite of suites) {
    for (const feature of [/large bed/i, /desk/i, /shower room/i, /suite/i]) {
      assert.match(suite.description, feature);
    }
  }
  assert.doesNotMatch(JSON.stringify(dorm), /compact (double |but complete|ensuite)|dormitory/i);
  for (const id of ["principal-guest-bathroom", "guest-bathroom-two", "guest-bathroom-three"]) {
    const bathroom = getRoom(id)!;
    assert.match(bathroom.description, /\bbath\b/i);
    assert.match(bathroom.description, /shower/i);
  }
  assert.match(getRoom("second-floor-landing")!.description, /three principal guest suites/i);
});

test("staff facilities sit behind the guest boundary without adding a floor or guest capacity", () => {
  const totalRooms = getSummary().totals.rooms;
  assert.equal(totalRooms - listRooms({floorId:"cedars"}).total, 99);
  const kitchen = getRoom("staff-kitchen")!;
  assert.equal(kitchen.floorId, "upper-basement");
  assert.match(kitchen.description, /staff room/i);
  assert.equal(getRoom("staff-overnight-room", "upper-basement"), undefined);
  const spine = getRoom("staff-spine")!;
  assert.equal(spine.floorId, "third-floor");
  assert.match(spine.description, /three small en-suite on-call bedrooms/i);
  assert.match(spine.description, /only staff have a key/i);
  assert.equal(spine.views.filter(view => String(view.title).startsWith("On-Call Bedroom")).length, 3);
  assert.match(getRoom("friends-floor-landing")!.description, /Guests stay on the suite side/);
  assert.match(getRoom("linen-housekeeping-workroom")!.description, /staff-only/);
});

test("the open stair ends at raised ground and the basement stairs have separate views", () => {
  const hall = getRoom("new-main-stair-hall")!;
  assert.match(hall.description, /open main stairwell starts at raised ground/i);
  assert.match(String(hall.views[0].path), /main-stair-raised-ground\.jpg$/);
  assert.match(String(hall.views[1].path), /main-stair-top-down\.jpg$/);
  assert.ok(hall.views.some(v => String(v.path).endsWith("/club-alex-descent.jpg")));
  assert.ok(getRoom("spa-arrival-gallery")!.views.some(v => String(v.path).endsWith("/spa-descent.jpg")));
  assert.doesNotMatch(JSON.stringify(hall), /main-stair-in-use\.webp|02-main-stair-hall\.webp|red glow visible from the main stair hall/);
});

test("The Cedars is open for guests and distinct from Albury’s on-call rooms", () => {
  const guest = getRoom("the-cedars")!;
  assert.equal(guest.name, "The Cedars");
  assert.equal(searchImages({query:"Cedars", kind:"room", limit:1}).items[0]?.path, guest.views[0].path);
  for (const alias of ["No. 34", "The Cedars", "exterior/the-cedars", "the-cedars-future-landscape-proposal"]) {
    assert.equal(getRoom(alias)?.id, guest.id);
  }
  for (const term of ["nine full suites", "large bed", "private shower room", "desk", "early July 2025", "Larchfield Residential Services", "Ottilie Marchant", "Greystone", "Harker Vane", "archway is already open", "first season"]) {
    assert.ok(guest.description.includes(term), term);
  }
  assert.match(String(guest.views[0].path), /the-cedars-guest-house\.jpg$/);
  assert.equal(listPartners("Larchfield")[0]?.id, "larchfield-residential-services");
  assert.equal(listPartners("Harker Vane")[0]?.id, "harker-vane");
  assert.match(getRoom("former-no-34-boundary-existing-condition")!.description, /archway/);
  const exterior = getOutdoorArea("exterior")!;
  assert.ok(exterior.rooms.some(r => r.id === guest.id));
  assert.doesNotMatch(JSON.stringify([getSummary(), exterior]), /future staff house|staff-house enclosure|boundary is intact|arch belongs to the future/i);
});

test("The Cedars gallery keeps its aerial, five garden photographs and shared garden map", () => {
  const guest = getRoom("the-cedars")!;
  const paths = guest.views.map(view => String(view.path));
  assert.match(paths[0], /the-cedars-guest-house\.jpg$/);
  const gallery = searchImages({ query: "The Cedars", kind: "room", limit: 50 });
  for (const file of ["street-front.jpg", "guest-terrace.jpg", "yew-arch.jpg", "garden-table.jpg", "kitchen-garden.jpg", "rafael-bellocq.jpg", "gardens-map.png"]) {
    const path = "images/albury/exterior/the-cedars/" + file;
    assert.equal(paths.filter(p => p === path).length, 1);
    assert.ok(gallery.items.some(item => item.path === path), file);
  }
  const plans = getOutdoorArea("exterior")!.additionalPlans;
  assert.ok(plans.some(p => p.planUrl?.endsWith("/the-cedars/gardens-map.png")));
});

test("The Cedars has a separate interior tour, with flexible bedding and two views of the dining room", () => {
  const guest = getRoom("the-cedars")!;
  assert.match(guest.description, /Hazel, Rowan and Willow each have a zip-and-link/);
  assert.equal(guest.suites?.length,9);
  assert.equal(new Set(guest.suites?.map(s=>s.artworks?.[0].artist)).size,9);
  assert.deepEqual(guest.suites?.filter(s=>s.convertible).map(s=>s.name),["Hazel","Rowan","Willow"]);
  for(const suite of guest.suites ?? []){
    const room=getRoom(String(suite.name))!;
    assert.equal(room.id,suite.roomId);
    assert.equal(room.artworks?.length,1);
    assert.ok(!room.views[0].doorView);
    assert.equal(room.views.filter(v=>v.doorView).length,1);
    assert.match(String(suite.coverUrl), new RegExp("/" + String(suite.name).toLowerCase() + "-entrance.jpg$"));
    const photos=room.views.filter(v=>!v.doorView);
    assert.ok(new Set(photos.map(v=>v.path)).size>=3);
    assert.ok(photos.some(v=>String(v.viewSlug).endsWith("-shower")));
    assert.ok(room.views.every(v=>v.suiteName===suite.name));
    assert.equal(suite.interiorViewCount,photos.length);
  }
  assert.match(guest.description, /twelve a bed each/);
  assert.equal(getFloor("cedars"), undefined);
  const rooms = listRooms({floorId:"cedars", limit:50});
  assert.equal(rooms.total, 21);
  assert.equal(guest.interiors?.length, rooms.total-2);
  const arrival=getRoom("cedars-arrival","cedars")!;
  assert.equal(guest.arrival?.roomId,arrival.id);
  assert.deepEqual(arrival.views.map(v=>v.viewSlug),["street-front","from-above"]);
  assert.equal(arrival.views[0].path,guest.views.find(v=>v.viewSlug==="street-front")?.path);
  assert.equal(arrival.views[1].path,guest.views[0].path);
  assert.ok(!guest.interiors?.some(r=>r.id===arrival.id));
  const garden=getRoom("cedars-garden","cedars")!;
  assert.equal(getRoom("The Cedars garden")?.id,garden.id);
  assert.equal(guest.garden?.roomId,garden.id);
  assert.equal(guest.garden?.views.length,6);
  assert.equal(garden.parentRoomId,"the-cedars");
  assert.ok(rooms.items.some(r=>r.id===garden.id));
  assert.ok(!guest.interiors?.some(r=>r.id===garden.id));
  assert.deepEqual(garden.views.map(v=>v.viewSlug),["guest-terrace","garden-table","yew-arch","kitchen-garden","rafael-bellocq","gardens-map"]);
  assert.ok(garden.views.every(v=>guest.views.some(w=>w.path===v.path)));
  const views = rooms.items.flatMap(r => getRoom(r.id)!.views);
  assert.equal(views.length, 56);
  assert.equal(new Set(views.filter(v=>v.doorView).map(v=>v.path)).size,9);
  assert.equal(new Set(views.filter(v=>v.suiteName&&!v.doorView).map(v=>v.path)).size,27);
  assert.equal(views.filter(v=>!v.doorView).length,47);
  assert.equal(new Set(views.map(v=>v.path)).size, 55);
  const images = searchImages({query:"The Cedars", kind:"room", limit:100}).items;
  for (const v of views) assert.ok(images.some(i => i.path === v.path), String(v.path));
  assert.equal(getRoom("cedars-dining-room")!.viewCount, 2);
  assert.match(getRoom("cedars-convertible-suite")!.description, /two full-size single beds/);
  assert.equal(getRoom("cedars-shower-room")!.parentRoomId, "cedars-garden-suite");
  assert.ok(rooms.items.every(r=>r.floorId===null && r.outdoorAreaId===null));
});
