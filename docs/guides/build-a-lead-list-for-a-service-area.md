---
sidebar_position: 11
image: /img/cards/build-a-lead-list-for-a-service-area.jpg
sidebar_custom_props:
  job: list
  image: /img/cards/build-a-lead-list-for-a-service-area.jpg
  image_alt: "A yellow electric cable looped round a group of lit houses, with a few dark houses left outside"
title: Build a lead list for a whole service area
description: List every business of one kind inside a borough, county or sales territory with the Overture Maps API. Cover the area with several radius searches, remove duplicates and keep only what falls inside the boundary. Worked example with electricians in Islington, London.
keywords:
  - lead list by area
  - service area business list
  - territory lead generation api
  - businesses inside a boundary
  - overture places by borough
---

# Build a lead list for a whole service area

Sales territories and service areas are rarely circles. A plumber covers a borough, a wholesaler covers a few counties, a field rep covers whatever the map on the office wall says. A single radius search either misses the corners or drags in half the next town.

This guide builds the list for a real boundary instead. It fetches the area's outline from [`/divisions`](../api-endpoints/divisions), covers it with several radius searches on [`/places`](../api-endpoints/places), removes the duplicates where circles overlap, and keeps only the businesses inside the line. The worked example is **every electrician in the London Borough of Islington with a phone number**. London is one of the demo key's cities, so every request below works as written with `DEMO-API-KEY`.

