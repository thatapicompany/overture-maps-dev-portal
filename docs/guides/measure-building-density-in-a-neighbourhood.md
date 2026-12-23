---
sidebar_position: 4
image: /img/guides/measure-building-density-in-a-neighbourhood.jpg
sidebar_custom_props:
  job: property
  image: /img/guides/measure-building-density-in-a-neighbourhood.jpg
  image_alt: "Four round model city districts, from a cluster of towers to a low-rise beach suburb"
title: Measure how built-up a neighbourhood is
description: Pull every Overture building footprint around a point and work out building count, built-up coverage, typical footprint size, heights and floors. Worked example comparing Midtown Manhattan, the City of London, Le Marais and Bondi Beach.
keywords:
  - overture building footprints
  - overture maps buildings
  - building density api
  - building coverage ratio
  - building footprints by area
---

# Measure how built-up a neighbourhood is

How much of an area is covered by buildings, how big are they, and how tall? Planners, insurers, property analysts and site selection teams all ask this about a neighbourhood before they look at any single building. With Overture's building footprints it's one request per area and a few lines of arithmetic.

This guide profiles four neighbourhoods inside the demo key's cities, so every request runs as written with `DEMO-API-KEY`. [Get your own key](https://app.overturemapsapi.com) to run it anywhere.

![Four stylised city districts: a grid of towers, a historic street pattern round a domed building, courtyard blocks and a low-rise beach suburb](/img/guides/measure-building-density-in-a-neighbourhood.jpg)

## What you'll get

For any point and radius, a short script that reports:

- how many buildings there are
- **built-up coverage**: the share of the circle covered by building footprints
- the median footprint size
- how many buildings have a height or a floor count, and what those values are
- the largest building by footprint

Here are the four neighbourhoods side by side, each a 400 m circle:

![Building footprints within 400 m of Midtown Manhattan (314 buildings, 51.6% built up), the City of London (290, 46.3%), Le Marais in Paris (811, 49.0%) and Bondi Beach in Sydney (409, 23.7%)](/img/guides/measure-building-density-four-neighbourhoods.png)

<sub>Drawn straight from the four <code>/buildings</code> responses used in this guide, with no basemap.</sub>

## Step 1: Count the buildings first

Ask for one result and read `Pagination-Count`, so you know how big the full response will be before you fetch it:

```bash
curl -i -H "x-api-key: DEMO-API-KEY" -G 'https://api.overturemapsapi.com/buildings' \
-d 'lat=51.5138' -d 'lng=-0.0984' -d 'radius=400' -d 'limit=1'
```

```
Pagination-Count: 290
```

290 buildings sit wholly inside 400 m of St Paul's Cathedral. Le Marais has 811 in the same size circle, so set `limit` above the count, or page through with `page`. See [Pagination](/docs/pagination).

## Step 2: Fetch only the properties you need

Footprint area, height and floors are all you need for a profile. `includes` keeps the response small:

```bash
curl -H "x-api-key: DEMO-API-KEY" -G 'https://api.overturemapsapi.com/buildings' \
-d 'lat=51.5138' -d 'lng=-0.0984' -d 'radius=400' -d 'limit=1000' \
-d 'includes=names,height,num_floors,ext_footprint_area_m2'
```

Each building comes back with its polygon and those properties, and properties with no value are left out:

```json
{
  "id": "551debe5-6bb3-4c63-809d-c861141916dd",
  "geometry": { "type": "Polygon", "coordinates": [[[-0.0990366, 51.5134959], "…"]] },
  "properties": {
    "names": { "primary": "St Paul's Cathedral" },
    "height": 35,
    "ext_footprint_area_m2": 7889.2
  }
}
```

`ext_footprint_area_m2` is the ground the outline covers, worked out by this API from the polygon. You don't need a GIS library to measure anything. [Footprint area](../api-endpoints/buildings#footprint-area) explains how it's calculated.

## Step 3: Script the profile

This TypeScript runs on Node 20+ with `npx tsx profile.ts`. It fetches each area, checks it got every building, and prints the profile.

