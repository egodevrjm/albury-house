import * as ground from "./raised-ground.js";
import * as scheme from "./scheme-b.js";
import { visualImages, supplemental, enrichImage } from "./visual-images.js";
import { applyCollectionEdits, collectionItemId, type Collection } from "./collection-edits.js";
import { createFoodCatalogue, pantryGroups, pantryItems, withPantryEditorItems } from "./food-catalogue.js";
import { AsyncLocalStorage } from "node:async_hooks";
import { createRequire } from "node:module";
import { roomEditorStore, type RoomEditorStore } from "./room-editor-store.js";
import { applyRoomViewEdits, type TourSection } from "./room-views.js";

const requireJson = createRequire(import.meta.url);
const houseSource = requireJson("../site/data/public/house.json");
const roomsSource = requireJson("../site/data/public/rooms.json");
const staffSource = requireJson("../site/data/public/staff.json");
const collectionsSource = requireJson("../site/data/public/collections.json");
const culinarySource = requireJson("../site/data/public/culinary.json");
const hospitalitySource = requireJson("../site/data/public/hospitality.json");
const powderSuiteSource = requireJson("../site/data/public/powder-suite-2026-11-25.json");
const basementRefreshSource = requireJson("../site/data/public/upper-basement-views-2026-11-25.json");
const assetsSource = requireJson("../site/data/public/assets.json");
const brandsSource = requireJson("../site/data/public/brands.json");
type DiningDish = { id: string; name: string; category: string; path: string; imageAlt: string; photoSeason: string };
type DiningChoice = { dishId: string; description: string; omitPhoto?: boolean };
type VeganChoice = DiningChoice & { advanceNotice?: boolean; standby?: DiningChoice };
type DiningDay = { date: string; day: string; lead: string; season: string; lunch: DiningChoice; dinner: DiningChoice;
  pudding?: DiningChoice & { meal: string }; veganLunch: VeganChoice; veganDinner: VeganChoice;
  snacks: DiningChoice[]; guestService: string };
const diningCalendar = requireJson("../site/data/public/dining-calendar.json") as {
  coverage: { start: string; end: string }; breakfast: string;
  dishes: Record<string, DiningDish>; days: DiningDay[];
};
const diningByDate = new Map(diningCalendar.days.map(day => [day.date, day]));

const eventsSource = requireJson("../mcp-data/london-events.json");
const weatherSource = requireJson("../site/data/public/weather.json");
const floorPlanDocumentsSource = requireJson("../mcp-data/floor-plan-documents.json");

export const PUBLIC_BASE_URL = "https://albury-house.vercel.app";
export const STORY_DATE = "2025-08-11";

const DRINK_SERVICE_CONTEXT = "Drinks are available choices, not automatic orders. A known favourite does not imply a recurring order or service ritual. Ordinary drinks usually stay off page unless chosen by Ryan or relevant to the immediate activity; existing played orders remain that scene's choices.";

type Dict = Record<string, unknown>;

type ViewUpdate = { legacyPath: string; view: Dict; asset: Dict };

const basementRefresh = basementRefreshSource as {
  sectionId: string;
  views: ViewUpdate[];
};
const house = houseSource as unknown as Dict;
const systems = houseSource.connectedHouse as Record<"climate" | "audio" | "intranet" | "bedroom" | "requests" | "roomControls", string>;
const houseFloorIds = new Set((houseSource.levels as {id:string}[]).map(level=>level.id));
const pianoByRoom = new Map((houseSource.pianos.instruments as {roomId:string}[]).map(piano=>[piano.roomId,piano]));
function guestTablet() { return { controls: systems.bedroom, intranet: systems.intranet, service: systems.requests,
  guide: PUBLIC_BASE_URL + "/ALBURY_YOUR_STAY.html#tablet" }; }
const floorPlanDocuments = (floorPlanDocumentsSource as Array<{
  id: string;
  title: string;
  path: string;
  mimeType?: string;
  status: string;
  notes: string;
  floorId?: string;
  roomIds?: string[];
}>).map(({ path, mimeType = "application/pdf", ...document }) => ({
  ...document,
  mimeType,
  url: `${PUBLIC_BASE_URL}${path}`,
}));
const powderSuite = powderSuiteSource as {
  sectionId: string;
  roomId: string;
  views: ViewUpdate[];
};
const powderViews = new Map(powderSuite.views.map(entry => [entry.legacyPath, entry]));
const refreshedViews = new Map(basementRefresh.views.map(entry => [entry.legacyPath, entry.view]));
const updatedAssets = new Map(
  [...powderSuite.views, ...basementRefresh.views].map(entry => [entry.legacyPath, entry.asset])
);
const roomViewUpdates = requireJson("../site/data/public/room-views-2026-11-25.json") as Array<{
  section: string;
  anchor: string;
  view: Dict;
  asset: Dict;
  replace?: boolean;
}>;
const roomViewAssets: Dict[] = [];
export const baseTourSections: TourSection[] = (roomsSource as unknown as { tour: TourSection[] }).tour.map(section => {
  const hasPowderViews = section.id === powderSuite.sectionId;
  const hasRefreshedViews = section.id === basementRefresh.sectionId;
  const newViews = roomViewUpdates.filter(entry => entry.section === section.id);
  if (!hasPowderViews && !hasRefreshedViews && !newViews.length) return section;

  const rooms = (section.rooms as Dict[]).map(view => {
    const path = String(view.path);
    if (hasPowderViews && view.roomId === powderSuite.roomId) {
      return powderViews.get(path)?.view ?? view;
    }
    const refresh = hasRefreshedViews ? refreshedViews.get(path) : undefined;
    return refresh ? { ...view, ...refresh } : view;
  });
  for (const { anchor, view, replace, asset } of newViews) {
    const index = rooms.findIndex(candidate => candidate.path === anchor);
    if (index < 0) continue;
    const updated = { ...rooms[index], ...view };
    if (!replace) {
      delete updated.legacySlugs;
      delete updated.configurationId;
    }
    rooms.splice(index + (replace ? 0 : 1), replace ? 1 : 0, updated);
    roomViewAssets.push(asset);
  }
  return { ...section, rooms: rooms as TourSection["rooms"] };
});

const team = staffSource as unknown as { summary: Dict; people: Dict[]; servicePartners: Dict[]; asOf: string };
const staff={...team, people:team.people.map(p=>p.id==="rafael-bellocq"?{...p,remit:p.remit+" "+ground.service}:p),
  servicePartners:team.servicePartners.map(p=>p.id==="studio-frith"?{...p,remit:p.remit+" "+ground.packaging}:p)};
export const baseCollections = withPantryEditorItems((collectionsSource as { collections: Collection[] }).collections);
const culinary = culinarySource as unknown as {
  programme: Dict;
  media: Record<string, Dict>;
  mediaGroups: Record<string, string[]>;
  availableFood: Dict[];
  cordialServes: Dict[];
  menuPhotos: Dict[];
  featuredTeam: string[];
  serviceRoster: string[];
  asOf: string;
};
type VinylRow = Collection['rooms'][number] & { code:string; page:string; artist:string; shelving:string; access:string };
const originalVinyl = requireJson("../site/data/public/vinyl.json") as {
  holding:number; rooms:Array<{name:string;roomId:string;holding:number;indexed:number;private:boolean;description:string}>;
  records:VinylRow[]; days:Record<string,string[]>;
};
const vinyl = {...originalVinyl, records:originalVinyl.records.map(scheme.relocate),
  rooms:originalVinyl.rooms.map(r=>r.roomId==="wine-spirits-listening-lounge"
    ? {...r,name:"The Tasting Room",roomId:"wine-spirits-tasting-room"}:r)};
const vinylIndex = new Map(vinyl.records.map(r=>[r.code,r]));
const vinylCollection: Collection = {id:"vinyl",name:"The vinyl collection",short:"4,200 records across nine rooms",
  description:"1,000 individual copies with shelf references, including 100 notes by Alex. Ask before playing protected copies. The apartment is private. Jukebox selections are separate.",
  rooms:vinyl.records,plan:"images/albury/tour-20261219/music-nobile/180.webp"};
