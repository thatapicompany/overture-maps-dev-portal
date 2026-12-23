---
title: "Zombies Aren't Real: a zombie game built on Overture Maps, and how to make your own"
description: "Zombies Aren't Real turns any town or postal code into a zombie-outbreak map. We read the program its developer publishes to see exactly which Overture Maps data it uses, then rebuilt the idea with four calls to the Overture Maps API, with working TypeScript for streets you can spread an infection along."
authors: [adenforshaw]
tags: [games, buildings, endpoints]
image: /img/blog/zombies-arent-real/hero-bondi-outbreak.jpg
image_alt: "Bondi Beach as a dark game map, with a bright green outbreak spreading along the streets"
---

[Zombies Aren't Real](https://store.steampowered.com/app/5185890/Zombies_Arent_Real/) puts you in charge of the military response to a zombie outbreak in a real city. You get a top-down view of the streets, a budget and some time to plan, then the infection starts to spread and your score is the share of civilians still alive at the end. The indie studio Jogamedev released it in Early Access on Steam on 13 November 2026, and the part we keep coming back to is Free Play: type a town or a postal code, and the game builds a playable map of it.

Those maps come almost entirely from Overture Maps. Jogamedev publishes the program that makes them, so we read it to see which Overture data a game like this needs, then rebuilt the idea on the Overture Maps API. The image above is Bondi Beach in Sydney, made from four API calls, with an outbreak just back from the beach.

<!-- truncate -->

![Bondi Beach drawn as a dark game map: tan buildings, grey streets, green parks and the sand of the beach, with a bright green outbreak marker near the beach and green lines spreading out along the streets from it](/img/blog/zombies-arent-real/hero-bondi-outbreak.jpg)

## The game

The campaign runs through 13 cities, from Boston and Miami up to an 11-stage New York. You hold the line with snipers, turrets, mortar squads and garrisons, build safe zones and gates to keep civilians in and zombies out, and call in air strikes when a perimeter breaks, at the risk of hitting the people you're there to save. There's two-player online co-op, and the 23 November update added Apple Silicon Macs.

![Lower Manhattan from above in Zombies Aren't Real, with the East River and Brooklyn behind it, purple infection spreading through the blocks and military units on the streets](/img/blog/zombies-arent-real/zar-lower-manhattan.jpg)
*Lower Manhattan under attack. Screenshot: Jogamedev, from the Steam store page.*

Free Play is where Overture comes in. Any map you generate can be edited in the built-in level editor and shared on the Steam Workshop, which had passed 6,000 player maps by late November.

## Where every map comes from

The custom-map data is a derivative of OpenStreetMap and Overture, so it's under the Open Database License, which asks whoever shares a derived database to offer the "method of making" it too. Jogamedev does that properly: its [map data page](https://www.jogamedev.com/zar-map-data.html) has a zip with the licence file and `geobake.py`, the script that builds every custom map's data. It reads these Overture types straight from Overture's public release (2026-09-23.1 in the published version):

| Overture type | What the game keeps | What it becomes |
| --- | --- | --- |
| `buildings/building` | Footprint, height, floor count, roof shape and subtype. Underground buildings are dropped. | The blocks of the city, with a height and a kind (residential, commercial, medical and so on). A building with only a floor count gets 3 m a floor. |
| `transportation/segment` | Class, names, bridge and tunnel flags | Streets, with a width per class, and bridges |
| `base/water` | Oceans, rivers, lakes, canals, docks | Water, with river, canal and stream widths |
| `base/land_use`, `base/land` | Parks, cemeteries, grass, pitches, gardens, forest | Green areas. In play, parks burn when fire reaches them. |
| `places/place` | Location and taxonomy path, for places at least 50% likely to exist and not permanently closed | What each building is used for: a pharmacy, a police station, a hospital. Each place goes to the building it stands in. |

Postal codes are the one input that isn't Overture. The script takes postal codes from GeoNames, US zip areas from the Census Bureau and country outlines from Natural Earth. For each postal code it finds the busiest spot, the patch with the most buildings around it, so typing `10001` centres the map on the dense part of the zip and not its geometric middle. Everything is cut into zoom-13 web-map tiles, about 2 to 4 km across, in the game's own compact format. The published version bakes the US and Europe with a 9 km margin, and the game downloads only the tiles for the place a player asks for.

The two showpiece campaign maps, New York and Venice, were built from OpenStreetMap directly. Where OpenStreetMap had no height, roof shape or use for a building, the game filled it in from Overture.

### Why the credit line is so long

The store page credits OpenStreetMap, Overture, TomTom, Microsoft, Esri Community Maps, Google Open Buildings, Spain's BTN 2024 from IGN and GeoNames. That reads like eight datasets stitched together by hand. Apart from GeoNames, they all arrive through Overture: its buildings theme combines OpenStreetMap with Microsoft's machine-learned footprints, Google Open Buildings, Esri Community Maps and BTN in Spain, its roads include TomTom data, and some building heights come from the USGS 3D Elevation Program. One schema, a monthly release and the merging already done is what makes "any town" possible for a small studio. Overture's [attribution page](https://docs.overturemaps.org/attribution/) lists the credit each source needs.

The licences differ by theme. Buildings, transportation and base are under the ODbL, which is share-alike for a derived database. Places are under CDLA Permissive 2.0, with Foursquare's records under Apache 2.0 and AllThePlaces' under CC0. Jogamedev covers the share-alike side by publishing its derived data and the script, and lists every source on the game's credits screen. If you build a game on the same data, plan both before launch.

![Amsterdam's canal ring in Zombies Aren't Real, with blue canals, tan buildings, purple infection in the streets and a mortar unit's stats panel open in the corner](/img/blog/zombies-arent-real/zar-amsterdam-mortar.jpg)
*Amsterdam's canals come from Overture's water data, and the buildings from its buildings theme. Screenshot: Jogamedev, from the Steam store page.*

## Build the same thing with the Overture Maps API

`geobake.py` is a serious pipeline. It reads Overture's GeoParquet files one by one with DuckDB and bakes every tile for two continents ahead of time, which makes sense for a shipped game with thousands of players. For a prototype, a game jam or a web game, you can ask for one area when the player picks it. The API serves every theme the game reads, for the whole world, from the latest Overture release:

| Game layer | Endpoint |
| --- | --- |
| Buildings, heights and roof shapes | [`/buildings`](/docs/api-endpoints/buildings) |
| Streets, and the graph to spread an outbreak along | [`/transportation`](/docs/api-endpoints/transportation) |
| Parks and land use | [`/base`](/docs/api-endpoints/base) |
| What each building is used for | [`/places/buildings`](/docs/api-endpoints/places-buildings) |
| The "type a town" box | [`/divisions`](/docs/api-endpoints/divisions) |
| Postcodes at a point | [`/addresses`](/docs/api-endpoints/addresses) |

![Four panels of the same area around Penn Station in New York, one per endpoint: building footprints in tan, the street network in grey, parks and land use in green and grey, and buildings coloured by what they're used for](/img/blog/zombies-arent-real/overture-layers-penn-station.jpg)

`/base` returns land use and land cover but not water yet, so the Hudson in these images and the Pacific in the one at the top are just the places with no streets.

### 1. Turn a typed place into a map centre

The game's search box takes a city, region, country or postal code. `/divisions` gives you the city, neighbourhood and region part, with a bounding box to centre on:

```bash
curl -H "x-api-key: DEMO-API-KEY" -G 'https://api.overturemapsapi.com/divisions' \
--data-urlencode 'name=Bondi Beach' -d 'country=AU'
```

The response, trimmed:

```json
[{
  "bbox": { "xmin": 151.2625, "ymin": -33.8969, "xmax": 151.2830, "ymax": -33.8851 },
  "properties": { "subtype": "macrohood", "primary_name": "Bondi Beach", "country": "AU", "region": "AU-NSW" }
}]
```

There's no postcode-to-area lookup in the API. Overture's addresses do carry postcodes, and `/addresses` returns them around a point, so you can label a map with its postcode. To go the other way, from a typed postcode to a place, join GeoNames as the game does.

### 2. Fetch the four layers

Each layer is one request per page around a point. Here's Penn Station:

```bash
curl -H "x-api-key: DEMO-API-KEY" -G 'https://api.overturemapsapi.com/buildings' \
-d 'lat=40.7506' -d 'lng=-73.9935' -d 'radius=800'

curl -H "x-api-key: DEMO-API-KEY" -G 'https://api.overturemapsapi.com/places/buildings' \
-d 'lat=40.7506' -d 'lng=-73.9935' -d 'radius=800' -d 'min_confidence=0.5' \
-d 'categories=hospital,pharmacy,police_station,fire_station,grocery_store,hardware_store,school'
```

`/places/buildings` returns each place with the footprint of the building nearest to it, which is the matching the game does itself. The categories pick out the buildings that matter in an outbreak: somewhere to treat the wounded, somewhere to arm up, somewhere to scavenge food.

In TypeScript, with paging, all four at once:

```ts
const API = "https://api.overturemapsapi.com";
const KEY = process.env.OVERTURE_API_KEY ?? "DEMO-API-KEY";

type Feature = { id: string; geometry: { type: string; coordinates: any }; properties: Record<string, any> };

async function fetchAll(endpoint: string, params: Record<string, string | number>): Promise<Feature[]> {
  const out: Feature[] = [];
  for (let page = 0; ; page++) {
    const qs = new URLSearchParams({ ...params, page: String(page), limit: "25000" } as Record<string, string>);
    const res = await fetch(`${API}/${endpoint}?${qs}`, { headers: { "x-api-key": KEY } });
    if (!res.ok) throw new Error(`${endpoint}: ${res.status} ${await res.text()}`);
    const batch = (await res.json()) as Feature[];
    out.push(...batch);
    const total = Number(res.headers.get("Pagination-Count") ?? out.length);
    if (batch.length === 0 || out.length >= total) return out;
  }
}

async function buildScenario(lat: number, lng: number, radius = 800) {
  const area = { lat, lng, radius };
  const [buildings, streets, ground, landmarks] = await Promise.all([
    fetchAll("buildings", area),
    fetchAll("transportation", area),
    fetchAll("base", area),
    fetchAll("places/buildings", {
      ...area,
      categories: "hospital,pharmacy,police_station,fire_station,grocery_store,hardware_store,school",
      min_confidence: 0.5,
    }),
  ]);
  return { buildings, streets, ground, landmarks };
}
```

Each building carries `height`, `num_floors` and `roof_shape` where Overture has them, which is enough to extrude a 3D city or give a sniper on a tall roof a longer line of sight.

### 3. Spread the infection along real streets

In the game the horde spreads through the streets, and yours should too. Every segment from `/transportation` lists its `connectors`: the junctions it touches, with how far along the segment each one sits. Link the connectors and you have a street graph, and a shortest-path search from the outbreak gives the walking distance to every junction in the area:

```ts
function spread(streets: Feature[], start: string): Map<string, number> {
  const edges = new Map<string, { to: string; metres: number }[]>();
  const link = (a: string, b: string, metres: number) => {
    if (!edges.has(a)) edges.set(a, []);
    edges.get(a)!.push({ to: b, metres });
  };
  for (const s of streets) {
    if (s.properties.subtype !== "road" || s.geometry.type !== "LineString") continue;
    const length = lineLength(s.geometry.coordinates);
    const cons = [...(s.properties.connectors ?? [])].sort((x, y) => x.at - y.at);
    for (let i = 1; i < cons.length; i++) {
      const metres = (cons[i].at - cons[i - 1].at) * length;
      link(cons[i - 1].connector_id, cons[i].connector_id, metres);
      link(cons[i].connector_id, cons[i - 1].connector_id, metres);
    }
  }
  const dist = new Map([[start, 0]]);
  const queue: [number, string][] = [[0, start]];
  while (queue.length) {
    queue.sort((a, b) => a[0] - b[0]);
    const [d, node] = queue.shift()!;
    if (d > (dist.get(node) ?? Infinity)) continue;
    for (const e of edges.get(node) ?? []) {
      const next = d + e.metres;
      if (next < (dist.get(e.to) ?? Infinity)) {
        dist.set(e.to, next);
        queue.push([next, e.to]);
      }
    }
  }
  return dist;
}

function lineLength(coords: [number, number][]): number {
  let m = 0;
  for (let i = 1; i < coords.length; i++) {
    const [lng1, lat1] = coords[i - 1];
    const [lng2, lat2] = coords[i];
    const x = (lng2 - lng1) * Math.cos(((lat1 + lat2) / 2) * (Math.PI / 180)) * 111_320;
    const y = (lat2 - lat1) * 110_540;
    m += Math.hypot(x, y);
  }
  return m;
}

const { buildings, streets, ground, landmarks } = await buildScenario(40.7506, -73.9935);
// streets come back nearest first, so this is the junction closest to Penn Station
const start = streets.find((s) => s.properties.subtype === "road")!.properties.connectors[0].connector_id;
const reached = [...spread(streets, start).values()].filter((m) => m < 650).length;
console.log({ buildings: buildings.length, streets: streets.length, ground: ground.length, landmarks: landmarks.length, reached });
```

Run it with `npx tsx outbreak.ts`. Divide each distance by a zombie's speed and you have the minute the horde reaches each junction. Close a street by removing its edges, and you have a gate. Footpaths and service roads are in the graph too, so check `class` if your zombies should stick to the main roads.

![The area around Penn Station in New York as a game map: tan buildings with shadows, parks in green, hospitals and pharmacies in red, police and fire stations in blue, supermarkets and hardware stores in orange, schools in purple, Penn Station and other stations in cyan, an outbreak marker at Penn Station with green lines along the streets for the first 650 m, and two dashed safe-zone circles to the south-west](/img/blog/zombies-arent-real/outbreak-penn-station.jpg)

That's the map above: an outbreak at Penn Station, the first 650 m of streets it reaches in green, the buildings worth defending coloured by use, and two safe zones round the hospitals and schools furthest from the start.

### How many requests a map takes

With the demo key, pages hold 100 rows, so the Penn Station map took about 40 requests. With your own key a page holds up to 25,000 rows, and an 800 m map is one request per layer. The Free plan's 100 requests a month will get you a game-jam prototype. Free is for non-commercial use, so a game you sell needs a [paid plan](/pricing). Either way, cache each area once you've fetched it, as the game caches its tiles, and don't ask for the same street twice.

## Other games the same data makes

- **Supply runs.** `grocery_store`, `pharmacy` and `hardware_store` places become loot, the street graph becomes the route, and the clock is the horde.
- **Evacuation puzzles.** Give the player a handful of gates and ask them to cut the street graph so the outbreak never reaches a school.
- **Rooftop defence.** Building heights decide who can see whom. A sniper on a 40-storey tower covers more than one on a terrace.
- **Location-based play.** Read the player's position, fetch the places around them with `/places`, and turn the nearest pharmacy into today's mission. Our guide to a [what's-near-me feature](/docs/guides/build-a-whats-near-me-feature) covers the query.
- **Guess the city.** Show only the building footprints from `/buildings` and let players name the place.

Zombies Aren't Real isn't the first game to put a horde in a real city, but it's the clearest example yet of how far open map data has come: one studio, one Overture release, and a playable version of almost any town in the US and Europe. With the API, you can start with your own street.

[Get a free key](https://app.overturemapsapi.com), change the `lat` and `lng` in the script to where you live, and see how long your neighbourhood holds out. The [Explorer](/explorer) shows every layer for any area before you write a line of code.
