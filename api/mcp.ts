import {diary, outlook} from "../lib/historical.js";
import * as visuals from "../lib/visuals.js";
import { createMcpHandler } from "mcp-handler";
import { z } from "zod";
import { nodeHandler } from "../lib/node-http.js";

import {
  referenceUse,
  PUBLIC_BASE_URL,
  getCollectionItem,
  getDateContext, getHouseDay,
  getFloor,
  getOutdoorArea,
  getGuestProvision,
  getImage,
  getMenuForDate,
  listSpecialMenus,
  getSpecialMenu,
  getMenuRange,
  getPantryItem,
  getPartner,
  publishedRoom as getRoom,
  publishedSection,
  getStaffMember,
  publishedSummary as getSummary,
  listAvailableFood,
  listSignatureBakes,
  listCordialServes,
  listCollectionCategories,
  listCollectionItems,
  listDrinks,
  listFloors,
  listOutdoorAreas,
  listPantry,
  listPartners,
  publishedRooms as listRooms,
  listStaff,
  searchPublishedAlbury as searchAlbury,
  searchPublishedImages as searchImages,
  withPublishedRoomCatalogue,
} from "../lib/albury-data.js";

export const maxDuration = 60;

const readOnly = { readOnlyHint: true, destructiveHint: false, openWorldHint: false, idempotentHint: true } as const;
const isoDate = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Use YYYY-MM-DD.");
const visible = (payload: unknown) => [{ type: "text" as const, text: JSON.stringify(payload, null, 2) }];
const ok = (payload: unknown) => ({ structuredContent: payload as Record<string, unknown>, content: visible(payload) });
const fail = (message: string) => ({ isError: true, content: visible({ error: message }) });
const guarded = async (operation: () => unknown | Promise<unknown>) => {
  try { return ok(await operation()); }
  catch (error) { return fail(error instanceof Error ? error.message : String(error)); }
};

const catalogueGuarded = (operation: () => unknown | Promise<unknown>) =>
  guarded(() => withPublishedRoomCatalogue(operation));

