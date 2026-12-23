---
title: "Building Footprint Area in Square Metres and Square Feet"
description: "/buildings and /places/buildings now return the ground area each building covers, in m² and sq ft, on every plan. What the number is and isn't, and how to use it to check square footage and find the other structures at an address."
authors: [adenforshaw]
tags: [buildings, endpoints]
keywords:
  - building footprint area api
  - building square footage api
  - square footage by address
  - overture buildings api
image: /img/cards/footprint-area.jpg
image_alt: "The wedge-shaped footprint of the Flatiron Building in New York, filled with blue squares on a yellow plan of the blocks around it"
---

Every building from `/buildings` now comes with its footprint area: **`ext_footprint_area_m2`** and **`ext_footprint_area_sqft`**, the ground its outline covers. `/places/buildings` returns the same on `ext_building`, for the building each place sits in. It's on every plan, with no extra parameter.

<!-- truncate -->

![Building outlines around the Flatiron Building in New York. The Flatiron is highlighted and labelled 1,006.5 m², 10,834 sq ft, inside a dashed 40 m circle, and the larger neighbouring buildings are labelled with their areas in square feet](/img/blog/footprint-area.jpg)

## What it looks like

The building at a point is usually the first result of a small search, because results come back nearest first. Here's the Flatiron Building:

```bash
curl -H "x-api-key: DEMO-API-KEY" -G 'https://api.overturemapsapi.com/buildings' \
-d 'lat=40.74111' -d 'lng=-73.98966' -d 'radius=40' -d 'limit=25' \
-d 'includes=names,class,height,num_floors,ext_footprint_area_m2,ext_footprint_area_sqft'
```

```json
{
  "id": "427a3a3a-77ad-48b4-b3bc-8fb14852e601",
  "properties": {
    "names": { "primary": "Flatiron Building" },
    "class": "office",
    "height": 86,
    "num_floors": 21,
    "ext_footprint_area_m2": 1006.5,
    "ext_footprint_area_sqft": 10834
  }
}
```

One other small building, entirely inside the circle, comes back after it with its own area. `/buildings` only returns buildings that sit wholly within the search circle, so a building that crosses the edge is left out.

## Footprint, not floor area

The number is the ground the outline covers. The Flatiron covers 10,834 sq ft of Manhattan however tall it is. For a rough gross floor area, multiply by `num_floors`: 21 × 10,834 gives about 227,500 sq ft. Treat that as an estimate, because upper floors aren't always the same size as the ground floor, and `num_floors` is only known for some buildings. Around the Flatiron, 15 of the 60 buildings in the picture have it.

A few more things the area is and isn't:

- It's computed from the polygon on the WGS84 spheroid, so it's accurate at any latitude, not distorted the way a flat map projection would be.
- Holes in the outline, such as courtyards, are left out.
- Outlines come from OpenStreetMap, Microsoft, Google and other sources (each building's `sources` says which). Most are traced from aerial imagery, so they usually follow the roof line, eaves included.
- It's `null` when a building has no polygon.

Square metres are rounded to one decimal place and square feet to a whole number.

## What people use it for

We added it because of how customers already use `/buildings`. Some customers look up every property they work on this way: a small search for the building at the address, and a wider one for the rest of the lot. Until now, every one of those lookups had to work the area out from the polygon. Now it's in the response.

The same pattern covers a lot of jobs:

- **Checking square footage.** Compare the footprint with what someone typed into a form, and flag the ones that are far apart.
- **Finding the other structures at an address.** A detached garage, a guest house or a large shed shows up as its own building, with its own area.
- **First estimates for roofing and solar.** The footprint is the roof's area seen from above. Allow for pitch before you quote.
- **Insurance and property data.** Size, height, floors and class together, from one request.

## Getting the building at an address

```typescript
const params = new URLSearchParams({
  lat: "40.74111",
  lng: "-73.98966",
  radius: "40",
  limit: "25",
  includes: "class,num_floors,ext_footprint_area_sqft",
});
const res = await fetch(`https://api.overturemapsapi.com/buildings?${params}`, {
  headers: { "x-api-key": "YOUR-API-KEY" },
});
const buildings: { id: string; properties: Record<string, any> }[] = await res.json();
const total = Number(res.headers.get("Pagination-Count"));

const [main, ...others] = buildings; // nearest first
console.log(`${main?.properties.ext_footprint_area_sqft} sq ft, plus ${others.length} other buildings`);
if (total > buildings.length) console.warn(`${total - buildings.length} more buildings: raise limit or page`);
```

Two habits keep the answer complete. Always set `limit`: without it you get 100 buildings at most, and a dense block can have more within a few hundred metres. And read `Pagination-Count`, which is the total for the search, so you can tell a full answer from a cut-off one. And make the radius comfortably bigger than the building you're after: only buildings wholly inside the circle come back, so if a small search returns nothing, the building may reach past its edge, or the point may be in the street. Widen it before deciding there's nothing there.

It's live now on `/buildings` and `/places/buildings`. If there's another figure you work out from every response, tell us and we'll look at adding it.
