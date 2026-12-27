---
sidebar_position: 11
sidebar_custom_props:
  image: /img/guides/build-a-place-autocomplete-box.png
title: Build a place autocomplete box
description: Add a search box that suggests real places as people type, nearest first, using name_prefix on the Overture Maps API. Debouncing, cancelling stale requests, lighter responses with includes, and storing the place ID. Worked example at King's Cross, London.
keywords:
  - place autocomplete api
  - places search as you type
  - type-ahead place search
  - poi autocomplete
  - overture maps places api
---

# Build a place autocomplete box

Most apps that deal with real places need a box where someone types a few letters and picks the right one: a delivery address, a meeting venue, a clinic, a shop to review. With the Overture Maps API that box is one `/places` request per pause in typing. No search index to host, no GeoParquet to download, no DuckDB.

This guide builds the box around **King's Cross in London**. London is one of the demo key's cities, so every request below works as written with `DEMO-API-KEY`. Swap in your own coordinates and [your own key](https://www.overturemapsapi.com) when you're ready to go anywhere else.

![A search box with "british l" typed, suggesting five places at the British Library with their distances, next to a map of all 21 matches within 2 km of King's Cross](/img/guides/build-a-place-autocomplete-box.png)

<sub>Built from a live `/places` response for `name_prefix=british l` within 2 km of King's Cross. Map: OpenFreeMap, © OpenMapTiles, data © OpenStreetMap contributors.</sub>

## What you'll build

A search box that:

- suggests places whose names match what's been typed so far, closest first, with a distance on each row
- waits for a pause in typing and cancels requests that newer typing has overtaken
- asks only for the fields it shows, so responses are small
- copes with short input, no matches and users far from anything
- hands back a stable place ID when someone picks a suggestion

## Step 1: Make one suggestion request

Pass what the person has typed as `name_prefix`, their position as `lat` and `lng`, a `radius` in metres and a small `limit`:

```bash
curl -H "x-api-key: DEMO-API-KEY" -X GET -G 'https://api.overturemapsapi.com/places' \
-d 'lat=51.5308' -d 'lng=-0.1238' -d 'radius=2000' \
--data-urlencode 'name_prefix=british l' -d 'limit=5' \
-d 'includes=id,names,addresses,basic_category'
```

The `Pagination-Count` header says 21 places within 2 km match, and the five you asked for are:

| | Place | Category | Address | Distance |
| --- | --- | --- | --- | --- |
| 1 | Origin Coffee at The British Library | coffee_shop | 96 Euston Rd. | 272 m |
| 2 | British Library - Members' Room | cafe | 98 Euston Road | 286 m |
| 3 | The British Library | library | 96 Euston Rd. | 299 m |
| 4 | PACCAR Gallery at The British Library | museum | 96 Euston Road | 301 m |
| 5 | Kings Cross, British Library | library | | 367 m |

Each result is a small GeoJSON feature. With `includes` (Step 5) it carries only what the box needs:

```json
{
  "id": "50024e6c-894b-4322-a034-34fef31c5ad1",
  "geometry": { "type": "Point", "coordinates": [-0.12779473, 51.5297744] },
  "properties": {
    "id": "50024e6c-894b-4322-a034-34fef31c5ad1",
    "names": { "primary": "The British Library", "common": null, "rules": null },
    "addresses": [
      { "freeform": "96 Euston Rd.", "locality": "London", "postcode": "NW1 2DB", "region": "GB-ENG", "country": "GB" }
    ],
    "basic_category": "library"
  }
}
```

The distances in the table aren't in the response. Work them out on the client (Step 3).

## Step 2: See how matching narrows as people type

`name_prefix` matches places whose name starts with the text, or that have a word starting with it. It ignores case and accents and needs at least two characters. Here's the same search at King's Cross as the person types:

| Typed | Matches within 2 km |
| --- | --- |
| `br` | 974 |
| `bri` | 360 |
| `brit` | 198 |
| `british l` | 21 |

Around a point it also matches by words: every word that's been finished must appear in the name, in any order, and the last word only has to start one. Results come back **best match first, then nearest**. In the `british l` results, the first ten all contain "British L..." as typed (The British Library, British Land, British Language College and so on). The other eleven contain "British" and a word starting with "L" elsewhere in the name, such as "British Institute of International and Comparative Law", so they come after, even when they're closer.

Word matching also helps with brands people shorten. Typing `pret` at King's Cross returns Petit Pret at 102 m first, then Pret A Manger branches at 167 m, 305 m and 378 m.

## Step 3: Write the suggest function

This works in the browser or Node 20+. It sends the request, cancels the previous one if it's still running, and adds a walking-scale distance with the haversine formula:

```typescript
export type Suggestion = {
  id: string;
  name: string;
  category: string;
  address?: string;
  lat: number;
  lng: number;
  distanceM: number;
};

const API = "https://api.overturemapsapi.com/places";
let inFlight: AbortController | null = null;

function distanceM(aLat: number, aLng: number, bLat: number, bLng: number): number {
  const R = 6_371_000;
  const toRad = (d: number) => (d * Math.PI) / 180;
  const dLat = toRad(bLat - aLat);
  const dLng = toRad(bLng - aLng);
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(aLat)) * Math.cos(toRad(bLat)) * Math.sin(dLng / 2) ** 2;
  return Math.round(2 * R * Math.asin(Math.sqrt(h)));
}

export async function suggest(
  text: string,
  lat: number,
  lng: number,
  radius = 2000,
): Promise<Suggestion[]> {
  const typed = text.trim();
  if (typed.length < 2) return [];

  inFlight?.abort(); // newer typing wins
  inFlight = new AbortController();

  const params = new URLSearchParams({
    name_prefix: typed,
    lat: lat.toFixed(3), // about 100 m, so nearby users share cached results
    lng: lng.toFixed(3),
    radius: String(radius),
    limit: "5",
    includes: "id,names,addresses,basic_category",
  });

  const res = await fetch(`${API}?${params}`, {
    headers: { "x-api-key": "YOUR-API-KEY" },
    signal: inFlight.signal,
  });
  if (!res.ok) return [];

  const features: Array<{
    id: string;
    geometry: { coordinates: [number, number] };
    properties: {
      names: { primary: string };
      addresses?: Array<{ freeform?: string | null }>;
      basic_category?: string | null;
    };
  }> = await res.json();

  return features.map(({ id, geometry, properties: p }) => {
    const [pLng, pLat] = geometry.coordinates;
    return {
      id,
      name: p.names.primary,
      category: (p.basic_category ?? "").replaceAll("_", " "),
      address: p.addresses?.[0]?.freeform ?? undefined,
      lat: pLat,
      lng: pLng,
      distanceM: distanceM(lat, lng, pLat, pLng),
    };
  });
}
```

Keep the server's order rather than re-sorting by distance. It already puts the best name matches first, and that's what people expect from a search box.

:::tip Keep your key off the client
A key in a public web page or a mobile app can be copied. Either call the API from your own backend, or lock the key to your domains. See [Securing API keys with domain locking](/blog/2026/06/29/securing-api-keys-with-domain-locking).
:::

## Step 4: Wire it to an input

Every call is a real request and counts towards your monthly allowance, so don't send one per keystroke. Wait for a short pause, about 300 ms, then search:

```typescript
const input = document.querySelector<HTMLInputElement>("#place-search")!;
const list = document.querySelector<HTMLUListElement>("#suggestions")!;
const user = { lat: 51.5308, lng: -0.1238 }; // from navigator.geolocation in a real app

let timer: ReturnType<typeof setTimeout> | undefined;

input.addEventListener("input", () => {
  clearTimeout(timer);
  timer = setTimeout(async () => {
    try {
      const results = await suggest(input.value, user.lat, user.lng);
      list.replaceChildren(
        ...results.map((s) => {
          const li = document.createElement("li");
          li.textContent = `${s.name} · ${s.address ?? s.category} · ${s.distanceM} m`;
          li.dataset.id = s.id;
          return li;
        }),
      );
    } catch (err) {
      if ((err as Error).name !== "AbortError") throw err;
    }
  }, 300);
});
```

In our tests a fresh suggestion took between 1.3 and 1.8 seconds, and repeating the same query came back in under 0.2 seconds because responses are cached by their exact parameters. Show a small loading state while you wait, and round the coordinates as in Step 3 so more of your users hit the cache.

For getting the user's position in the browser, see Step 2 of [Build a "what's near me" feature](./build-a-whats-near-me-feature).

## Step 5: Ask only for the fields you show

By default each place comes back with everything Overture has on it: sources, confidence, websites, phones, taxonomy and more. A suggestion row needs four fields. `includes` takes a comma-separated list of properties and drops the rest:

```bash
-d 'includes=id,names,addresses,basic_category'
```

For the five `pret` suggestions at King's Cross, the full response was 7,020 bytes and the one with `includes` was 2,022 bytes. The feature's `geometry` and top-level `id` are still there, so you keep the coordinates.

If the place someone picks needs more detail later (a phone number for a booking screen, say), make one follow-up request at that point rather than fetching it for every suggestion.

## Step 6: Handle the edge cases

**Fewer than two characters.** A one-letter `name_prefix` returns a `400` with the message `name_prefix must be at least 2 characters.` The `suggest()` function above returns early instead of sending it.

**No matches.** A prefix that matches nothing returns an empty array with `Pagination-Count: 0`. Widen the radius before giving up, so city users still see the nearest places first:

```typescript
export async function suggestWithFallback(text: string, lat: number, lng: number) {
  for (const radius of [2_000, 10_000, 25_000]) {
    const results = await suggest(text, lat, lng, radius);
    if (results.length > 0) return { radius, results };
  }
  return { radius: 25_000, results: [] };
}
```

Your own key accepts a `radius` of up to 25,000 m. The demo key caps it at 2,000 m: a `pret` search with `radius=5000` at King's Cross returned the same 64 matches as `radius=2000`.

**No location.** Without `lat` and `lng`, you can search a whole country with `country=GB&name_prefix=...` on a [paid plan](/pricing). Country-level matching is stricter: only the name, or one of its words, starting with the text counts. The demo key and the Free plan return an error for country-level queries, so if your users may decline location access, fall back to a sensible default point such as the centre of their city. See [Usage limits](../limits).

## Step 7: Store the ID, not the name

When someone picks a suggestion, keep the place's `id` alongside the name and coordinates. It's Overture's GERS ID, which is designed to stay stable for that place from one Overture release to the next, so you can match it later without fuzzy name matching:

```typescript
list.addEventListener("click", (event) => {
  const li = (event.target as HTMLElement).closest("li");
  if (!li?.dataset.id) return;
  input.value = li.textContent ?? "";
  list.replaceChildren();
  savePlace({ overtureId: li.dataset.id, label: input.value }); // your own storage
});
```

The British Library at 96 Euston Rd., for example, is `50024e6c-894b-4322-a034-34fef31c5ad1`.

## Going further

- **Narrow the box to one kind of place.** Add `taxonomy` or `categories` to the same request, for example `taxonomy=food_and_drink` for a restaurant picker. See [Filter Overture places by category](./filter-overture-places-by-category).
- **Match a full name from a form or a CRM.** For a complete business name rather than a partial one, use `name`. See [Match a business by name](./match-a-business-by-name).
- **Show the results on a map.** Add `format=geojson` and hand the response to MapLibre or Leaflet. [Map every location of a retail chain](./map-every-location-of-a-retail-chain) shows how.
- **Every parameter.** The full rules for `name_prefix` are on the [places endpoint page](../api-endpoints/places#by-partial-name-type-ahead), and the launch post, [Type-ahead place search with name_prefix](/blog/2026/10/31/type-ahead-place-search-name-prefix), has a New York example.

That's the whole box: one small request per pause in typing, stale requests cancelled, four fields per row, and a stable ID for whatever the person picks.