![A map of Islington's boundary covered by six dashed 2 km circles, with 68 electricians inside the boundary in red and 174 outside it in grey](/img/guides/build-a-lead-list-for-a-service-area.png)

<sub>The finished run: six radius searches, 242 unique electricians found, 68 inside Islington kept. Map: OpenFreeMap, © OpenMapTiles, data © OpenStreetMap contributors.</sub>

## What you'll build

A TypeScript script (Node 20+) that takes an area's name and a business category, and saves a CSV with one row per business inside that area: name, category, address, postcode, phone, website, Overture's confidence score and coordinates. It works for any area Overture has a boundary for: a borough, a county, a city.

If you only need the file and not the code, the [account app](https://app.overturemapsapi.com/exports) builds a list by category and area from a form, and sells a single list without a plan. See [pricing](/pricing): $9 for up to 2,500 places, $15 for up to 10,000 and $19 for up to 25,000.

## Step 1: Get the area's boundary

Find the division by name, then fetch its outline. A name search returns metadata only, so it is quick:

```bash
curl -H "x-api-key: DEMO-API-KEY" -G 'https://api.overturemapsapi.com/divisions' \
  -d 'name=Islington' -d 'country=GB' -d 'subtype=county' -d 'limit=1'
```

```json
[
  {
    "id": "b8ccf51b-0f33-4692-9da2-b1adc67d7333",
    "bbox": { "xmin": -0.1424, "ymin": 51.5185, "xmax": -0.0766, "ymax": 51.5755 },
    "properties": { "subtype": "county", "admin_level": 2, "primary_name": "Islington", "country": "GB" }
  }
]
```

London boroughs are `county` divisions at `admin_level` 2. Asking for `subtype=county` skips the other matches, such as the "London Borough of Islington" neighbourhood entry and New Islington in Manchester. Then fetch the polygon by ID:

```bash
curl -H "x-api-key: DEMO-API-KEY" \
  'https://api.overturemapsapi.com/divisions/b8ccf51b-0f33-4692-9da2-b1adc67d7333'
```

The response is a `Polygon` in `[lng, lat]` order. In TypeScript:

```typescript
import { writeFileSync } from "node:fs";

const API = "https://api.overturemapsapi.com";
const KEY = process.env.OVERTURE_API_KEY ?? "DEMO-API-KEY";
const RADIUS = 2_000; // the demo key's maximum; up to 25,000 on your own key
const FILTERS = { taxonomy: "electrician", has_contact: "phone" };

type Ring = [number, number][]; // [lng, lat] pairs
type Feature = {
  id: string;
  geometry: { type: "Point"; coordinates: [number, number] };
  properties: {
    names: { primary: string };
    taxonomy?: { primary: string };
    addresses?: { freeform?: string; locality?: string; postcode?: string }[];
    phones?: string[];
    websites?: string[];
    confidence: number;
  };
};

async function get(path: string, params: Record<string, string> = {}): Promise<Response> {
  const res = await fetch(`${API}${path}?${new URLSearchParams(params)}`, {
    headers: { "x-api-key": KEY },
  });
  if (!res.ok) throw new Error(`${path} failed: ${res.status} ${await res.text()}`);
  return res;
}

async function boundary(name: string, country: string): Promise<Ring> {
  const matches: any[] = await (
    await get("/divisions", { name, country, subtype: "county", limit: "1" })
  ).json();
  if (matches.length === 0) throw new Error(`No division called ${name}`);
  const area = await (await get(`/divisions/${matches[0].id}`)).json();
  if (area.geometry.type !== "Polygon") throw new Error("Expected a single polygon");
  return area.geometry.coordinates[0];
}
```

Islington's outline comes back as a simplified shape with nine points, which you can see in the map above. It follows the borough closely enough for a lead list, but a business a few dozen metres from the border can land on the wrong side of it.

## Step 2: Cover the area with circles

`/places` searches a circle, so lay circles over the area in a honeycomb pattern. With centres `radius × √3` apart along a row and `radius × 1.5` between rows, every other row shifted by half a step, the circles overlap just enough to leave no gaps. Keep only the circles that touch the boundary:

```typescript
const M_PER_DEG_LAT = 111_320;

function toMetres(lng: number, lat: number, lat0: number): [number, number] {
  return [lng * M_PER_DEG_LAT * Math.cos((lat0 * Math.PI) / 180), lat * M_PER_DEG_LAT];
}

function insidePolygon(lng: number, lat: number, ring: Ring): boolean {
  let inside = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [xi, yi] = ring[i];
    const [xj, yj] = ring[j];
    if (yi > lat !== yj > lat && lng < ((xj - xi) * (lat - yi)) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
}

function distanceToEdgeM(lng: number, lat: number, ring: Ring): number {
  const [px, py] = toMetres(lng, lat, lat);
  let best = Infinity;
  for (let i = 0; i < ring.length - 1; i++) {
    const [ax, ay] = toMetres(ring[i][0], ring[i][1], lat);
    const [bx, by] = toMetres(ring[i + 1][0], ring[i + 1][1], lat);
    const t = Math.max(0, Math.min(1, ((px - ax) * (bx - ax) + (py - ay) * (by - ay)) / ((bx - ax) ** 2 + (by - ay) ** 2)));
    best = Math.min(best, Math.hypot(px - (ax + t * (bx - ax)), py - (ay + t * (by - ay))));
  }
  return best;
}

function coveringCircles(ring: Ring, radius: number): { lat: number; lng: number }[] {
  const lats = ring.map(([, lat]) => lat);
  const lngs = ring.map(([lng]) => lng);
  const lat0 = (Math.min(...lats) + Math.max(...lats)) / 2;
  const dLat = (radius * 1.5) / M_PER_DEG_LAT; // row spacing
  const dLng = (radius * Math.sqrt(3)) / (M_PER_DEG_LAT * Math.cos((lat0 * Math.PI) / 180)); // column spacing
  const centres: { lat: number; lng: number }[] = [];
  let row = 0;
  for (let lat = Math.min(...lats) - dLat; lat <= Math.max(...lats) + dLat; lat += dLat, row++) {
    const offset = row % 2 ? dLng / 2 : 0; // hexagonal grid: every other row shifts half a step
    for (let lng = Math.min(...lngs) - dLng + offset; lng <= Math.max(...lngs) + dLng; lng += dLng) {
      if (insidePolygon(lng, lat, ring) || distanceToEdgeM(lng, lat, ring) < radius) {
        centres.push({ lat: +lat.toFixed(5), lng: +lng.toFixed(5) });
      }
    }
  }
  return centres;
}
```

For Islington at 2,000 m this gives six circles, the dashed rings on the map. On your own key you can use a radius of up to 25,000 m, so a borough fits in one or two circles. The same code then covers a county or a whole region in a few dozen searches.

## Step 3: Search each circle

Each circle is an ordinary radius search. Here is the one centred on Highbury:

```bash
curl -i -H "x-api-key: DEMO-API-KEY" -G 'https://api.overturemapsapi.com/places' \
  -d 'lat=51.54549' -d 'lng=-0.09238' -d 'radius=2000' \
  -d 'taxonomy=electrician' -d 'has_contact=phone' -d 'limit=25'
```

```
Pagination-Count: 64
```

`taxonomy=electrician` matches Overture's electrician category, and `has_contact=phone` keeps only the ones you can ring (it takes `phone`, `website`, `email` and `social`, and matches a place with any of them). The same circle has 70 electricians without the phone filter.

Page through each circle until you have its `Pagination-Count`:

```typescript
async function placesInCircle(lat: number, lng: number): Promise<Feature[]> {
  const out: Feature[] = [];
  for (let page = 0; ; page++) {
    const res = await get("/places", {
      lat: String(lat),
      lng: String(lng),
      radius: String(RADIUS),
      limit: "100",
      page: String(page),
      ...FILTERS,
    });
    const batch: Feature[] = await res.json();
    out.push(...batch);
    const total = Number(res.headers.get("Pagination-Count"));
    if (batch.length === 0 || out.length >= total) return out;
  }
}
```

The demo key returns pages of 25 whatever `limit` you send, so the six Islington circles (76, 56, 30, 64, 11 and 34 results) took 15 page requests, plus the two `/divisions` calls. On your own key, `limit` goes up to 25,000, so each circle is usually one request. Every page counts towards your monthly allowance: see [Usage limits](/docs/limits) and [Pagination](/docs/pagination).

## Step 4: Remove duplicates and trim to the boundary

Circles overlap, so the same business turns up more than once. Every place has a stable `id` (its GERS ID), so a `Map` keyed on it removes the repeats. Then keep the places inside the polygon:

```typescript
const ring = await boundary("Islington", "GB");
const circles = coveringCircles(ring, RADIUS);

const byId = new Map<string, Feature>();
let fetched = 0;
for (const { lat, lng } of circles) {
  const places = await placesInCircle(lat, lng);
  fetched += places.length;
  for (const place of places) byId.set(place.id, place);
}
const inArea = [...byId.values()].filter((p) =>
  insidePolygon(p.geometry.coordinates[0], p.geometry.coordinates[1], ring),
);
console.log(`${circles.length} circles, ${fetched} results, ${byId.size} unique, ${inArea.length} inside Islington`);
```

Run on 21 December 2026 with the demo key, it printed:

```
6 circles, 271 results, 242 unique, 68 inside Islington
```

The overlaps accounted for 29 repeats, and 174 of the unique results sat outside the borough, in its neighbours and the City. Those are the grey dots on the map. Without the boundary step they would have padded the list with businesses that are not in the territory.

## Step 5: Save the CSV

```typescript
const cell = (v: unknown) => `"${String(v ?? "").replaceAll('"', '""')}"`;
const header = ["id", "name", "category", "address", "postcode", "phone", "website", "confidence", "latitude", "longitude"];
const rows = inArea.map(({ id, geometry, properties: p }) =>
  [
    id,
    p.names.primary,
    p.taxonomy?.primary,
    p.addresses?.[0]?.freeform,
    p.addresses?.[0]?.postcode,
    p.phones?.[0],
    p.websites?.[0],
    p.confidence,
    geometry.coordinates[1],
    geometry.coordinates[0],
  ].map(cell).join(","),
);
writeFileSync("electricians-islington.csv", [header.join(","), ...rows].join("\n") + "\n");
```

Save all five blocks as one file and run it with `npx tsx service-area-list.ts` (or `node --experimental-strip-types service-area-list.ts` on Node 22). The first rows of the file:

```
id,name,category,address,postcode,phone,website,confidence,latitude,longitude
"398513c2-50a5-402e-bf46-3bdff3ec5ea4","London Electricians Direct","electrician","46 Farringdon Road","EC1M 3JB","+442031740553","http://www.londonelectriciansdirect.co.uk/","0.9691559686921537","51.5208142","-0.10609511"
"cb081d8b-8f18-4989-ba4e-0149340a3cd0","Ev Charger Installation Services Clerkenwell","electrician","5, NORTHAMPTON ROAD","EC1R 0BA","+442081060928","","0.5","51.5244768","-0.1089113"
```

All 68 rows have a phone number, 53 also have a website, and 23 have a confidence of 0.7 or more.

## Going further

- **Another trade or territory.** Change `FILTERS` and the name passed to `boundary()`. Find category names with [`/places/categories`](../api-endpoints/places-categories), and see [Filter Overture places by category](./filter-overture-places-by-category) for how `taxonomy` matches a whole branch of the tree.
- **Tighter lists.** Add `min_confidence` to `FILTERS` to drop weaker records. [Choose a min_confidence](./choose-a-min-confidence-for-overture-places) shows what each threshold removes.
- **A whole country.** On a paid plan, `country` with a category filter lists a whole country without circles. See [Build a business list by category and area](./build-a-business-list-by-category).
- **Several territories at once.** Loop over a list of division names and write one CSV per rep. [Geofence places with Overture boundaries](./geofence-places-with-overture-boundaries) covers looking up which area a single place falls in.
- **Into a spreadsheet or map.** [Send Overture places to Google Sheets with n8n](./send-overture-places-to-google-sheets-with-n8n), or [export to GeoJSON](./export-overture-places-to-geojson-and-csv) for QGIS or a web map.

Overture places are open data, so the list is yours to keep and use under [Overture's licences](/terms#data-licences). Laws on marketing calls and email in your country are a separate matter and are yours to check.