function turntables(date:string) {
  return vinyl.days[date]?.map((code,i)=>{
    const r=vinylIndex.get(code)!;
    return {room:vinyl.rooms[i].name,code,artist:r.artist,title:r.title,shelf:r.shelf,access:r.access,page:PUBLIC_BASE_URL+"/"+r.page};
  });
}
type Book = Collection['rooms'][number] & {code:string; author:string; setting:string; shelf:string; language:string; page:string; handling:string};
const books = requireJson("../site/data/public/books.json") as {
  holding:number; origins:Record<string,number>; rooms:Array<{roomId:string; name:string; holding:number; indexed:number; private:boolean}>;
  records:Book[]; slots:string[]; days:Record<string,string[]>;
};
const bookIndex=new Map(books.records.map(r=>[r.code,r]));
const library:Collection={id:"library",name:"The library",short:"2,800 books across Albury and The Cedars",
  description:"1,000 catalogued copies including all 200 in the vestibule, 150 special copies and 100 notes by Alex. The top floor is private. Ask Alex for loans from the vestibule. Display copies stay under glass.",
  plan:"images/albury/tour-20261219/top-floor/020.webp", rooms:books.records.map(ground.location)};
function reading(date:string){
  return books.days[date]?.map((code,i)=>{
    const r=bookIndex.get(code)!;
    return {slot:books.slots[i],code,title:r.title,author:r.author,language:r.language,room:r.setting,shelf:r.shelf,handling:r.handling,alexNote:r.alexNote,page:PUBLIC_BASE_URL+"/"+r.page};
  });
}
const musicRooms = requireJson("../site/data/public/instrument-rooms.json") as Record<string,{description:string;image_description:string;inventory:Record<string,string>}>;
const life = (requireJson("../site/data/public/life.json") as Collection[]).map(group=>group.id!=="music"?group:{...group,rooms:group.rooms.map(row=>row.code==="M01"?{...row,provenance:"The Runaway Heartbeat piano from No. 30.",description:"The restored 1930s Steinway Model B from the old No. 30 is the Runaway Heartbeat piano. It stands in the bay of the Music Room, ready for everyday use. About thirty chairs fit for a recital."}:row)});
const daily = requireJson("../site/data/public/house-days.json") as Record<string, Record<string,string> & {cover:Record<string,string>}>;
const lifeByCode = new Map([...life,library].flatMap(group => group.rooms.map(item => [String(item.code),item] as const)));
export function getHouseDay(date:string) {
  isoDate(date);
  const d=daily[date];
  if(!d)return {date,covered:false};
  const {cover,...choices}=d;
  return {date,covered:true,cover,turntables:turntables(date),reading:reading(date),confirmedEvents:[],notice:"Usual cover and suggestions only. No booking, duty attendance, guest presence, order, screening or release of a reserve bottle is implied. Confirm with the household.",
    suggestions:Object.fromEntries(Object.entries(choices).map(([key,code])=>{
      const item=lifeByCode.get(code)!;
      return [key,{...(key==="film" ? {languages:item.languages,year:item.year,collections:item.collections,alternateTitle:item.alternateTitle,alexNote:item.alexNote} : {}),code,title:item.title,description:item.description,setting:item.setting,page:PUBLIC_BASE_URL+"/"+item.page}];
    }))};
}
const guestCollection = requireJson("../site/data/public/guest-collection.json") as Collection;
const guestRegister = requireJson("../site/data/public/guest-register.json") as Collection;
const guestPieces: Dict[] = guestRegister.rooms.map(item => ({
  ...item, kind: "collection", url: imageUrl(item.path), page: `${PUBLIC_BASE_URL}/${item.page}`,
}));
const piecesByPath = new Map(guestPieces.map(piece => [piece.path, piece]));
const guestPhotos: Dict[] = guestCollection.rooms.map(item => ({
  ...item, kind: "collection", url: imageUrl(item.path),
  page: `${PUBLIC_BASE_URL}/${item.page}`,
}));
const guestByPath = new Map(guestPhotos.map(photo => [photo.path, photo]));
const hospitality = hospitalitySource as unknown as { principles: Dict; collections: Dict[] };
const assets = (assetsSource as unknown as { assets: Dict[] }).assets.map(asset =>
  updatedAssets.get(String(asset.path)) ?? asset
).concat(roomViewAssets);
const brands = (brandsSource as unknown as { brands: Dict[] }).brands;
const specialMenusSource = requireJson("../site/data/public/special-menus.json");
const specialMenus = specialMenusSource.menus as Array<{ id: string; name: string; occasion: string; season: string; meal: string; notes: string; menu: Dict }>;
function menuSeason(date: string): string {
  const month = isoDate(date).getUTCMonth() + 1;
  const seasons = ["winter", "spring", "summer", "autumn"];
  return seasons[Math.floor((month % 12) / 3)];
}

const events = eventsSource as unknown as Dict[];

type WeatherDay = {
  date: string; day: string; condition: string;
  highC: number; lowC: number; highF: number; lowF: number;
  precipitationMm: number; precipitationChancePct: number; windMph: number;
};
const weather = weatherSource as {
  location: string; timeZone: string; fictional: boolean; source: string;
  coverage: { start: string; end: string }; days: WeatherDay[];
};
const weatherByDate = new Map(weather.days.map(day => [day.date, day]));


function text(value: unknown): string {
  if (value === null || value === undefined) return "";
  if (Array.isArray(value)) return value.map(text).join(" ");
  if (typeof value === "object") return Object.values(value as Dict).map(text).join(" ");
  return String(value);
}

function normalize(value: unknown): string {
  return text(value).toLocaleLowerCase("en-GB").normalize("NFKD").replace(/[\u0300-\u036f]/g, "").replace(/[‘’]/g, "'");
}

function matches(item: unknown, query?: string): boolean {
  if (!query?.trim()) return true;
  const haystack = normalize(item);
  return normalize(query.trim()).split(/\s+/).every((term) => haystack.includes(term));
}

function slug(value: unknown): string {
  return normalize(value).replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

function imageUrl(path: unknown, version?: unknown): string | undefined {
  return typeof path === "string" && path ? `${PUBLIC_BASE_URL}/${path.replace(/^\//, "")}${version ? `?v=${encodeURIComponent(String(version))}` : ""}` : undefined;
}

function withImage<T extends Dict>(item: T): T & { imageUrl?: string } {
  const path = item.image ?? item.path;
  return { ...item, imageUrl: imageUrl(path, item.imageVersion) } as T & { imageUrl?: string };
}

function paginate<T>(items: T[], offset = 0, limit = 50) {
  const boundedOffset = Math.max(0, offset);
  const boundedLimit = Math.max(1, Math.min(limit, 100));
  return { total: items.length, offset: boundedOffset, limit: boundedLimit, items: items.slice(boundedOffset, boundedOffset + boundedLimit) };
}

function isoDate(value: string): Date {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) throw new Error(`Expected an ISO date in YYYY-MM-DD form; received ${value}.`);
  const date = new Date(`${value}T00:00:00Z`);
  if (Number.isNaN(date.valueOf()) || date.toISOString().slice(0, 10) !== value) throw new Error(`Invalid calendar date: ${value}.`);
  return date;
}

function dayDifference(a: Date, b: Date): number {
  return Math.floor((a.valueOf() - b.valueOf()) / 86_400_000);
}

function menuPosition(dateText: string) {
  const date = isoDate(dateText);
  const epoch = isoDate(STORY_DATE);
  const offset = dayDifference(date, epoch);
  const dayIndex = ((offset % 7) + 7) % 7;
  const weekIndex = Math.floor(offset / 7);
  const days = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
  return { date: dateText, day: days[dayIndex], weekOffset: weekIndex };
}

const princesHeadProjection = scheme.pubProjection;

