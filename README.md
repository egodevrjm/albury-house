# Albury House

The deployed project contains the Albury House visitor site, a public MCP reference and a private editor for room views and collections.

- Website: <https://albury-house.vercel.app/ALBURY_WELCOME.html>
- MCP endpoint: <https://albury-house.vercel.app/mcp>

The MCP covers the house and its rooms, household staff, external partners, menus resolved against a date, the complete P01–P47 pantry, house collections, guest provision, image retrieval, and dated London events. The dated kitchen calendar covers 11 August 2025 through 31 December 2026.

The public Albury House website: guest welcome, house guide, interactive Walk Albury maps, room tour, collections, house identity, kitchen and front of house, weekly menus, London calendar and authored story weather.

This repository is the optimized deployment artifact generated from `aw_v45`. Public structured content is available under `site/data/public/`; schedule data is under `site/data/`. Images are deployed as WebP or SVG.

The private Albury operations collection is deliberately excluded from this public repository.

## Floors and outdoor area

Albury has seven internal floors, including its two basements:

| Name | Physical level |
|---|---|
| Albury Spa | Lower Basement |
| Club Alex | Upper Basement |
| Raised Ground | Raised Ground |
| Music Nobile | First Floor |
| Principal guest suites | Second Floor |
| The Dorm | Third Floor |
| Alex's Apartment | Top Floor |

Exterior & Garden is one combined outdoor area. [The Cedars](https://albury-house.vercel.app/ALBURY_HOUSE_TOUR.html#/cedars) has its own guest-house section. The nine tour sections comprise seven floors, Exterior & Garden and The Cedars. Use `list_rooms` with `floor_id` set to `cedars` for [arrival at No. 34](https://albury-house.vercel.app/ALBURY_HOUSE_TOUR.html#/cedars/cedars-arrival), 19 interior entries and [the guest garden](https://albury-house.vercel.app/ALBURY_HOUSE_TOUR.html#/cedars/cedars-garden). Use `get_room` with `room_id` set to `cedars-garden` for all six garden views. Each of the nine suite galleries opens on the bedroom, followed by a second interior view, the en-suite shower room and an individual door portrait. Magnolia’s shower room retains its own address in the walk. The [suite guide](https://albury-house.vercel.app/THE_CEDARS.html) pairs every door with its artwork and links to the publishing gallery. `get_room` with `room_id` set to `the-cedars` includes the overview, grounds and interior index. Six of its nine suites have fixed super kings and three have zip-and-link super kings that can become twins. `list_floors` returns only the seven internal floors. Use `list_outdoor_areas` and `get_outdoor_area` for the frontage, mews, terraces and garden. Stable internal floor IDs and legacy names remain supported; old garden tour links and room filters resolve to the combined outdoor area. Outdoor room records have `floorId: null` and an `outdoorAreaId`.

The house is Albury House. Studio Albury is the live room and control room on Music Nobile; the floor’s rec room is separate. The double-height live room contains two normal-height isolation booths: one comfortably holds three to four people for voice work, and the other comfortably fits a string quartet seated in the round. Room records expose their studio name, parent room, ceiling type and comfortable capacity.

Walk Albury is available at `/ALBURY_WALK.html`. It links 117 current spaces across seven floors, the grounds and a separate guest-house directory to their photographs, with room focus, zoom, floor changes, search, deep links and backtracking. Historical/proposal material stays in the gallery. Layouts are schematic, not measured plans. Source and build instructions live in `aw_v45/site/README.md`.


## Weather by story date

`get_forecast({"date":"2025-08-11"})` returns the supplied daily London weather, including condition, high/low °C and °F, precipitation mm/chance %, wind mph, provenance and date coverage. It covers 518 days, 1 August 2025–31 December 2026 inclusive. Invalid calendar dates and uncovered dates return errors; there is no extrapolation. This is authored story weather.

`get_date_context` also includes `weather` (or null outside coverage) alongside menus and events. The MCP reads generated `site/data/public/weather.json`; its source is `aw_v45/content/schedules/weather.csv`. Rebuild via `python3 aw_v45/site/build_content.py`, then copy the generated weather JSON, CSV and browser fallback together with the weather UI files into this deployment. The public weather page and Welcome panel share that CSV.

## Dated menus and special occasions

The daily page, weekly page and MCP share `site/data/public/dining-calendar.json`, drawn from the original workbook and subsequent seasonal menus. From 11 August 2025 through 31 December 2026, each date has breakfast provision, lunch and dinner, vegan options and snacks, with puddings and guest service where scheduled. The house dishes gallery includes 96 individual photographs showing late-summer plating and each dish’s autumn and winter variations.

Use `get_menu_for_date` for one day and `get_menu_range` for a span of dates. Uncovered dates report `covered: false` with an empty regular menu. Six optional occasion menus in `site/data/public/special-menus.json` remain available through `list_special_menus` and `get_special_menu`. Supplying `special_menu_id` to `get_menu_for_date` selects the designated lunch or dinner.

Before preparing a Vercel release, run `npm run restore:media` to fill any missing media from the current production deployment, then `npm run check`. Recovery preserves existing files and fails if any of its inputs are unavailable. Vercel runs `npm run check:media` before accepting a build. It checks local image references and the recovery manifest, and resolves the configured legacy image aliases. Check database-managed image URLs against the preview catalogue and the live MCP after release.

Pantry images: `11-house-sauces.webp` shows P34–P37, and the updated `10-house-ice-creams.webp` shows P29, P30 and P38. The former two-tub photograph is archived with the REFRESH maintenance files.

The individual pantry gallery is at `ALBURY_PANTRY_ITEMS.html`. It lists the numbered products, seasonal cordial recipes and additional published preparations, with individual portraits where available. `get_pantry_item.imageUrl` is the single-product photograph; `imageGroup.imageUrl` is the existing group photograph. Rebuild the canonical page with `python3 aw_v45/site/build_content.py` and the optimized copy with `python3 aw_v45/site/build_pantry_portraits.py --optimized` after changing pantry records.

Bethan’s seven signature bakes and all eight cordial cocktail/alcohol-free pairs now have individual photographs. They are shown in the Available food and Drinks sections; `list_signature_bakes` returns a single `imageUrl` for each bake and `list_cordial_serves` returns separate `cocktailImageUrl` and `alcoholFreeImageUrl` values. The site assets are under `images/albury-culinary/signature-bakes/` and `images/albury-culinary/cordial-serves/`.

## Personal gifts sent from Albury

`ALBURY_GIFTS.html` shows six personal courier/post formats. `get_guest_provision({"kind":"sent gifts"})` returns their contents, ownership, packing, storage and photographs. `search_albury` includes the `hospitality` domain; `search_images` exposes their stable image IDs as hospitality images. Dedicated sealed cordial gift batches are validated for ambient storage unopened and refrigerated after opening; fresh service stock retains its refrigeration rules. No dispatch or public retail offer is established.

## Today at Albury

Edit the twelve house guides in `site/data/public/life.json`, then run `node scripts/build-life.cjs` from the repository root to rebuild their HTML, the search page and its index. Run this again after changing indexed collections, the tour, staff, dishes or London listings. The numbered cellar entries share one illustrative portrait per lot. The ledger supplies names, quantities, vintages and bottle formats.

The welcome page, `get_house_day` and `get_date_context` use `site/data/public/house-days.json`. Each date points to guide codes for suggestions, with a typical service pattern. The pattern does not confirm attendance. Never infer a booking from a suggested film, record, menu or activity. Keep private diaries and duty rosters out of the published files.