export const mcpWebHandler = createMcpHandler((server) => {
  const identifier=z.string().trim().min(1);
  const optionalText=identifier.optional();
  const detail=z.enum(["brief","standard","full"]).default("standard");
  const time=z.string().regex(/^(?:[01]\d|2[0-3]):[0-5]\d$/).optional().describe("London story time, HH:mm. Defaults to 14:00 London time.");
  const roomFields={room_id:identifier,floor_id:optionalText,configuration:optionalText,detail};
  const locationFields={room_id:optionalText,location:optionalText,floor_id:optionalText};
  const lookup={query:optionalText,image_id:optionalText,offset:z.number().int().nonnegative().default(0),limit:z.number().int().min(1).max(20).optional(),detail};

  server.registerTool("get_house_day", {
    title:"Today at Albury", description:"Get the usual household cover, dinner pairings, three reading suggestions with borrowing rules, nine dated turntable suggestions (playing copies), house playlist, cinema suggestion and garden note, weather and up to five public London listings. These are ideas, never bookings or evidence of attendance.",
    inputSchema:z.object({date:isoDate,time}),annotations:readOnly,
  },async ({date,time})=>guarded(async()=>{
    const house=getHouseDay(date);
    if(!house.covered)return house;
    const [weather,calendar]=await Promise.all([outlook(date,time),diary({startDate:date,time,limit:5})]);
    return {...house,weather,publicListings:calendar.items,historical:calendar.historical,known_as_of:calendar.known_as_of};
  }));

  server.registerTool("get_room_visual_description", {
    title: "Room visual description",
    description: "Read a room's photographed layout, materials, fixed features and sightlines. Use full for every relevant view. For bar-games-room choose speakeasy (default), live music, quartet, nightclub, projection, Long Table, Twin Tables or Banquet. For dining-room choose twelve, sixteen or eighteen.",
    inputSchema: z.object({...roomFields}), annotations: readOnly,
  }, async input => catalogueGuarded(() => visuals.roomVisual(input)));

  server.registerTool("get_room_perspective", {
    title: "View from a position",
    description: "Find an actual camera view by perspective (e.g. from the stage), view slug or image_id. Omit the viewpoint to list available angles. No invented sightlines.",
    inputSchema: z.object({...roomFields, perspective:optionalText, image_id:optionalText}), annotations: readOnly,
  }, async input => guarded(() => visuals.perspective(input)));

  server.registerTool("get_visual_transition", {
    title: "Move between rooms",
    description: "Return the documented route between two Albury room IDs. If no route is known use only the endpoint descriptions.",
    inputSchema: z.object({from_room_id:identifier,to_room_id:identifier,from_floor_id:optionalText,to_floor_id:optionalText,detail}), annotations: readOnly,
  }, async input => guarded(() => visuals.transition(input)));

  server.registerTool("get_alex_visual_description", {
    title: "Alex around Albury",
    description: "Find Alex photographs by location (a room ID), group, person or clothing in query, or image_id. Read appearance, posture, setting and photographic context. These are examples, not current events.",
    inputSchema: z.object({...lookup,...locationFields,group:optionalText,configuration:optionalText}), annotations: readOnly,
  }, async input => guarded(() => visuals.alexVisual(input)));

  server.registerTool("get_working_scene", {
    title: "The house at work",
    description: "Find illustrated tasks by room_id, staff_id, query, image_id or activity such as morning-prep. Staff roles are reference information, not a shift roster.",
    inputSchema: z.object({...lookup,...locationFields,activity:optionalText,staff_id:optionalText}), annotations: readOnly,
  }, async input => guarded(() => visuals.workingScene(input)));

  server.registerTool("get_food_visual_description", {
    title: "Food, drink and hospitality photographs",
    description: "Look up a dish_id such as L01, pantry_id such as P01, image_id, query or date. Read plating, packaging and the photographed season. Full includes seasonal recipes. Date checks actual menu coverage.",
    inputSchema: z.object({...lookup,kind:z.enum(["culinary","pantry","hospitality"]).optional(),dish_id:optionalText,pantry_id:optionalText,date:isoDate.optional()}), annotations: readOnly,
  }, async input => guarded(() => visuals.foodVisual(input)));

  server.registerTool("get_visual_scene", {
    title: "Combined Albury scene reference",
    description: "Use one room_id and optional story date, 24-hour London time, characters and include fields for a compact scene reference. Separate reference photos from present action. A time filter suggests a meal, never a confirmed order.",
    inputSchema: z.object({...roomFields,date:isoDate.optional(),time:z.string().regex(/^(?:[01]\d|2[0-3]):[0-5]\d$/).optional(),
      characters:z.array(identifier).max(30).optional(),activity:optionalText,dish_id:optionalText,
      meal:z.enum(["Breakfast","Lunch","Dinner","Snack"]).optional(),
      include:z.array(z.enum(["architecture","working_activity","character_references","food","lighting"])).optional()}), annotations: readOnly,
  }, async input => catalogueGuarded(async () => {
    const scene=visuals.scene(input);
    if (!input.date || !scene.lighting?.weather) return scene;
    const weather=await outlook(input.date,input.time);
    return {...scene,lighting:{...scene.lighting,weather,guidance:"Lighting describes the photograph. Regional bulletins do not establish conditions at the house."}};
  }));

  server.registerTool("search_albury", {
    title: "Search Albury House",
    description: "Search climate control, concealed audio, the house intranet, guest tablets, rooms, household staff, external partners, pantry preparations, house collections, food, hospitality and personal courier/post gifts, and dated London events. This is the broad discovery tool for the closed Albury House reference.",
    inputSchema: z.object({
      query: z.string().min(1),
      domains: z.array(z.enum(["rooms", "staff", "partners", "pantry", "collections", "food", "hospitality", "events"])).optional(),
      limit: z.number().int().min(1).max(50).default(20),
    }), annotations: readOnly,
  }, async (input) => catalogueGuarded(() => searchAlbury(input)));

  server.registerTool("get_albury_summary", {
    title: "Get Albury summary",
    description: "Return the controlling house facts including mainHouseSpaces, washrooms, acoustic pianos, gross area, connectedHouse (wall-mounted room controls, climate, audio, bedside tablets, intranet and service requests), purpose, story-opening date, record totals and whole-house floor-plan documents.",
    inputSchema: z.object({}), annotations: readOnly,
  }, async () => catalogueGuarded(getSummary));

  server.registerTool("list_floors", {
    title: "List Albury floors",
    description: "List only Albury's seven internal floors, including both basements. Each has its chosen name and physical level. Exterior & Garden is one separate outdoor area; use list_outdoor_areas for it.",
    inputSchema: z.object({}), annotations: readOnly,
  }, async () => catalogueGuarded(() => ({ floors: listFloors().map(publishedSection) })));

  server.registerTool("get_floor", {
    title: "Get an Albury floor",
    description: "Return one of the seven internal floors, its chosen name, physical level, plan, rooms and any floor-plan documents. Accepts stable IDs, current names and legacy names. For Exterior & Garden use get_outdoor_area.",
    inputSchema: z.object({ floor_id: z.string().min(1) }), annotations: readOnly,
  }, async ({ floor_id }) => catalogueGuarded(() => publishedSection(getFloor(floor_id)) ?? (() => {
    if (getOutdoorArea(floor_id)) throw new Error("Exterior & Garden is an outdoor area, not a floor. Use get_outdoor_area.");
    throw new Error(`No Albury floor found for ${floor_id}.`);
  })()));

  server.registerTool("list_outdoor_areas", {
    title: "List Albury outdoor areas",
    description: "Return the single Exterior & Garden area covering the frontage, arrival, mews, terraces, garden and the approach to The Cedars. For the guest house interiors use list_rooms with floor_id cedars. This is not an internal floor.",
    inputSchema: z.object({}), annotations: readOnly,
  }, async () => catalogueGuarded(() => ({ outdoorAreas: listOutdoorAreas().map(publishedSection) })));

  server.registerTool("get_outdoor_area", {
    title: "Get Albury outdoor area",
    description: "Return Exterior & Garden with its plans, outdoor spaces and image views. Accepts exterior, garden and the current area name; the old exterior and garden sections are combined.",
    inputSchema: z.object({ area_id: z.string().min(1) }), annotations: readOnly,
  }, async ({ area_id }) => catalogueGuarded(() => publishedSection(getOutdoorArea(area_id)) ?? (() => { throw new Error(`No Albury outdoor area found for ${area_id}.`); })()));

  server.registerTool("list_rooms", {
    title: "List Albury rooms",
    description: "List rooms by floor or outdoor area. Use floor_id cedars for the guest house and garden at No. 34. Outdoor records have a section and outdoorAreaId, with floorId null. Multiple photographs of the same space are grouped as views.",
    inputSchema: z.object({ floor_id: z.string().optional(), outdoor_area_id: z.string().optional(), query: z.string().optional(), offset: z.number().int().min(0).default(0), limit: z.number().int().min(1).max(100).default(50) }), annotations: readOnly,
  }, async ({ floor_id, outdoor_area_id, ...input }) => catalogueGuarded(() => ({...listRooms({ floorId: floor_id, outdoorAreaId: outdoor_area_id, ...input }), reference_use:referenceUse })));

  server.registerTool("get_room", {
    title: "Get an Albury room",
    description: "Return the floor, description, room controls, equipment, party capacity where specified, photographs and available floor plans for one room. Treat views as examples only. Room names impose no guest or activity restrictions. For Club Alex use tourPhotographs for the current photographs and views for the configuration references. Use room_id the-cedars for the guest house, its three convertible suites, interiors and gardens. Use room_id cedars-arrival for the front of No. 34 and the aerial view. Use room_id cedars-garden for the guest terrace, lawn, arch, kitchen garden, Rafael and the map. Use suite names such as Magnolia, Mulberry or Hazel directly. Hazel, Rowan and Willow convert to twins. Use the exact id returned by list_rooms; floor-qualified IDs distinguish repeated spaces such as rear service landings. Legacy local IDs require floor_id when ambiguous.",
    inputSchema: z.object({ room_id: z.string().min(1), floor_id: z.string().optional() }), annotations: readOnly,
  }, async ({ room_id, floor_id }) => catalogueGuarded(() => {
    const room = getRoom(room_id, floor_id);
    if (!room) throw new Error(`No Albury room found for ${room_id}.`);
    return { ...room, reference_use:referenceUse };
  }));

  server.registerTool("list_household_staff", {
    title: "List Albury household staff",
    description: "List permanent employees and scheduled specialists with roles, remits, departments, biographies and portrait links.",
    inputSchema: z.object({ department: z.string().optional(), employment_type: z.string().optional(), query: z.string().optional(), offset: z.number().int().min(0).default(0), limit: z.number().int().min(1).max(100).default(50) }), annotations: readOnly,
  }, async ({ employment_type, ...input }) => guarded(() => listStaff({ employmentType: employment_type, ...input })));

  server.registerTool("get_household_member", {
    title: "Get an Albury household member",
    description: "Fetch a complete household staff record by stable ID or exact name.",
    inputSchema: z.object({ person: z.string().min(1) }), annotations: readOnly,
  }, async ({ person }) => guarded(() => getStaffMember(person) ?? (() => { throw new Error(`No Albury household member found for ${person}.`); })()));

  server.registerTool("list_external_partners", {
    title: "List Albury external partners",
    description: "List the six contracted providers supporting household operations, security, service, wellness, catering and studio work.",
    inputSchema: z.object({ query: z.string().optional() }), annotations: readOnly,
  }, async ({ query }) => guarded(() => ({ total: listPartners(query).length, partners: listPartners(query) })));

  server.registerTool("get_external_partner", {
    title: "Get an Albury external partner",
    description: "Fetch one external partner by stable ID or exact name.",
    inputSchema: z.object({ partner: z.string().min(1) }), annotations: readOnly,
  }, async ({ partner }) => guarded(() => getPartner(partner) ?? (() => { throw new Error(`No Albury external partner found for ${partner}.`); })()));

  server.registerTool("list_special_menus", {
    title: "List special Albury menus",
    description: "List complete optional occasion menus including Christmas, Boxing Day, New Year's Eve, Easter, a summer garden party and a celebration dinner. These are menu options, not booked events.",
    inputSchema: z.object({}), annotations: readOnly,
  }, async () => guarded(() => ({ menus: listSpecialMenus() })));

  server.registerTool("get_special_menu", {
    title: "Get a special Albury menu",
    description: "Return one complete special menu by ID, with courses, vegetarian alternative and service notes. Use list_special_menus to discover IDs.",
    inputSchema: z.object({ menu_id: z.string().min(1) }), annotations: readOnly,
  }, async ({ menu_id }) => guarded(() => getSpecialMenu(menu_id)));

  server.registerTool("get_menu_for_date", {
    title: "Get the menu for a date",
    description: "Look up the authoritative Albury menu for a story date in the same dated calendar as the website. Covers 11 August 2025 through 31 December 2026, with vegan options, snacks, photographs and host notes. A result with covered false has no scheduled meals. Supply special_menu_id only when an occasion menu is requested.",
    inputSchema: z.object({ date: isoDate.describe("Exact story date in YYYY-MM-DD form, for example 2025-08-20."), special_menu_id: z.string().min(1).optional() }), annotations: readOnly,
  }, async ({ date, special_menu_id }) => guarded(() => getMenuForDate(date, special_menu_id)));

  server.registerTool("get_menu_range", {
    title: "Get menus for a date range",
    description: "Return up to 31 consecutive menus from the same dated calendar as the website, with coverage and availability for each day.",
    inputSchema: z.object({ start_date: isoDate, days: z.number().int().min(1).max(31).default(7) }), annotations: readOnly,
  }, async ({ start_date, days }) => guarded(() => getMenuRange(start_date, days)));

  server.registerTool("list_available_food", {
    title: "List food available at Albury",
    description: "Return the house’s usual between-meal food, with vegan options and service notes for training, studio breaks, drop-in guests, late returns and journeys. Supply a date for that day’s snacks. Use list_signature_bakes for Bethan’s biscuits and cakes.",
    inputSchema: z.object({ query: z.string().optional(), date: isoDate.optional() }), annotations: readOnly,
  }, async ({ query, date }) => guarded(() => {
    const items = listAvailableFood(query);
    if (!date) return { items };
    const { covered, snackOptions, coverage, kitchenLead } = getMenuForDate(date);
    return { items, date, covered, snackOptions, coverage, kitchenLead };
  }));

  server.registerTool("list_signature_bakes", {
    title: "List Bethan’s signature bakes",
    description: "Return Bethan’s guest-lounge biscuit-tin choices and fresh sweet treats, each with an individual imageUrl. Rotating bakes are repertoire, not extra numbered pantry products or guaranteed daily stock.",
    inputSchema: z.object({ query: z.string().optional() }), annotations: readOnly,
  }, async ({ query }) => catalogueGuarded(() => listSignatureBakes(query)));

  server.registerTool("list_cordial_serves", {
    title: "List cordial cocktails and alcohol-free serves",
    description: "Return paired cocktail and alcohol-free directions and separate image URLs for each of the eight opening core cordials. These are available serve options, not past orders or live stock confirmation.",
    inputSchema: z.object({ query: z.string().optional() }), annotations: readOnly,
  }, async ({ query }) => guarded(() => listCordialServes(query)));

  server.registerTool("list_pantry_items", {
    title: "List Albury pantry items",
    description: "List the numbered opening pantry and published house preparations, with single-product portraits and consistent pantry categories. Request include_seasonal for the unnumbered seasonal recipes.",
    inputSchema: z.object({ category: z.string().optional(), label_family: z.string().optional(), include_seasonal: z.boolean().default(false), query: z.string().optional(), offset: z.number().int().min(0).default(0), limit: z.number().int().min(1).max(100).default(50) }), annotations: readOnly,
  }, async ({ label_family, include_seasonal, ...input }) => catalogueGuarded(() => listPantry({ labelFamily: label_family, includeSeasonal: include_seasonal, ...input })));

  server.registerTool("get_pantry_item", {
    title: "Get an Albury pantry item",
    description: "Fetch one pantry product with its printed Studio Frith label details by P-number, catalogue ID or exact name. imageUrl gives the individual portrait. Where an older group photograph exists, it is under imageGroup.",
    inputSchema: z.object({ item: z.string().min(1) }), annotations: readOnly,
  }, async ({ item }) => catalogueGuarded(() => getPantryItem(item) ?? (() => { throw new Error(`No Albury pantry item found for ${item}.`); })()));

  server.registerTool("list_drinks", {
    title: "List Albury drinks",
    description: "List house syrups, core and seasonal cordials, cocktails, and the linked Limestone Springs and Hatfield house brands.",
    inputSchema: z.object({ category: z.string().optional(), query: z.string().optional() }), annotations: readOnly,
  }, async (input) => guarded(() => listDrinks(input)));

  server.registerTool("list_collection_categories", {
    title: "List Albury collection categories",
    description: "List the vinyl, music, studio, cellar, cinema, spa, club, garden, library, entertaining, neighbourhood, runs, household, art, pantry, baking, guest-room, travel, table and service collections with item counts and any collection images.",
    inputSchema: z.object({}), annotations: readOnly,
  }, async () => catalogueGuarded(() => ({ collections: listCollectionCategories() })));

  server.registerTool("list_collection_items", {
    title: "List Albury collection items",
    description: "Use library for 1,000 catalogued books. Query Vestibule for all 200 (paginate), Special collection, Alex’s note, author, title, room, language, borrowing status or genre. Use cinema for 300 films and three booth records. Search by film title, language, collection or Alex’s Picks. FL001 is Alex’s own 35mm print of Les Demoiselles de Rochefort. Use vinyl for 1,000 catalogued copies from 4,200 records. Query artist, room, title, genre, origin, Alex’s note or handling. Use music for instruments and the 14 original selections, cellar for wine or spirits, and guest-register for individual pieces G01–G81 and gifts F01–F14, or guest-collection for the original 18 room photographs. List artworks, house-marked items and pantry/baking records, optionally within one collection or matching text. Search the art collection for an artist, work or room.",
    inputSchema: z.object({ collection_id: z.string().optional(), query: z.string().optional(), offset: z.number().int().min(0).default(0), limit: z.number().int().min(1).max(100).default(50) }), annotations: readOnly,
  }, async ({ collection_id, ...input }) => catalogueGuarded(() => listCollectionItems({ collectionId: collection_id, ...input })));

  server.registerTool("get_collection_item", {
    title: "Get an Albury collection item",
    description: "Fetch one collection item by code (VB001 through VB200, BK06, RD01, DS01, LP01 through LP1000, FL001, M05, C01), stable ID or exact title (either listed film title), including an artwork’s opening location or an image URL where available.",
    inputSchema: z.object({ item: z.string().min(1) }), annotations: readOnly,
  }, async ({ item }) => catalogueGuarded(() => getCollectionItem(item) ?? (() => { throw new Error(`No Albury collection item found for ${item}.`); })()));

  server.registerTool("get_guest_provision", {
    title: "Get Albury guest provision",
    description: "Includes the guest tablet, room controls and intranet. Use kind with a guest register code (G01 for the bedroom robe, F01 for the gift case), name or material to retrieve individual records. Use list_collection_items with guest-register to browse. Return the guest collection photographs, arrival, departure and gift provision, including the six established courier/post gifts, contents, ownership, packing, gift-batch storage and image links. These are available formats, not established dispatches or retail offers.",
    inputSchema: z.object({ kind: z.string().optional().describe("Filter photographs by room, object or stable ID such as albury.guest.desk. Other terms include arrival, food hamper, stationery, drinkware, selected gifts, sent gifts, cordial pair or breakfast parcel. Use sent gifts for all six sendable formats.") }), annotations: readOnly,
  }, async ({ kind }) => guarded(() => getGuestProvision(kind)));

  server.registerTool("search_images", {
    title: "Search Albury images",
    description: "Search Alex around Albury (alex), house at work (work), house, room, staff, culinary, pantry, hospitality and collection images. For shared photos use guest suite doors, Literary Suites doors or Vinyl Suites doors. Use tour_only true for the current Albury tour photographs with individual visible_details, room notes, access and direct links.",
    inputSchema: z.object({ query: z.string().optional(), tour_only: z.boolean().optional(), kind: z.enum(["alex", "work", "asset", "room", "collection", "culinary", "staff", "pantry", "hospitality"]).optional(), offset: z.number().int().min(0).default(0), limit: z.number().int().min(1).max(50).default(20) }), annotations: readOnly,
  }, async (input) => catalogueGuarded(() => searchImages(input)));

  server.registerTool("get_image", {
    title: "Get an Albury image",
    description: "Fetch one image by stable image ID, deployed path or exact title. By default the image is returned inline for visual inspection; set include_data false for the individual written description and URL without image bytes.",
    inputSchema: z.object({ image: z.string().min(1), include_data: z.boolean().default(true) }), annotations: readOnly,
  }, async ({ image, include_data }) => {
    const imageData = await withPublishedRoomCatalogue(() => getImage(image));
    const record = imageData && { ...imageData, reference_use:referenceUse } as Record<string,unknown>;
    if (!record) return fail(`No Albury image found for ${image}.`);
    if (!include_data) return ok(record);
    try {
      const url = String(record.url);
      const response = await fetch(url);
      if (!response.ok) throw new Error(`Image request returned ${response.status}.`);
      const bytes = new Uint8Array(await response.arrayBuffer());
      if (bytes.byteLength > 4_000_000) return ok({ ...record, inlineImageOmitted: true, reason: "Image exceeds the 4 MB inline limit; use the public URL." });
      const mimeType = response.headers.get("content-type")?.split(";")[0] || (url.endsWith(".svg") ? "image/svg+xml" : "image/webp");
      return {
        structuredContent: record,
        content: [
          ...visible(record),
          { type: "image" as const, data: Buffer.from(bytes).toString("base64"), mimeType },
        ],
      };
    } catch (error) {
      return ok({ ...record, inlineImageOmitted: true, reason: error instanceof Error ? error.message : String(error) });
    }
  });

  server.registerTool("get_events_for_date", {
    title: "Get London events for a date",
    description: "London diary for the story date and time. Public listings from Historical World Events plus labelled Albury supplements. A listing does not place Alex there.",
    inputSchema:z.object({date:isoDate,time,category:z.string().optional()}),annotations:readOnly,
  }, async ({date,time,category})=>guarded(async()=>{
    const {items,known_as_of,historical}=await diary({startDate:date,time,category,limit:500});
    return {date,known_as_of,historical,events:items};
  }));

  server.registerTool("list_events", {
    title: "List London events",
    description: "Search public listings available as of the story date (as_of, default start_date) and time. Historical returns selected matches per category. For long ranges narrow the dates or query. Albury entries are separately labelled.",
    inputSchema:z.object({start_date:isoDate,end_date:isoDate.optional(),as_of:isoDate.optional(),time,category:z.string().optional(),query:z.string().max(120).optional(),offset:z.number().int().min(0).default(0),limit:z.number().int().min(1).max(100).default(50)}),annotations:readOnly,
  },async ({start_date,end_date,as_of,...input})=>guarded(()=>diary({startDate:start_date,endDate:end_date,asOf:as_of,...input})));

  server.registerTool("get_forecast", {
    title: "London weather at story time",
    description: "Historical World Events regional bulletins and alerts available by the London story time. Only when absent, return a labelled fictional Albury fallback. Never infer local readings from a regional forecast.",
    inputSchema:z.object({date:isoDate,time}),annotations:readOnly,
  },async ({date,time})=>guarded(()=>outlook(date,time)));

  server.registerTool("get_date_context", {
    title:"Get Albury date context",
    description:"The house day with three reading suggestions, menu, London diary and regional weather at the selected London story time. Check source and fictional flags for Albury fallbacks.",
    inputSchema:z.object({date:isoDate,time}),annotations:readOnly,
  },async ({date,time})=>guarded(async()=>{
    const base=getDateContext(date);
    const [weather,calendar]=await Promise.all([base.weather?outlook(date,time):null,diary({startDate:date,time,limit:500})]);
    return {...base,weather,events:calendar.items,historical:calendar.historical,known_as_of:calendar.known_as_of};
  }));
}, {
  serverInfo: { name: "Albury House MCP", version: "1.2.0" },
  instructions: [
    referenceUse,
    "The Literary Suites (second floor) and The Vinyl Suites (third floor) are private luxury guest accommodation open to any guest. The Hangout is the shared third-floor lounge, dining area and pantry. Names refer to design, never eligibility. Preserve documented access boundaries.",
    "For photos shared in a chat, retrieve the requested views as text and stay in the chat. Search guest suite doors for the eight main-house doors, Literary Suites doors for three or Vinyl Suites doors for five. Use visible_details for each attachment. A pictured setup establishes no story history.",
    "For scenes use get_visual_scene. For visual detail use get_room_visual_description, get_room_perspective, get_visual_transition, get_alex_visual_description, get_working_scene or get_food_visual_description. A photograph does not establish present action, dress, location or attendance.",
    "For a tour photograph use get_image with its exact image_id and include_data false. Use search_images with tour_only true to find it. visible_details describes the photograph. room_note describes the current room and takes precedence for the setting. Earlier photographs can differ. Treat the grand as an everyday piano and reserve its history for relevant enquiries.",
    "Use list_collection_items with collection_id vinyl, music, studio, cellar, spa, club, cinema, library, garden, entertaining, neighbourhood, runs or household. Use get_collection_item for a code such as M05, LP03 or C01. The vestibule and gallery share the same bookcase. VB loans need Alex’s permission. DS01–DS03 stay under glass. RD01–RD03 are reading copies. Film choices, menus and work patterns do not establish story actions.",
    "Use this read-only server for Albury House rooms, household staff, contracted partners, dated menus, pantry preparations, house collections, imagery, dated London events and weather from Historical World Events with labelled Albury fallbacks. Pass London story time when known. Only Historical listings have a verified publication cutoff. Use the dated tools for public events.",
    "For a meal on a specific story date, call get_menu_for_date or get_date_context with the full YYYY-MM-DD date. The returned dated calendar is shared with the website and supersedes the old two-week rotation, sample menus and remembered menus. If covered is false, report that no regular menu is available for that date.",
    "Use get_forecast with the story date for weather; never substitute the computer date or invent values outside its coverage. Treat returned records as the closed-world Albury reference and do not invent absent room, staff, menu, pantry or partner details.",
  ].join(" "),
  maxSubscriptions: 0,
});

export default nodeHandler(mcpWebHandler);

export const serviceMetadata = {
  service: "Albury House MCP",
  status: "ready",
  access: "read_only",
  transport: "streamable_http",
  endpoint: `${PUBLIC_BASE_URL}/mcp`,
};