function roomGroups(sections: TourSection[], collections: Collection[]) {
  const artworkCollection = collections.find(collection => collection.id === "art");
  const artworkByRoom = new Map<string, Dict[]>();
  for (const item of artworkCollection?.rooms ?? []) {
    if (!item.location) continue;
    const { sectionId, roomId, placement } = item.location;
    const key = `${sectionId}/${roomId}`;
    const entries = artworkByRoom.get(key) ?? [];
    entries.push({ id: item.id, title: item.title, artist: item.artist, placement, ...(item.realArtwork ? { year: item.year, medium: item.medium, sourceUrl: item.sourceUrl } : {}) });
    artworkByRoom.set(key, entries);
  }
  return sections.flatMap((floor) => {
    const views = (floor.rooms as Dict[]) ?? [];
    const grouped = new Map<string, Dict[]>();
    for (const view of views) {
      const id = String(view.roomId ?? slug(view.roomName ?? view.title));
      grouped.set(id, [...(grouped.get(id) ?? []), withImage(view)]);
    }
    return [...grouped].map(([id, roomViews]) => ({
      id: sections.filter(section => ((section.rooms as Dict[]) ?? []).some(view => view.roomId === id)).length > 1 ? `${floor.id}/${id}` : id,
      localId: id,
      name: String(roomViews[0]?.roomName ?? roomViews[0]?.title ?? id),
      sectionId: String(floor.id),
      sectionName: String(floor.name),
      kind: String(floor.kind),
      level: typeof roomViews[0]?.level === "string" && floor.kind === "guest-house" ? roomViews[0].level : typeof floor.level === "string" ? floor.level : null,
      floorId: floor.kind === "floor" ? String(floor.id) : null,
      floorName: floor.kind === "floor" ? String(floor.name) : null,
      outdoorAreaId: floor.kind === "outdoor" ? String(floor.id) : null,
      studioName: roomViews[0]?.studioName ?? null,
      parentRoomId: roomViews[0]?.parentRoomId ?? null,
      containedRoomIds: roomViews[0]?.containedRoomIds ?? [],
      ceilingHeight: floor.id===scheme.B1 ? scheme.b1Ceiling : roomViews[0]?.ceilingHeight ?? null,
      comfortableCapacity: roomViews[0]?.comfortableCapacity ?? null,
      dimensions: roomViews[0]?.dimensions ?? null,
      eventCapacity: roomViews[0]?.eventCapacity ?? null,
      seatingArrangement: roomViews[0]?.seatingArrangement ?? null,
      defaultConfigurationId: roomViews[0]?.defaultConfigurationId ?? null,
      configurations: ((roomViews[0]?.configurations as Dict[]) ?? []).map(config =>
        withImage(id === "bar-games-room" && config.id === "projection"
          ? { ...config, description: princesHeadProjection }
          : config)),
      description: String(roomViews[0]?.roomDescription ?? roomViews[0]?.description ?? ""),
      artworks: artworkByRoom.get(`${floor.id}/${id}`),
      viewCount: roomViews.length,
      views: roomViews,
    }));
  });
}

function collectionItems(collections: Collection[]): Array<Dict & { id: string; collectionId: string; collectionName: string; imageUrl?: string }> {
  return collections.flatMap((collection) => collection.rooms.map((item, index) => ({
    id: collectionItemId(collection, item, index),
    collectionId: String(collection.id),
    collectionName: String(collection.name),
    ...withImage(item),
  }) as Dict & { id: string; collectionId: string; collectionName: string; imageUrl?: string }));
}

function imageRecords(rooms: ReturnType<typeof roomGroups>, items: ReturnType<typeof collectionItems>, food: ReturnType<typeof createFoodCatalogue>) {
  const records = new Map<string, Dict>();
  const add = (item: Dict, kind: string, title?: unknown, description?: unknown) => {
    const path = item.image ?? item.path;
    if (typeof path !== "string" || !path) return;
    const asset = assets.find((candidate) => candidate.path === path);
    const id = String(asset?.id ?? item.id ?? slug(path));
    const existing = records.get(path) ?? {};
    records.set(path, {
      ...existing,
      ...((item.story_use || asset?.story_use) ? {
        valid_at_story_opening:false,story_use:item.story_use ?? asset?.story_use
      } : {}),
      id,
      path,
      url: imageUrl(path, item.imageVersion),
      kind,
      title: title ?? item.title ?? existing.title ?? id,
      description: description ?? item.description ?? existing.description ?? "",
    });
  };
  for (const asset of assets) add(asset, "asset");
  for (const room of rooms) for (const view of room.views) add(view, "room", view.title, view.description);
  for (const item of items) {
    if (String(item.id).startsWith("life-")) {
      if(String(item.path).startsWith("images/life/")) add({...item,id:item.image_id}, "collection", item.title, item.visible_details);
    } else add(item, "collection", item.title, item.description);
  }
  for (const item of Object.values(culinary.media)) add(item, "culinary", item.title, item.description);
  for (const dish of Object.values(diningCalendar.dishes)) {
    add({ ...dish, id: "menu-" + dish.id.toLowerCase() }, "culinary", dish.name, dish.imageAlt + " · " + dish.photoSeason);
  }
  for (const item of staff.people) add(item, "staff", item.name, `${item.role ?? ""} ${item.description ?? ""}`);
  for (const item of pantryGroups) add(item, "pantry", item.title, item.description);
  for (const item of food.pantry) add(item, "pantry", item.name, `${item.category ?? ""}. ${item.uses ?? ""}`);
  for (const item of hospitality.collections) {
    add(item, "hospitality", item.title, item.description);
    if (item.whitePath) add({ ...item, path: item.whitePath }, "hospitality", `${item.title} — white-led`, item.description);
  }
  // Keep the original IDs and kind for previously catalogued hamper and tin files.
  return [...records.values()].map(record => {
    const piece = piecesByPath.get(record.path);
    if (piece) record = { ...piece, ...record, register_id: piece.image_id, visible_details: piece.visible_details };
    const guest = guestByPath.get(record.path);
    return guest ? { ...guest, ...record, guest_image_id: guest.image_id, visible_details: guest.visible_details } : record;
  });
}

function buildCatalogue(sections: TourSection[], collections: Collection[]) {
  const located = collections.map(c=>c.id==="art"?{...c,rooms:c.rooms.map(scheme.relocate)}:c);
  const rooms = roomGroups(sections, located);
  const food = createFoodCatalogue(collections, baseCollections);
  const publicCollections = located.map(collection => food.collections.find(item => item.id === collection.id) ?? collection);
  publicCollections.unshift(guestCollection, guestRegister);
  publicCollections.push(...life,library,vinylCollection);
  // LP01–14 are also displayed on the original music page. Index each copy only once.
  const items = collectionItems(publicCollections).map(item=>item.collectionId==="art"?ground.location(scheme.relocate(item)):item).filter(r=>!(r.collectionId==="music" && vinylIndex.has(String(r.code))));
  return { sections, rooms, collections: publicCollections, items, food, images: imageRecords(rooms, items, food) };
}

const builtInCatalogue = buildCatalogue(baseTourSections, baseCollections);
const catalogueContext = new AsyncLocalStorage<typeof builtInCatalogue>();
let cachedCatalogue: { store: RoomEditorStore; revision: number; value: typeof builtInCatalogue } | undefined;

function currentCatalogue() {
  return catalogueContext.getStore() ?? builtInCatalogue;
}

export async function withPublishedRoomCatalogue<T>(operation: () => T, store = roomEditorStore()): Promise<T> {
  if (!store) return operation();
  let catalogue: typeof builtInCatalogue;
  try {
    const { state } = await store.load();
    const revision = state.current;
    if (cachedCatalogue?.store !== store || cachedCatalogue.revision !== revision.id) {
      const sections = applyRoomViewEdits(baseTourSections, revision.edits);
      const collections = applyCollectionEdits(baseCollections, revision.collectionEdits ?? []);
      cachedCatalogue = { store, revision: revision.id, value: buildCatalogue(sections, collections) };
    }
    catalogue = cachedCatalogue.value;
  } catch {
    console.error("The published room-view revision could not be loaded.");
    catalogue = builtInCatalogue;
  }
  return catalogueContext.run(catalogue, operation);
}

