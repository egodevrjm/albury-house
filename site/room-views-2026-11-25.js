(() => {
  const updates = [
  {
    "section": "raised-ground",
    "anchor": "images/albury/ground-floor/07-dining-room.webp",
    "view": {
      "path": "images/albury/dining-20261221/twelve.webp",
      "imageVersion": "20261221-dining",
      "title": "Dining Room — The table for twelve",
      "legacySlugs": [
        "07-dining-room",
        "dining-room-summer-daylight"
      ]
    },
    "asset": {
      "id": "images.albury.raised-ground.dining-room-summer-daylight",
      "path": "images/albury/dining-20261221/twelve.webp",
      "imageVersion": "20261221-dining",
      "format": "webp"
    },
    "replace": true
  },
  {
    "section": "exterior",
    "anchor": "images/albury/garden/2026-11-24/rear-terrace-bronze-canopy.jpg",
    "view": {
      "path": "images/albury/garden/2026-11-25/rear-terrace-lounge-blue-hour.webp",
      "imageVersion": "20261129-tour-media",
      "title": "Rear Terrace — Lounge at Blue Hour",
      "description": "View along the terrace at blue hour."
    },
    "asset": {
      "id": "images.albury.exterior.rear-terrace-lounge-blue-hour",
      "path": "images/albury/garden/2026-11-25/rear-terrace-lounge-blue-hour.webp",
      "imageVersion": "20261129-tour-media",
      "format": "webp"
    }
  },
  {
    "section": "exterior",
    "anchor": "images/albury/garden/2026-11-25/rear-terrace-lounge-blue-hour.webp",
    "view": {
      "path": "images/albury/garden/2026-11-25/rear-terrace-from-the-table.webp",
      "imageVersion": "20261129-tour-media",
      "title": "Rear Terrace — From the Dining Table",
      "description": "The view from the dining table."
    },
    "asset": {
      "id": "images.albury.exterior.rear-terrace-from-the-table",
      "path": "images/albury/garden/2026-11-25/rear-terrace-from-the-table.webp",
      "imageVersion": "20261129-tour-media",
      "format": "webp"
    }
  },
  {
    "section": "raised-ground",
    "anchor": "images/albury/ground-floor/06-kitchen-breakfast-room.webp",
    "view": {
      "path": "images/albury/ground-floor/2026-11-25/principal-kitchen-from-the-breakfast-table.webp",
      "imageVersion": "20261129-tour-media",
      "title": "Principal Kitchen — From the Breakfast Table",
      "description": "The kitchen from the breakfast table."
    },
    "asset": {
      "id": "images.albury.raised-ground.principal-kitchen-from-the-breakfast-table",
      "path": "images/albury/ground-floor/2026-11-25/principal-kitchen-from-the-breakfast-table.webp",
      "imageVersion": "20261129-tour-media",
      "format": "webp"
    }
  },
  {
    "section": "raised-ground",
    "anchor": "images/albury/ground-floor/2026-11-25/principal-kitchen-from-the-breakfast-table.webp",
    "view": {
      "path": "images/albury/ground-floor/2026-11-25/principal-kitchen-at-work.webp",
      "imageVersion": "20261129-tour-media",
      "title": "Principal Kitchen — At Work",
      "description": "A view during prep."
    },
    "asset": {
      "id": "images.albury.raised-ground.principal-kitchen-at-work",
      "path": "images/albury/ground-floor/2026-11-25/principal-kitchen-at-work.webp",
      "imageVersion": "20261129-tour-media",
      "format": "webp"
    }
  },
  {
    "section": "raised-ground",
    "anchor": "images/albury/ground-floor/2026-11-25/principal-kitchen-at-work.webp",
    "view": {
      "path": "images/albury/ground-floor/2026-11-25/principal-kitchen-stocked-pantry.webp",
      "imageVersion": "20261129-tour-media",
      "title": "Principal Kitchen — Inside the Pantry",
      "description": "The shelves and prep fridge."
    },
    "asset": {
      "id": "images.albury.raised-ground.principal-kitchen-stocked-pantry",
      "path": "images/albury/ground-floor/2026-11-25/principal-kitchen-stocked-pantry.webp",
      "imageVersion": "20261129-tour-media",
      "format": "webp"
    }
  },
  {
    "section": "upper-basement",
    "anchor": "images/albury/upper-basement/club-alex-2026-11-24/from-the-stage.jpg",
    "view": {
      "path": "images/albury/upper-basement/club-alex-2026-11-25/empty-stage-welmar.webp",
      "imageVersion": "20261129-tour-media",
      "title": "The Prince’s Head — Empty Stage",
      "description": "The stage between setups."
    },
    "asset": {
      "id": "images.albury.upper-basement.empty-stage-welmar",
      "path": "images/albury/upper-basement/club-alex-2026-11-25/empty-stage-welmar.webp",
      "imageVersion": "20261129-tour-media",
      "format": "webp"
    }
  }
];
  const content = window.ALBURY_CONTENT;
  for (const { section, anchor, view, replace, asset } of updates) {
    const rooms = content.rooms.tour.find(floor => floor.id === section)?.rooms;
    const index = rooms?.findIndex(candidate => candidate.path === anchor) ?? -1;
    if (index < 0) continue;
    const updated = { ...rooms[index], ...view };
    if (updated.path !== rooms[index].path) {
      delete updated.story_use;
      delete updated.valid_at_story_opening;
    }
    if (updated.path.endsWith('/principal-kitchen-at-work.webp')) {
      Object.assign(updated,{"valid_at_story_opening":false,"story_use":"Not valid at story opening. Use only once the story has moved forward."});
    }
    if (!replace) {
      delete updated.legacySlugs;
      delete updated.configurationId;
    }
    rooms.splice(index + (replace ? 0 : 1), replace ? 1 : 0, updated);
    content.assets.assets.push(asset);
  }
})();
