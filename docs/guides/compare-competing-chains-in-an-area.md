---
sidebar_position: 15
image: /img/cards/compare-competing-chains-in-an-area.jpg
sidebar_custom_props:
  job: study
  image: /img/cards/compare-competing-chains-in-an-area.jpg
  image_alt: "Plain coffee cups in red, navy, teal and cream facing each other across a chessboard"
title: Compare competing chains in an area
description: Use the Overture Maps API to see which chains compete in a category around any point, count each brand's locations, work out share of outlets and how close each one sits to a rival. Worked example with coffee chains around St Paul's in London.
keywords:
  - competitor analysis api
  - brand market share map
  - retail competitor locations
  - chain store locations by area
  - overture maps brands
---

# Compare competing chains in an area

Which chains own a category around a given spot, and how closely do they crowd each other? It's the first question in site selection, franchise planning and retail sales territories, and it usually means buying a store-locator dataset or scraping several brand websites. With the Overture Maps API it's two endpoints: one to find the brands, one to pull their locations.

This guide compares the coffee chains within 2 km of **St Paul's Cathedral in London**. London is one of the demo key's cities, so every request below runs as written with `DEMO-API-KEY`. Swap in your own point, category and [your own key](https://www.overturemapsapi.com) for anywhere else.

![Coffee chain locations within 2 km of St Paul's, coloured by brand: Costa Coffee 31, Caffè Nero 29, Starbucks 27, Black Sheep Coffee 16, Pret A Manger 11](/img/guides/compare-competing-chains-in-an-area.png)

<sub>The finished comparison, built from live `/places/brands` and `/places` responses. Map: OpenFreeMap, © OpenMapTiles, data © OpenStreetMap contributors.</sub>

## What you'll build

A short script that, for any point, radius and category:

- lists every chain present and how many places each has
- pulls each chain's locations as GeoJSON, ready for a map
- works out each chain's share of outlets
- measures how far each outlet is from the nearest rival

## Step 1: Find the chains in the area

[`/places/brands`](../api-endpoints/places-brands) returns every brand in a search area with a count of its places. Add `categories` so you only see the brands competing in your category. Overture files some coffee places as `coffee_shop` and some as `cafe`, so ask for both:

```bash
curl -H "x-api-key: DEMO-API-KEY" -X GET -G 'https://api.overturemapsapi.com/places/brands' \
-d 'lat=51.5138' -d 'lng=-0.0984' -d 'radius=2000' -d 'categories=coffee_shop,cafe'
```

The response is sorted by count, biggest first. Around St Paul's it lists 63 brands, starting like this:

```json
[
  { "names": { "primary": "Costa Coffee" }, "wikidata": null, "counts": { "places": 31 } },
  { "names": { "primary": "Starbucks" }, "wikidata": null, "counts": { "places": 28 } },
  { "names": { "primary": "Caffè Nero" }, "wikidata": null, "counts": { "places": 21 } },
  { "names": { "primary": "Black Sheep Coffee" }, "wikidata": null, "counts": { "places": 16 } },
  { "names": { "primary": "Pret A Manger" }, "wikidata": null, "counts": { "places": 12 } },
  { "names": { "primary": "WatchHouse" }, "wikidata": null, "counts": { "places": 8 } },
  {
    "names": { "primary": "Caffè Nero" },
    "wikidata": "Q675808",
    "counts": { "places": 8 },
    "ext_logo_url": "http://commons.wikimedia.org/wiki/Special:FilePath/Caff%C3%A8%20Nero%20Logo.svg",
    "ext_website": "https://caffenero.com",
    "ext_industry": "coffeehouse"
  }
]
```

Two things to notice:

- **A chain can appear twice.** Caffè Nero is listed once without a Wikidata ID (21 places) and once with one (8 places), because Overture links only some of its places to the Wikidata brand. Treat this list as a shortlist of names, not the final count.
- **This list returns everything in one response.** For this lat/lng search it came back as one JSON array of all 63 brands, even when we passed `limit` or `format=csv`. It's a short list, so that's no hardship.

The tail of the list is where independents and one-off brand tags live (a single "BP" or "National Theatre" with a café inside). Pick the chains you want to compare from the top.

## Step 2: Pull each chain's locations

Pass each brand to [`/places`](../api-endpoints/places) with `brand_name`, the same area and the same `categories`. `brand_name` matches every place carrying that brand, whether or not it has a Wikidata ID, so Caffè Nero comes back as one set of 29: its 21 plus 8.

```bash
curl -i -H "x-api-key: DEMO-API-KEY" -X GET -G 'https://api.overturemapsapi.com/places' \
-d 'lat=51.5138' -d 'lng=-0.0984' -d 'radius=2000' \
--data-urlencode 'brand_name=Caffè Nero' -d 'categories=coffee_shop,cafe' -d 'format=geojson'
```

```
pagination-count: 29
pagination-limit: 25
```

The demo key returns 25 results a page, so read `Pagination-Count` and ask for `page=1` to get the rest. Each feature is a normal GeoJSON point:

```json
{
  "type": "Feature",
  "geometry": { "type": "Point", "coordinates": [-0.09732591, 51.5148071] },
  "properties": {
    "names": { "primary": "Black Sheep Coffee" },
    "basic_category": "coffee_shop",
    "brand": { "names": { "primary": "Black Sheep Coffee" }, "wikidata": null },
    "confidence": 0.9999465543746948,
    "addresses": [{ "freeform": "Paul's, 2 Cheapside", "locality": "London", "postcode": "EC2V 6AA", "country": "GB" }]
  }
}
```

:::tip Keep the category filter on
`brand_name` matches the brand tag, not the place's name, and Overture sometimes tags odd places with a chain's brand. Without `categories`, `brand_name=Starbucks` around St Paul's returns 28 places, one of them a hospital. With `categories=coffee_shop,cafe` it returns the 27 Starbucks coffee shops. The filter also decides what you're comparing: `brand_name=Pret A Manger` alone returns 81 places, most of them filed as `sandwich_shop`, while only 11 are filed as `coffee_shop` or `cafe`.
:::

The counts from Step 2 are the ones to report. They can differ from Step 1 by a place or two (Starbucks is 28 in `/places/brands` and 27 here, Pret 12 and 11).

## Step 3: Script the comparison

This TypeScript runs on Node 20+ with `npx tsx compare.ts`. It pages through each chain, then works out share of outlets and the median distance from each outlet to the nearest outlet of any other chain in the list.

```typescript
const API = "https://api.overturemapsapi.com";
const KEY = process.env.OVERTURE_API_KEY ?? "DEMO-API-KEY";

type Point = { lat: number; lng: number };
type Outlet = Point & { brand: string; name: string; address?: string };

const AREA = { lat: 51.5138, lng: -0.0984, radius: 2000 };
const CATEGORIES = "coffee_shop,cafe";
const BRANDS = ["Costa Coffee", "Caffè Nero", "Starbucks", "Black Sheep Coffee", "Pret A Manger"];

async function get(path: string, params: Record<string, string | number>): Promise<Response> {
  const qs = new URLSearchParams(Object.entries(params).map(([k, v]) => [k, String(v)]));
  for (;;) {
    const res = await fetch(`${API}${path}?${qs}`, { headers: { "x-api-key": KEY } });
    if (res.status === 429) {
      await new Promise((r) => setTimeout(r, (Number(res.headers.get("Retry-After")) || 5) * 1000));
      continue;
    }
    if (!res.ok) throw new Error(`${path} failed: ${res.status} ${await res.text()}`);
    return res;
  }
}

async function outlets(brand: string): Promise<Outlet[]> {
  const all: Outlet[] = [];
  for (let page = 0; ; page++) {
    const res = await get("/places", {
      ...AREA,
      brand_name: brand,
      categories: CATEGORIES,
      format: "geojson",
      limit: 25,
      page,
    });
    const total = Number(res.headers.get("Pagination-Count"));
    const { features } = (await res.json()) as { features: any[] };
    for (const f of features) {
      const [lng, lat] = f.geometry.coordinates;
      all.push({ brand, name: f.properties.names.primary, lat, lng, address: f.properties.addresses?.[0]?.freeform });
    }
    if (features.length === 0 || all.length >= total) return all;
  }
}

function distanceM(a: Point, b: Point): number {
  const R = 6_371_000;
  const rad = (d: number) => (d * Math.PI) / 180;
  const h =
    Math.sin(rad(b.lat - a.lat) / 2) ** 2 +
    Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(rad(b.lng - a.lng) / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

const median = (xs: number[]) => {
  const s = [...xs].sort((a, b) => a - b);
  const m = Math.floor(s.length / 2);
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
};

const byBrand = new Map<string, Outlet[]>();
for (const brand of BRANDS) byBrand.set(brand, await outlets(brand));
const total = [...byBrand.values()].reduce((n, o) => n + o.length, 0);

for (const [brand, mine] of byBrand) {
  const rivals = [...byBrand].filter(([b]) => b !== brand).flatMap(([, o]) => o);
  const nearest = mine.map((o) => Math.min(...rivals.map((r) => distanceM(o, r))));
  console.log(
    brand.padEnd(20),
    String(mine.length).padStart(3),
    `${((100 * mine.length) / total).toFixed(1)}%`.padStart(7),
    `nearest rival ${Math.round(median(nearest))} m`,
  );
}
```

The `429` branch matters on the demo key, which allows 60 requests a minute. Five chains at 25 a page is 7 requests here, so it never fires, but a longer brand list will hit it.

## Step 4: Read the result

Around St Paul's the script prints:

```
Costa Coffee          31   27.2% nearest rival 110 m
Caffè Nero            29   25.4% nearest rival 139 m
Starbucks             27   23.7% nearest rival 101 m
Black Sheep Coffee    16   14.0% nearest rival 93 m
Pret A Manger         11    9.6% nearest rival 88 m
```

The three big chains are close to level on outlet count, with Costa just ahead. Every chain's typical outlet has a rival within about 140 m, and Black Sheep Coffee and Pret, the two smaller estates here, sit closest to the competition. Share here means share of outlets among the chains you picked, not share of sales or of all coffee places, so say that wherever you publish the numbers.

To compare two chains head to head, change the rivals list to a single brand. Run that way, the median Starbucks around St Paul's is 220 m from the nearest Costa, and 10 of the 27 have one within 200 m.

## Step 5: Put it on a map

Every outlet already has coordinates, so the map is one GeoJSON layer coloured by brand. With [MapLibre GL](https://maplibre.org) and the free OpenFreeMap style:

```typescript
import maplibregl from "maplibre-gl";

const map = new maplibregl.Map({
  container: "map",
  style: "https://tiles.openfreemap.org/styles/positron",
  center: [-0.0984, 51.5138],
  zoom: 13,
});

const COLOURS: Record<string, string> = {
  "Costa Coffee": "#c0392b",
  "Caffè Nero": "#1f3a5f",
  Starbucks: "#1e8449",
  "Black Sheep Coffee": "#7d3c98",
  "Pret A Manger": "#d68910",
};

map.on("load", () => {
  map.addSource("outlets", {
    type: "geojson",
    data: {
      type: "FeatureCollection",
      features: [...byBrand.values()].flat().map((o) => ({
        type: "Feature",
        geometry: { type: "Point", coordinates: [o.lng, o.lat] },
        properties: { brand: o.brand, name: o.name },
      })),
    },
  });
  map.addLayer({
    id: "outlets",
    type: "circle",
    source: "outlets",
    paint: {
      "circle-radius": 6,
      "circle-color": ["match", ["get", "brand"], ...Object.entries(COLOURS).flat(), "#888"],
      "circle-stroke-color": "#fff",
      "circle-stroke-width": 1.5,
    },
  });
});
```

That's the map at the top of this guide.

## Step 6: Scale it to a city or a country

On your own key the radius goes up to 25,000 m, and paid plans can drop `lat`/`lng` and ask for a whole country. `/places/brands` takes `country` too, so the same two steps work nationally:

```bash
curl -H "x-api-key: YOUR-API-KEY" -X GET -G 'https://api.overturemapsapi.com/places/brands' \
-d 'country=GB' -d 'categories=coffee_shop,cafe'

curl -i -H "x-api-key: YOUR-API-KEY" -X GET -G 'https://api.overturemapsapi.com/places' \
--data-urlencode 'brand_name=Caffè Nero' -d 'country=GB' -d 'categories=coffee_shop,cafe' -d 'limit=100'
```

Check `Pagination-Count` before you page through a country, and see [Map every location of a retail chain](./map-every-location-of-a-retail-chain) for the full paging loop. If you only want the lists themselves, the [account app](https://app.overturemapsapi.com/exports) sells a single list without a plan, and [/pricing](/pricing) covers the plans.

## Going further

- **Chains against everyone else.** Run `/places` with only `categories` (no `brand_name`) to get every coffee place in the area, then count the ones with no `brand` as independents.
- **Logos and parent companies.** Add `enrichment_fields=brand` to `/places` for `ext_brand`, with the Wikidata logo, website and parent organisation where Overture links one. See [Build a local business directory](./build-a-local-business-directory).
- **Compare by borough or council.** Fetch a boundary from [`/divisions`](../api-endpoints/divisions) and keep only the outlets inside it, as in [Geofence places with Overture boundaries](./geofence-places-with-overture-boundaries).
- **What else is nearby.** [`/places/categories`](../api-endpoints/places-categories) takes the same `lat`/`lng`/`radius` and shows every category in the area with counts. See [Profile a neighbourhood](./profile-a-neighbourhood).
- **More results per page.** See [Pagination](/docs/pagination) and [Usage limits](/docs/limits).

That's the whole comparison: `/places/brands` to find the chains, `/places` with `brand_name` and `categories` to pull them, and a few lines of arithmetic for share and distance to the nearest rival.