export function getSummary() {
  const { sections, rooms, images, items } = currentCatalogue();
  return {
    house: { ...house, floorPlanDocuments: floorPlanDocuments.filter((document) => !document.floorId) } as typeof house & {
      floorPlanDocuments: typeof floorPlanDocuments;
    },
    asOf: STORY_DATE,
    totals: {
      floors: sections.filter(section => section.kind === "floor").length,
      outdoorAreas: sections.filter(section => section.kind === "outdoor").length,
      tourSections: sections.length,
      rooms: rooms.length,
      roomViews: sections.reduce((sum, section) => sum + (((section.rooms as Dict[]) ?? []).length), 0),
      permanentStaff: staff.summary.permanentEmployees,
      scheduledSpecialists: staff.summary.scheduledSpecialists,
      externalPartners: staff.servicePartners.length,
      pantryOpeningItems: pantryItems.openingItems.length,
      pantrySeasonalRecipes: pantryItems.seasonalRecipes.length,
      sentGiftFormats: hospitality.collections.filter(item => item.category === "sent-gifts").length,
      pantryImageGroups: pantryGroups.length,
      collectionItems: items.length,
      images: images.length,
      calendarEvents: events.length,
    },
    purpose: "Closed-world, read-only reference for Albury House, its operation and its hospitality programme.",
  };
}

export const referenceUse = "A room record describes space and equipment. Its name and furnishings imply no exclusive activity or guest. Use current written room descriptions for the setting. A piano is an everyday instrument. Mention provenance only when it matters. Photo details, including people, props and actions, apply only to that frame. Never infer routines, past events, attendance or memories from a reference. Follow the active story and explicit canon for those. Photographs showing people in the house or grounds are not valid at story opening. Use them only once the story has moved forward and the scene fits. The room itself remains available.";

// Resolve old links without advertising obsolete names to clients.
export function guestFloorId(id: string) {
  const name = normalize(id).trim();
  if (scheme.floorId(id)!==id) return scheme.floorId(id);
  if (["the dorm", "dorm", "friends' floor", "third floor", "the vinyl suites", "vinyl suites"].includes(name)) return "third-floor";
  if (["principal guest suites", "second floor", "the literary suites", "literary suites"].includes(name)) return "second-floor";
  return id;
}
const roomNames: Record<string,string> = {
  "hangout":"friends-salon", "the hangout":"friends-salon", "friends' salon":"friends-salon",
  "guest pantry":"guest-pantry", "hangout pantry":"guest-pantry", "the hangout pantry":"guest-pantry",
  "friends' floor landing":"friends-floor-landing"
};
export function guestRoomId(name: string) {
  const key = normalize(name).trim();
  return Object.hasOwn(roomNames,key) ? roomNames[key] : name;
}
function matchesSection(section: Dict, id: string) {
  id = guestFloorId(id);
  return [section.id, section.name, section.level, ...((section.aliases as string[]) ?? []), ...((section.legacyIds as string[]) ?? [])]
    .filter((value) => typeof value === "string").some((value) => normalize(value) === normalize(id));
}

function sectionSummary(section: Dict) {
  const { rooms: _views, ...metadata } = section;
  return {
    ...metadata,
    id: String(section.id),
    name: String(section.name),
    kind: String(section.kind),
    level: typeof section.level === "string" ? section.level : null,
    planUrl: imageUrl(section.plan),
    additionalPlans: ((section.additionalPlans as Dict[]) ?? []).map((plan) => ({ ...plan, planUrl: imageUrl(plan.path) })),
    uniqueRooms: currentCatalogue().rooms.filter((room) => room.sectionId === section.id).length,
    views: ((section.rooms as Dict[]) ?? []).length,
  };
}

export function listFloors() {
  return currentCatalogue().sections.filter(section => section.kind === "floor").map(sectionSummary);
}

export function listOutdoorAreas() {
  return currentCatalogue().sections.filter(section => section.kind === "outdoor").map(sectionSummary);
}

export function getFloor(id: string) {
  const floor = currentCatalogue().sections.find(item => item.kind === "floor" && matchesSection(item, id));
  if (!floor) return undefined;
  const documents = floorPlanDocuments.filter((document) => document.floorId === floor.id);
  return {
    ...sectionSummary(floor),
    floorPlanDocuments: documents.length ? documents : undefined,
    rooms: currentCatalogue().rooms.filter(room => room.sectionId === floor.id),
  };
}

export function getOutdoorArea(id: string) {
  const area = currentCatalogue().sections.find(item => item.kind === "outdoor" && matchesSection(item, id));
  if (!area) return undefined;
  return { ...sectionSummary(area), rooms: currentCatalogue().rooms.filter(room => room.sectionId === area.id) };
}

export function listRooms(input: { floorId?: string; outdoorAreaId?: string; query?: string; offset?: number; limit?: number }) {
  const requestedSection = input.outdoorAreaId ?? input.floorId;
  // Legacy floor_id="garden" and floor_id="exterior" links still resolve to the combined outdoor area.
  const { sections, rooms } = currentCatalogue();
  const section = requestedSection ? sections.find((item) => matchesSection(item, requestedSection)) : undefined;
  const filtered = rooms.filter((room) => (!requestedSection || room.sectionId === section?.id) && matches(room, input.query));
  return paginate(filtered.map(({ views, ...room }) => ({ ...room, primaryImage: views[0] })), input.offset, input.limit);
}