```typescript
// Profile the buildings around a point: count, built-up coverage, footprint size, heights and floors.
// Runs on Node 20+ with `npx tsx profile.ts`.
const API = "https://api.overturemapsapi.com";
const KEY = process.env.OVERTURE_API_KEY ?? "DEMO-API-KEY";

type Area = { name: string; lat: number; lng: number; radius: number };
type Props = {
  names?: { primary?: string } | null;
  height?: number | null;
  num_floors?: number | null;
  ext_footprint_area_m2?: number | null;
};

const AREAS: Area[] = [
  { name: "Midtown Manhattan", lat: 40.758, lng: -73.9855, radius: 400 },
  { name: "City of London", lat: 51.5138, lng: -0.0984, radius: 400 },
  { name: "Le Marais, Paris", lat: 48.8575, lng: 2.358, radius: 400 },
  { name: "Bondi Beach", lat: -33.8908, lng: 151.2743, radius: 400 },
];

async function fetchBuildings(a: Area): Promise<Props[]> {
  const params = new URLSearchParams({
    lat: String(a.lat),
    lng: String(a.lng),
    radius: String(a.radius),
    limit: "5000",
    includes: "names,height,num_floors,ext_footprint_area_m2",
  });
  const res = await fetch(`${API}/buildings?${params}`, { headers: { "x-api-key": KEY } });
  if (!res.ok) throw new Error(`${a.name}: HTTP ${res.status}`);
  const total = Number(res.headers.get("pagination-count"));
  const rows: { properties: Props }[] = await res.json();
  if (rows.length < total) throw new Error(`${a.name}: got ${rows.length} of ${total}, page through the rest`);
  return rows.map((r) => r.properties);
}

const round1 = (x: number | null) => (x == null ? null : Math.round(x * 10) / 10);

const median = (xs: number[]): number | null => {
  if (xs.length === 0) return null;
  const s = [...xs].sort((a, b) => a - b);
  const m = Math.floor(s.length / 2);
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
};

async function main() {
  for (const a of AREAS) {
    const b = await fetchBuildings(a);
    const circle = Math.PI * a.radius ** 2;
    const footprint = (p: Props) => p.ext_footprint_area_m2 ?? 0;
    const built = b.reduce((sum, p) => sum + footprint(p), 0);
    const heights = b.flatMap((p) => (p.height != null ? [p.height] : []));
    const withFloors = b.filter((p) => p.num_floors != null);
    const floorArea = withFloors.reduce((sum, p) => sum + footprint(p) * (p.num_floors ?? 0), 0);
    const largest = b.reduce((x, y) => (footprint(y) > footprint(x) ? y : x));

    console.log({
      area: a.name,
      buildings: b.length,
      builtUpM2: Math.round(built),
      coveragePct: +((100 * built) / circle).toFixed(1),
      medianFootprintM2: Math.round(median(b.map(footprint)) ?? 0),
      withHeight: heights.length,
      medianHeightM: round1(median(heights)),
      tallestKnownM: heights.length ? round1(Math.max(...heights)) : null,
      withFloors: withFloors.length,
      medianFloors: median(withFloors.map((p) => p.num_floors as number)),
      floorAreaWhereKnownM2: Math.round(floorArea),
      largest: `${largest.names?.primary ?? "(unnamed)"}, ${footprint(largest)} m²`,
    });
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
```

## The results

| Neighbourhood (400 m) | Buildings | Built-up coverage | Median footprint | With a height | Median height | With floors | Median floors | Largest footprint |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Midtown Manhattan | 314 | 51.6% | 419 m² | 301 | 21 m | 50 | 6 | Bank of America Tower, 8,000.9 m² |
| City of London | 290 | 46.3% | 196 m² | 58 | 17.9 m | 181 | 4 | One New Change, 11,000.4 m² |
| Le Marais, Paris | 811 | 49.0% | 198 m² | 20 | 8.9 m | 484 | 6 | Le BHV Marais, 5,904.9 m² |
| Bondi Beach | 409 | 23.7% | 232 m² | 26 | 9 m | 150 | 3 | (unnamed), 3,967.9 m² |

A few things stand out:

- **Coverage is close in the three city centres** (46% to 52%), but the buildings are very different. Midtown's median footprint is about twice the size of London's or Paris's, and Le Marais packs in more than two and a half times as many buildings as Midtown in the same area.
- **Bondi looks half as built up, but the circle includes the beach and the sea.** Coverage is measured against the whole circle, so water, parks and squares count as unbuilt. Choose the centre and radius to match the area you care about.
- **Which buildings have heights depends on the city.** In Midtown 301 of 314 buildings have a `height`. In Le Marais only 20 of 811 do, but 484 have `num_floors`. Report how many buildings each figure is based on, as the table does.

## Reading the numbers carefully

**Buildings on the edge are left out.** `/buildings` returns only buildings wholly inside the circle. Around St Paul's, another 43 buildings cross the 400 m line and aren't counted, so coverage is a slight undercount. For a fixed boundary such as a site or a postcode, search a larger circle and clip the footprints to your boundary yourself.

**Footprint is not floor area.** Footprint area times `num_floors` gives a rough gross floor area, but only for the buildings that have a floor count, and floors aren't always the same size. In the City of London the 181 buildings with floors add up to about 1,014,000 m² of floor area by that estimate. That says nothing about the other 109.

**The tallest height isn't always the tallest building.** Only buildings with a `height` are counted, so in the City of London the tallest known height within 400 m of St Paul's is 39 m. Use `height` for analysis where most buildings have it, as in Midtown, and use it with caution elsewhere.

## Next steps

- Draw the same footprints in 3D with `format=geojson`: see [Draw buildings in 3D](../api-endpoints/buildings#draw-buildings-in-3d).
- Look up a single building at a coordinate: [Get the building footprint and address at a coordinate](./get-the-building-footprint-at-a-coordinate).
- Match businesses to the building they sit in with [`/places/buildings`](../api-endpoints/places-buildings).
- Every parameter for `/buildings` is on the [endpoint page](../api-endpoints/buildings).