export function getRoom(id: string, floorId?: string) {
  if (floorId) floorId = guestFloorId(floorId);
  id = guestRoomId(id);
  const clubKey = id.toLowerCase().replace(/^upper-basement\//, "").replace(/[’']/g, "").replace(/[^a-z0-9]+/g, " ").trim().replace(/^the /, "");
  const clubNames = new Map([
    ["princes head", "bar-games-room"], ["bar and games room", "bar-games-room"], ["bar games room", "bar-games-room"],
    ["cinema and projection booth", "cinema"], ["cinema", "cinema"],
    ["listening lounge", "wine-spirits-listening-lounge"], ["listening room", "wine-spirits-listening-lounge"],
    ["wine and spirits tasting room", "wine-spirits-tasting-room"], ["tasting room", "wine-spirits-tasting-room"]
  ]);
  id = clubNames.get(clubKey) ?? id;
  // The guest house is a separate property reached from the garden.
  const neighbour = slug(id.replace(/^(exterior|garden)\//i, ""));
  if (["the-cedars", "cedars", "the-cedars-guest-house", "guest-house", "no-34", "no34", "34-upper-phillimore-gardens", "the-cedars-future-landscape-proposal"].includes(neighbour)) {
    id = "the-cedars";
  } else if (neighbour === "former-no-34-boundary-existing-condition") {
    id = "east-garden-border";
  }
  if (["cedars-garden","the-cedars-garden","cedars-gardens","the-cedars-gardens"].includes(neighbour) || (floorId==="cedars" && neighbour==="garden")) {
    id="cedars-garden";
    if(floorId==="garden"||floorId==="exterior")floorId="cedars";
  }
  if (floorId === "garden" && ["the-cedars", "east-garden-border"].includes(id)) floorId = "exterior";
  // Keep the existing tour ID and deep links for the staff landing and its adjoining rooms.
  const staffName = normalize(id).replace(/^third-floor\//, "").replace(/\s+/g, "-");
  if (["staff-spine", "staff-on-call-bedrooms", "on-call-bedrooms", "staff-overnight-room"].includes(staffName)) {
    id = "service-wc-rear-landing";
  }
  const candidates = currentCatalogue().rooms.filter(room => (!floorId || room.sectionId === floorId) &&
    (room.id === id || `${room.sectionId}/${room.localId}` === id || room.localId === id || normalize(room.name) === normalize(id) ||
     (room.sectionId === "cedars" && room.views[0]?.suiteName && normalize(room.views[0].suiteName) === normalize(id.replace(/^(?:the[ -])?cedars[ /-]/i, "")))));
  if (candidates.length > 1) throw new Error(`Ambiguous room ${id}; use a floor-qualified room_id (${candidates.map(room => room.id).join(", ")}) or provide floor_id.`);
  const room = candidates[0];
  if (!room) return undefined;
  const documents = floorPlanDocuments.filter((document) =>
    document.floorId === room.floorId && document.roomIds?.includes(room.localId));
  const suite = (room.sectionId === "cedars" && room.views[0]?.suiteName) ||
    /^(principal-guest-bedroom|guest-bedroom-(two|three)|guest-room-(four|five|six|seven|eight))$/.test(room.localId);
  return { ...room, ...(suite || room.id === "the-cedars" ? { guestTablet: guestTablet() } : {}),
    ...(room.id === "plant-water-systems" ? { climate: systems.climate } : {}),
    ...(room.id === "the-cedars" ? {
    interiorSection: "cedars",
    arrival: { roomId: "cedars-arrival", tourUrl: PUBLIC_BASE_URL + "/ALBURY_HOUSE_TOUR.html#/cedars/cedars-arrival", frontUrl:imageUrl(room.views.find(v=>v.viewSlug==="street-front")?.path) },
    garden: { roomId: "cedars-garden", tourUrl: PUBLIC_BASE_URL + "/ALBURY_HOUSE_TOUR.html#/cedars/cedars-garden",
      views: room.views.filter(v=>v.path!==room.views[0].path && v.viewSlug!=="street-front").map(v=>({title:v.title,url:imageUrl(v.path,v.imageVersion),valid_at_story_opening:v.valid_at_story_opening,story_use:v.story_use})) },
    suiteGuideUrl: PUBLIC_BASE_URL + "/THE_CEDARS.html",
    suites: currentCatalogue().rooms.filter(r => r.sectionId === "cedars" && r.views[0]?.suiteName).map(r => ({
      name: r.views[0].suiteName, roomId: r.id, bed: r.views[0].bed, convertible: r.views[0].convertible, artworks:r.artworks,
      tourUrl: PUBLIC_BASE_URL + "/ALBURY_HOUSE_TOUR.html#/cedars/" + r.id,
      coverUrl: imageUrl(r.views.find(v=>v.doorView)?.path),
      interiorViewCount: r.views.filter(v=>!v.doorView).length,
    })),
    interiorTourUrl: PUBLIC_BASE_URL + "/ALBURY_HOUSE_TOUR.html#/cedars",
    interiors: currentCatalogue().rooms.filter(r => r.sectionId === "cedars" && r.id !== "cedars-garden" && r.id !== "cedars-arrival").map(r => ({
      id: r.id, name: r.name, level: r.level, description: r.description,
      views: r.views.map(view => ({ title: view.title, url: imageUrl(view.path, view.imageVersion), valid_at_story_opening:view.valid_at_story_opening,story_use:view.story_use })),
    })),
  } : {}), floorPlanDocuments: documents.length ? documents : undefined };
}

export function listStaff(input: { department?: string; employmentType?: string; query?: string; offset?: number; limit?: number }) {
  const employment = normalize(input.employmentType);
  const filtered = staff.people.filter((person) => (!input.department || normalize(person.department) === normalize(input.department)) && (!employment || normalize(person.employmentType).startsWith(employment)) && matches(person, input.query));
  return { asOf: staff.asOf, summary: staff.summary, ...paginate(filtered.map(withImage), input.offset, input.limit) };
}

export function getStaffMember(id: string) {
  const person = staff.people.find((item) => item.id === id || normalize(item.name) === normalize(id));
  return person ? withImage(person) : undefined;
}

export function listPartners(query?: string) {
  return staff.servicePartners.filter((item) => matches(item, query));
}

export function getPartner(id: string) {
  return staff.servicePartners.find((item) => item.id === id || normalize(item.name) === normalize(id));
}

export function listSpecialMenus() { return specialMenus; }

export function getSpecialMenu(id: string) {
  const menu = specialMenus.find(item => item.id === id);
  if (!menu) throw new Error(`Unknown special menu: ${id}. Use list_special_menus to choose one.`);
  return menu;
}

function illustratedChoice(choice: DiningChoice) {
  const dish = diningCalendar.dishes[choice.dishId];
  return choice.omitPhoto ? { dishId: choice.dishId, description: choice.description } : {
    dishId: choice.dishId, description: choice.description, image: dish.path, imageAlt: dish.imageAlt,
    imageUrl: imageUrl(dish.path), photoSeason: dish.photoSeason,
  };
}

function veganChoice(choice: VeganChoice) {
  return { ...illustratedChoice(choice), advanceNotice: !!choice.advanceNotice,
    ...(choice.standby ? { standby: illustratedChoice(choice.standby) } : {}) };
}

export function getMenuForDate(date: string, specialMenuId?: string) {
  const position = menuPosition(date);
  const day = diningByDate.get(date);
  const special = specialMenuId ? getSpecialMenu(specialMenuId) : undefined;
  const menuUrl = new URL("/ALBURY_CULINARY_MENU.html#today", PUBLIC_BASE_URL);
  menuUrl.searchParams.set("date", date);
  if (special) menuUrl.searchParams.set("special_menu_id", special.id);
  const meals: Dict[] = [];
  const season = day?.season === "Late summer" ? "summer" : day?.season.toLowerCase() ?? menuSeason(date);
  if (day) {
    meals.push({ meal: "Breakfast", main: diningCalendar.breakfast });
    for (const [meal, choice, vegan] of [["Lunch", day.lunch, day.veganLunch], ["Dinner", day.dinner, day.veganDinner]] as const) {
      const plantBased = veganChoice(vegan);
      const pudding = day.pudding?.meal === meal ? illustratedChoice(day.pudding) : undefined;
      meals.push({
        meal, main: choice.description, ...illustratedChoice(choice),
        ...(pudding ? { dessert: pudding.description, pudding } : {}),
        vegetarian: plantBased.description, vegan: plantBased,
      });
    }
  }
  if (special) {
    const index = meals.findIndex(row => row.meal === special.meal);
    const row = { meal: special.meal, ...special.menu, specialMenuId: special.id };
    if (index === -1) meals.push(row); else meals[index] = row;
  }
  return {
    ...position, season, seasonLabel: day?.season ?? null, sourceAnchor: STORY_DATE,
    source: "dated calendar", menuUrl: menuUrl.href, coverage: diningCalendar.coverage, covered: !!day,
    kitchenLead: day?.lead ?? null, theme: special?.name ?? day?.season ?? "",
    serviceContext: DRINK_SERVICE_CONTEXT, guestService: day?.guestService || null,
    snackOptions: day?.snacks.map(illustratedChoice) ?? [],
    specialMenu: special ? { id: special.id, name: special.name, meal: special.meal, notes: special.notes } : null,
    meals: meals.map<Dict>(meal => ({ day: position.day, season,
      theme: special && meal.meal === special.meal ? special.name : day?.season ?? "", ...meal })),
  };
}

export function getMenuRange(startDate: string, days: number) {
  const start = isoDate(startDate);
  const boundedDays = Math.max(1, Math.min(days, 31));
  return {
    startDate,
    days: boundedDays,
    menus: Array.from({ length: boundedDays }, (_, index) => getMenuForDate(new Date(start.valueOf() + index * 86_400_000).toISOString().slice(0, 10))),
  };
}

export function listAvailableFood(query?: string) {
  return culinary.availableFood.filter((item) => matches(item, query)).map((item) => ({ ...item, media: culinary.media[String(item.mediaId)] ? withImage(culinary.media[String(item.mediaId)]) : undefined }));
}

export function listSignatureBakes(query?: string) {
  const items = currentCatalogue().food.bakes.filter((item) => matches(item, query));
  return { total: items.length, items: items.map(withImage) };
}

export function listCordialServes(query?: string) {
  const items = culinary.cordialServes.filter((item) => matches(item, query));
  return { total: items.length, serves: items.map((item) => ({ ...item, cocktailImageUrl: imageUrl(String(item.cocktailImage)), alcoholFreeImageUrl: imageUrl(String(item.alcoholFreeImage)) })) };
}

export function listPantry(input: { category?: string; labelFamily?: string; includeSeasonal?: boolean; query?: string; offset?: number; limit?: number }) {
  const candidates = currentCatalogue().food.pantry.filter(item => input.includeSeasonal || !item.season).map(ground.labels);
  const filtered = candidates.filter((item) => (!input.category || normalize(item.category) === normalize(input.category)) && (!input.labelFamily || normalize(item.labelFamily) === normalize(input.labelFamily)) && matches(item, input.query));
  return { asOf: pantryItems.asOf, summary: pantryItems.summary, packaging:ground.packaging, categories: [...new Set(candidates.map((item) => item.category))].sort(), ...paginate(filtered.map(withImage), input.offset, input.limit) };
}

export function getPantryItem(id: string): Dict | undefined {
  const item = currentCatalogue().food.pantry.find((entry) => normalize(entry.id) === normalize(id) || normalize(entry.name) === normalize(id));
  if (!item) return undefined;
  const group = pantryGroups.find((candidate) => candidate.id === item.imageGroupId);
  return { ...ground.labels(withImage(item)), imageGroup: group ? withImage(group) : undefined };
}

export function listDrinks(input: { category?: string; query?: string }) {
  const allowed = new Set(["house drink", "core cordial", "seasonal cordial", "cocktail", "cordial cocktail", "alcohol-free cordial"]);
  const drinks = Object.values(culinary.media).filter((item) => allowed.has(String(item.category)) && (!input.category || normalize(item.category) === normalize(input.category)) && matches(item, input.query)).map(withImage);
  return { serviceContext: DRINK_SERVICE_CONTEXT, houseDrinks: drinks, waterAndHouseBrands: brands.map((brand) => ({ ...brand, externalUrl: brand.externalUrl })) };
}

export function listCollectionCategories() {
  return currentCatalogue().collections.map((collection) => ({ id: collection.id, name: collection.name, short: collection.short, description: collection.description, plan: collection.plan, planUrl: imageUrl(collection.plan), ...(collection.id==="vinyl"?{physicalRecords:vinyl.holding,listeningRooms:vinyl.rooms}:{}),itemCount: ((collection.rooms as Dict[]) ?? []).length }));
}

export function listCollectionItems(input: { collectionId?: string; query?: string; offset?: number; limit?: number }) {
  const noteQuery = input.collectionId==="library" && /^alex['’]?s notes?$/i.test(input.query?.trim()??"");
  const filtered = currentCatalogue().items.filter((item) =>
    (!input.collectionId || item.collectionId===input.collectionId ||
     (input.collectionId==="music" && /^LP(0[1-9]|1[0-4])$/.test(String(item.code)))) && (noteQuery ? !!item.alexNote : matches(item,input.query)));
  return paginate(filtered, input.offset, input.limit);
}

export function getCollectionItem(id: string) {
  return currentCatalogue().items.find((item) => item.code === id.toUpperCase() || item.id === id || item.legacyId === id || normalize(item.title) === normalize(id) || (!!item.alternateTitle && normalize(item.alternateTitle) === normalize(id)));
}

export function getGuestProvision(kind?: string) {
  const provisions: Dict[] = hospitality.collections.filter((item) => !kind || normalize(item.id).includes(normalize(kind)) || matches(item, kind)).map((item) => ({ ...withImage(item), whiteImageUrl: imageUrl(item.whitePath) }));
  const photographs = guestPhotos.filter(photo => matches(photo, kind));
  const code = kind?.trim().toUpperCase();
  const register = code ? guestPieces.filter(item => /^[GF]\d{2}$/.test(code)
    ? item.code === code : matches(item, kind) || (code === "ROBES" && matches(item, "robe"))) : undefined;
  for (const provision of provisions) {
    const current = guestPieces.find(item => item.provision_id === provision.id && String(provision.id).startsWith("gift-"));
    // Retain the fulfilment record and its versioned photograph for existing clients.
    if (current) Object.assign(provision, { registerCode: current.code, currentPresentation: {
      title: current.title, path: current.path, imageUrl: current.url, page: current.page, visible_details: current.visible_details,
    } });
  }
  return { guestTablet: guestTablet(), principles: hospitality.principles, serviceContext: DRINK_SERVICE_CONTEXT, provisions, photographs, register,
    guestRegister: { collection_id: "guest-register", count: guestPieces.length, page: PUBLIC_BASE_URL + "/ALBURY_GUEST_COLLECTION.html" } };
}

export function searchImages(input: { query?: string; kind?: string; offset?: number; limit?: number }) {
  const filtered = currentCatalogue().images.filter((item) => (!input.kind || item.kind === input.kind) && matches(item, input.query));
  return paginate(filtered, input.offset, input.limit);
}

export function getImage(idOrPath: string): Dict | undefined {
  const exact = (p: Dict) => p.id === idOrPath || p.path === idOrPath;
  const titled = (p: Dict) => normalize(p.title) === normalize(idOrPath);
  const lifeEntry=lifeByCode.get(idOrPath.toUpperCase()) ?? [...lifeByCode.values()].find(row=>row.path?.startsWith("images/life/")&&(row.image_id===idOrPath||row.path===idOrPath));
  if(lifeEntry?.path)return {...lifeEntry,id:lifeEntry.image_id,description:lifeEntry.visible_details,url:imageUrl(lifeEntry.path),kind:"collection"};
  const entry = guestPieces.find(piece => piece.image_id === idOrPath || piece.code === idOrPath.toUpperCase());
  if (entry) return entry;
  const guest = guestPhotos.find(photo => photo.image_id === idOrPath);
  if (guest) return guest;
  const catalogue = currentCatalogue().images;
  const photo = tourPhotos.find(exact) ?? supplemental.find(exact);
  if(photo) return photo;
  const asset = catalogue.find(exact);
  if(asset) return enrichImage(asset);
  const candidate = visualImages.find(exact) ?? tourPhotos.find(titled) ?? catalogue.find(titled) ?? supplemental.find(titled);
  return candidate && enrichImage(candidate);
}

export function eventsForDate(date: string, category?: string) {
  isoDate(date);
  return events.filter((event) => String(event.start_date) <= date && String(event.end_date) >= date && !String(event.excluded ?? "").split("|").includes(date) && (!category || normalize(event.category) === normalize(category)));
}

export function listEvents(input: { startDate: string; endDate?: string; category?: string; query?: string; offset?: number; limit?: number }) {
  isoDate(input.startDate);
  const endDate = input.endDate ?? input.startDate;
  isoDate(endDate);
  if (endDate < input.startDate) throw new Error("endDate must be on or after startDate.");
  const filtered = events.filter((event) => String(event.start_date) <= endDate && String(event.end_date) >= input.startDate && (input.startDate !== endDate || !String(event.excluded ?? "").split("|").includes(endDate)) && (!input.category || normalize(event.category) === normalize(input.category)) && matches(event, input.query));
  return { startDate: input.startDate, endDate, ...paginate(filtered, input.offset, input.limit) };
}

export function getForecast(date: string) {
  isoDate(date);
  const day = weatherByDate.get(date);
  if (!day) throw new Error(`No authored weather available for ${date}. Available dates: ${weather.coverage.start} through ${weather.coverage.end}.`);
  return {
    ...day,
    location: weather.location,
    timeZone: weather.timeZone,
    fictional: weather.fictional,
    source: weather.source,
    coverage: { ...weather.coverage },
    forecastUrl: `${PUBLIC_BASE_URL}/ALBURY_WEATHER.html?date=${date}`,
  };
}

export function getDateContext(date: string) {
  return { date, house: getHouseDay(date), menu: getMenuForDate(date), events: eventsForDate(date), weather: weatherByDate.has(date) ? getForecast(date) : null, weatherCoverage: { ...weather.coverage }, isStoryOpeningDate: date === STORY_DATE };
}

export function searchAlbury(input: { query: string; domains?: string[]; limit?: number }, roomSource: Dict[] = currentCatalogue().rooms) {
  const domains = new Set(input.domains?.length ? input.domains : ["rooms", "staff", "partners", "pantry", "collections", "food", "hospitality", "events"]);
  const records: Dict[] = [];
  if (domains.has("rooms") || domains.has("hospitality")) {
    const domain = domains.has("rooms") ? "rooms" : "hospitality";
    records.push(
      { domain, id: "house-climate", title: "Climate control and ventilation", text: systems.climate },
      { domain, id:"wall-controls", title:"Wall-mounted tablets and room controls", text:systems.roomControls },
      { domain, id: "house-audio", title: "Smart home and hidden speakers", text: systems.audio },
      { domain, id: "house-intranet", title: "House intranet, bedroom tablets and room service",
        text: [systems.intranet, systems.bedroom, systems.requests].join(" "), guide: guestTablet().guide }
    );
  }
  if(domains.has("pantry"))records.push({domain:"pantry",id:"house-labels",title:"Albury House pantry labels and packaging",text:ground.packaging});
  if(domains.has("collections")||domains.has("rooms")){
    const domain=domains.has("rooms")?"rooms":"collections";
    records.push({domain,id:"landing-art",title:"Landing art and stair galleries",text:ground.landingList.map(v=>v.text).join(" "),locations:ground.landingList},
      {domain,id:"drawing-room-hang",title:"Drawing Room gallery and temporary exhibitions",text:ground.gallery});
  }
  if (domains.has("rooms")) records.push(
    {domain:"rooms",id:"albury-size",title:"Albury House size, room count and bathrooms",text:[houseSource.dimensions.basis,"The main house directory lists 109 spaces including the roof terrace, 108 indoors. Suites and service areas are grouped.",houseSource.washrooms.description].join(" ")},
    {domain:"rooms",id:"albury-pianos",title:"Five pianos at Albury House",text:houseSource.pianos.description,instruments:houseSource.pianos.instruments},
    {domain:"rooms",id:"albury-house-history",title:"Albury House · villa and basements",text:scheme.history+" Each basement is 100 × 196 ft, or 19,600 sq ft gross."});
  if (domains.has("rooms")) records.push(...roomSource.map((item) => ({ domain: "rooms", id: item.id, title: item.name, floor: item.floorName, section: item.sectionName, kind: item.kind, level: item.level, text: item.description, aliases:item.aliases, landingArt:item.landingArt, instrumentCupboard:item.instrumentCupboard,storageInventory:item.storageInventory,instrumentGuide:item.instrumentGuide,gamesCupboard:item.gamesCupboard,kitchen:item.kitchen, image_description:item.image_description, vinyl:item.vinyl, books:item.books, artworks: item.artworks })));
  if (domains.has("staff")) records.push(...staff.people.map((item) => ({ domain: "staff", id: item.id, title: item.name, text: `${item.role ?? ""}. ${item.remit ?? ""} ${item.description ?? ""} ${item.career ?? ""}` })));
  if (domains.has("partners")) records.push(...staff.servicePartners.map((item) => ({ domain: "partners", id: item.id, title: item.name, text: `${item.type ?? ""}. ${item.remit ?? ""}` })));
  if (domains.has("pantry")) records.push(...currentCatalogue().food.pantry.map((item) => ({ domain: "pantry", id: item.id, title: item.name, text: `${item.category ?? ""}. ${item.description ?? ""} ${item.uses ?? ""} ${item.openingAvailability ?? ""} ${item.productionNotes ?? ""}` })));
  if (domains.has("collections")) records.push(...currentCatalogue().items.map((item) => ({ domain: "collections", id: item.id, title: item.title, collection: item.collectionName, code:item.code, setting:item.setting, storageInventory:item.storageInventory, text: item.description, ...(item.collectionId==="library"?{author:item.author,language:item.language,section:item.section,edition:item.edition,genre:item.genre,alternateTitle:item.alternateTitle,origin:item.origin,handling:item.handling,shelf:item.shelf,page:item.page,alexNote:item.alexNote}:{}), ...(item.collectionId==="vinyl"?{page:item.page,genre:item.genre,alexNote:item.alexNote,shelving:item.shelving,shelf:item.shelf,access:item.access,handling:item.handling,origin:item.origin}:{}), ...(item.collectionId==="cinema" && item.year ? {alternateTitle:item.alternateTitle,collections:item.collections,languages:item.languages,page:item.page,alexNote:item.alexNote} : {}), artist: item.artist, location: item.location })));
  if (domains.has("food")) records.push(...Object.values(culinary.media).map((item) => ({ domain: "food", id: item.id, title: item.title, text: `${item.category ?? ""}. ${item.description ?? ""} ${item.productionNotes ?? ""}` })));
  if (domains.has("hospitality")) records.push(...hospitality.collections.map((item) => ({ domain: "hospitality", id: item.id, title: item.title, text: text(item) })));
  if (domains.has("events")) records.push(...events.map((item) => ({ domain: "events", id: item.id, title: item.title, text: `${item.category ?? ""}. ${item.location ?? ""}. ${item.description ?? ""}`, startDate: item.start_date, endDate: item.end_date })));
  const filtered = records.filter((item) => matches(item, input.query));
  return { query: input.query, total: filtered.length, results: filtered.slice(0, Math.max(1, Math.min(input.limit ?? 20, 50))) };
}

export const testOnly = { menuPosition, allRooms: builtInCatalogue.rooms, allCollectionItems: builtInCatalogue.items,
  allImages: builtInCatalogue.images, events };

// Keep the editor's source catalogue intact. The public MCP follows the curated
// room tour and retains the separate guest house catalogue and its suite data.
type TourPhoto = Dict & {
  valid_at_story_opening?:boolean; story_use?:string;
  access: string; configuration?: unknown;
  image_id: string; path: string; view: string; view_slug: string; visible_details: string;
  room_aliases?: string[];
  floor_id: string; room_id: string; room_name: string; room_note: string; tour_url: string;
};
const tourPhotos = (requireJson("../site/data/public/tour-photographs.json") as TourPhoto[]).map(p=>ground.photo(scheme.photo(p))).map(p => ({
  ...p, id: p.image_id, kind: "room", title: p.view, description: p.visible_details, image_description:p.image_description, media_note:p.media_note, url: imageUrl(p.path),
}));
const tourIds = new Set(tourPhotos.map(p => p.id));
const byRoom = new Map<string, typeof tourPhotos>();
for (const p of tourPhotos) {
  const key = p.floor_id + "/" + p.room_id;
  byRoom.set(key, [...(byRoom.get(key) ?? []), p]);
}

function roomQuery(query?: string) {
  return query?.replace(/\b(?:the )?prince['’]?s head\b/gi,"The Prince’s Head").replace(/\bbar (?:and|&) games room\b/gi,"The Prince’s Head").replace(/\blistening lounge\b/gi,"Listening Room").replace(/\b(?:the )?dorm\b/gi, "Vinyl Suites").replace(/\bfriends['’] salon\b/gi,"The Hangout");
}

export function searchPublishedImages(input: { query?: string; kind?: string; tour_only?: boolean; offset?: number; limit?: number }) {
  const catalogue = currentCatalogue();
  const guestPaths = new Set(catalogue.rooms.filter(r => r.sectionId === "cedars").flatMap(r => r.views.map(v => v.path)));
  const images: Dict[] = input.tour_only ? tourPhotos : [
    ...tourPhotos, ...supplemental,
    ...catalogue.images.filter(i => !tourIds.has(String(i.id)) && (i.kind !== "room" || guestPaths.has(i.path))).map(enrichImage),
  ];
  const query = roomQuery(input.query);
  // A suite may mention doors in its room note. Only return entrance photographs for door sets.
  const doorSet = /guest|suites?|literary|vinyl|second|third/i.test(query ?? "") && /^(?:(?:the|albury|house|guest|rooms?|suites?|literary|vinyl|second|third|floor)\s+)+doors?$/i.test(query?.trim() ?? "");
  const floor = /literary|second/i.test(query ?? "") ? "second-floor" : /vinyl|third/i.test(query ?? "") ? "third-floor" : undefined;
  const image_descriptions = (!input.tour_only && (!input.kind || input.kind==="room") && query?.trim() && !doorSet) ? publicRooms().filter(r=>r.image_description && !r.viewCount && matches([r.name,r.aliases,r.id,r.description],query)).map(r=>({room_id:r.localId,floor_id:r.floorId,name:r.name,image_description:r.image_description,image_id:null,status:"Written reference only"})) : [];
  return { ...(image_descriptions.length?{image_descriptions}:{}), ...paginate(images.filter(i => (!input.kind || input.kind === i.kind) &&
    (doorSet ? (i.floor_id === "second-floor" || i.floor_id === "third-floor") && (i.view_type === "suite door" || i.view_type === "door") && (!floor || i.floor_id === floor)
             : matches(i, query))), input.offset, input.limit), reference_use:referenceUse };
}

function publicRooms() {
  const catalogue = currentCatalogue();
  const rooms: Dict[] = [];
  for (const [key, photos] of byRoom) {
    const p = photos[0]!;
    const original = catalogue.rooms.find(r => r.sectionId === p.floor_id && r.localId === p.room_id);
    const section = catalogue.sections.find(f => f.id === p.floor_id);
    const outdoor = p.floor_id === "exterior";
    const views = photos.map(v => ({
      image_id: v.id, valid_at_story_opening:v.valid_at_story_opening,story_use:v.story_use, title: v.view, description: v.image_description ?? v.description, visible_details:v.visible_details, image_description:v.image_description, media_note:v.media_note, path: v.path, imageUrl: v.url,
      viewSlug: v.view_slug, tour_url: v.tour_url, access: v.access, configuration: v.configuration,
    }));
    rooms.push({
      id: p.room_id, localId: p.room_id, sectionId: p.floor_id, sectionName: section?.name,
      kind: section?.kind, floorId: outdoor ? null : p.floor_id, outdoorAreaId: outdoor ? p.floor_id : null,
      ...original, name: p.room_name, access: p.access, views,
      description: p.room_id === "bar-games-room" ? p.room_note + " " + princesHeadProjection : p.room_note,
      tour_url: PUBLIC_BASE_URL + "/ALBURY_HOUSE_TOUR.html#/" + key, viewCount: views.length,
    });
  }
  const current = scheme.rooms(([...rooms, ...catalogue.rooms.filter(r => r.sectionId === "cedars")] as Dict[]).map(room=>{
    const player=vinyl.rooms.find(p=>p.roomId===room.localId||p.roomId===room.id);
    const shelf=books.rooms.find(s=>s.roomId===room.localId||s.roomId===room.id||(room.localId==='private-gallery'&&s.roomId==='private-vestibule'));
    const result=player ? {...room,vinyl:{...player,turntable:true,guide:PUBLIC_BASE_URL+'/ALBURY_VINYL.html?room='+encodeURIComponent(player.name)}} : room;
    return shelf ? {...result,books:{...shelf,guide:PUBLIC_BASE_URL+'/ALBURY_LIBRARY.html?room='+encodeURIComponent(shelf.name)+'#catalogue'}} : result;
  }));
  for(const room of current){
    ground.apply(room);
    if(!houseFloorIds.has(room.sectionId)||room.localId==="roof-terrace")continue;
    room.roomControls=systems.roomControls;
    const piano=pianoByRoom.get(room.localId);
    if(piano)room.piano=piano;
    if(room.localId==="instrument-library"){
      const plan = catalogue.rooms.find(r=>r.localId===room.localId)?.views.find(v=>v.diagram);
      room.planUrl=imageUrl(plan?.path);
    }
    const musicRoom=musicRooms[room.localId];
    if(musicRoom){
      room.description=musicRoom.description;
      room.image_description=musicRoom.image_description;
      room.storageInventory=musicRoom.inventory;
      room.instrumentGuide=PUBLIC_BASE_URL+"/ALBURY_INSTRUMENT_ROOMS.html#"+room.localId;
      if(room.instrumentCupboard)room.instrumentCupboard={...room.instrumentCupboard,contents:Object.values(musicRoom.inventory).slice(1,-1)};
    }
    if(room.localId==="technical-instrument-storage" || room.localId==="instrument-library"){
      room.registered_equipment=catalogue.items
        .filter(item=>item.collectionId==="music" && item.room_id===room.localId && item.floor_id===room.sectionId)
        .map(({code,title,paired_with,page})=>({code,title,paired_with,page}));
    }
  }
  return current as Dict[];
}

export function publishedRoom(id: string, floorId?: string) {
  if (floorId) floorId = guestFloorId(floorId);
  if (/^(?:music room )?instrument (?:closet|cupboard)$/i.test(id.trim())) id="music-room";
  if (/^(?:the )?(?:studio albury |studio )?instrument library$/i.test(id.trim()) || id.toUpperCase()==="ST08") id="instrument-library";
  const requested = scheme.lookup(id);
  if (requested) {
    const floor = scheme.specs[requested].floor;
    const explicit = id.includes("/") ? scheme.floorId(id.split("/")[0]) : floorId;
    // Old B1 laundry links still resolve to the current B2 location.
    if (floorId && floorId !== floor && !(requested==="laundry-garment-care" && floorId===scheme.B1)) return undefined;
    if (explicit && explicit !== floor && !(requested==="laundry-garment-care" && explicit===scheme.B1)) return undefined;
    id = requested;
    floorId = floor;
  }
  const alias = !requested && tourPhotos.find(p => (!floorId || p.floor_id === floorId) &&
    p.room_aliases?.some(a => normalize(a) === normalize(id)));
  if (alias) { id = alias.room_id; floorId = alias.floor_id; }
  const original = getRoom(id, floorId);
  if (original?.sectionId === "cedars") {
    const room=publicRooms().find(x=>x.id===original.id);
    return { ...original, vinyl:room?.vinyl, books:room?.books };
  }
  const selected = publicRooms().find(r => original ? original.id === r.id :
    (!floorId || floorId === r.sectionId) && (r.id === id || r.sectionId + "/" + String(r.localId) === id || normalize(r.name) === normalize(id)));
  // The canonical Club Alex views are used by configuration selectors.
  // A separate tour series includes the extra rehearsal and detail photographs.
  if (original?.localId === "bar-games-room" && selected) {
    return { ...original, roomControls:selected.roomControls, piano:selected.piano, ceilingHeight:selected.ceilingHeight, dimensions:selected.dimensions, floorPlanDocuments:undefined, image_description:selected.image_description, media_note:selected.media_note,
      vinyl:selected.vinyl, name: selected.name, description: selected.description, tour_url: selected.tour_url, tourPhotographs: selected.views,
      tourPhotographCount: selected.viewCount, tourNote: selected.description };
  }
  return selected ? { ...original, ...selected, ...(scheme.floorText[String(selected.sectionId)]?{floorPlanDocuments:undefined}:{}) } : original;
}

export function publishedRooms(input: Parameters<typeof listRooms>[0]) {
  const id = input.outdoorAreaId ?? input.floorId;
  const section = id && currentCatalogue().sections.find(f => matchesSection(f, id));
  const rooms = publicRooms().filter(r => (!id || (section && section.id === r.sectionId)) && matches(r, roomQuery(input.query)));
  return paginate(rooms.map(({views, ...room}) => ({...room, primaryImage:(views as Dict[])[0]})), input.offset, input.limit);
}

export function publishedSection(section: Dict | undefined) {
  if (!section || section.id === "cedars") return section;
  const rooms = publicRooms().filter(r => r.sectionId === section.id);
  return { ...scheme.section(section), ...(section.id==="raised-ground"?{description:ground.overview}:{}),reference_use:referenceUse, uniqueRooms: rooms.length, views: rooms.reduce((n,r) => n + Number(r.viewCount),0),
    ...(section.rooms ? { rooms } : {}) };
}

export function publishedSummary() {
  const summary = getSummary();
  const rooms = publicRooms();
  const currentHouse=scheme.house(summary.house,rooms);
  return { ...summary, house:Object.assign(currentHouse,{raisedGround:ground.overview,landingArt:ground.landingList,gallery:ground.gallery,
    pantryPackaging:ground.packaging,kitchenService:ground.service,levels:currentHouse.levels.map((v:Dict)=>v.id==="raised-ground"?{...v,description:ground.overview}:v)}), totals: { ...summary.totals, rooms: rooms.length,
    books:books.holding, indexedBooks:books.records.length, bookOrigins:books.origins, vinylRecords:vinyl.holding, indexedVinyl:vinyl.records.length, turntables:vinyl.rooms.length, roomViews: rooms.reduce((sum, room) => sum + Number(room.viewCount), 0),
    houseTourPhotographs: tourPhotos.length,
    alexPhotographs: supplemental.filter(p=>p.kind==="alex").length, workingScenes:supplemental.filter(p=>p.kind==="work").length,
    foodAndHospitalityPhotographs: visualImages.length-supplemental.length, images: searchPublishedImages({limit:1}).total } };
}

export function searchPublishedAlbury(input: Parameters<typeof searchAlbury>[0]) {
  return { ...searchAlbury({...input, query:roomQuery(input.query) ?? input.query}, publicRooms()), reference_use:referenceUse };
}
