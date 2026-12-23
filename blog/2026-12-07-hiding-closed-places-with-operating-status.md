---
title: "Hiding Closed Places After Overture's Operating Status Update"
description: "Overture's October and November releases added operating status to millions more places. What the field means now, why operating_status=open hides more than half of a busy London search, and how to drop only the places known to be closed. Measured around Oxford Circus with the demo key."
authors: [adenforshaw]
tags: [places, endpoints]
keywords: [overture maps operating status, overture closed places, permanently_closed, overture places api, operating_status filter]
image: /img/cards/hiding-closed-places.jpg
image_alt: "A crane lifting a grey, shuttered shop out from between two open ones"
---

Overture's last two releases changed how many places tell you whether they're still trading. October's release raised operating status coverage from 23.74% to 32.54% of places, and November's left about 30.3 million of Overture's 90.3 million places with a status. That makes the `operating_status` field worth a second look, and the `operating_status=open` filter worth using with care.

This post measures it on one busy search: every food and drink place within 500 m of Oxford Circus in London.

<!-- truncate -->

![Map of central London around Oxford Circus with a dashed 500 metre circle. Inside it, 429 green dots for open places, 504 grey dots for places with no status and 44 red dots for places marked permanently closed](/img/guides/hiding-closed-places-with-operating-status.png)

<sub>Every `/places` result for `taxonomy=food_and_drink` within 500 m of Oxford Circus, fetched with the demo key on 7 December 2026. Map: OpenFreeMap, © OpenMapTiles, data © OpenStreetMap contributors.</sub>

## What changed upstream

Overture's [2026-10-21 release](https://docs.overturemaps.org/blog/2026/10/21/release-notes/) grew places by 8.55% to 88,418,121, mostly from an expanded BrightQuery feed in Western Europe. Two changes matter for operating status:

- Status is now **chosen by majority vote** across the sources that contribute to a place.
- Each place's `sources` list records **which source supplied the status**, under the property `/properties/operating_status`.

The [2026-11-18 release](https://docs.overturemaps.org/blog/2026/11/18/release-notes/) then counted 28,660,871 places as `open`, 1,585,060 as `permanently_closed` and 4,653 as `temporarily_closed`. Everything else has no status at all. The API serves these releases as they land, so you already have all of this.

## What a status looks like

Here's an open pub on Kingly Street. The `operating_status` field sits on the place, and the second entry in `sources` says where it came from:

```json
{
  "names": { "primary": "The Clachan pub" },
  "operating_status": "open",
  "sources": [
    { "property": "", "dataset": "BrightQuery", "record_id": "33603705484" },
    { "property": "/properties/operating_status", "dataset": "BrightQuery", "record_id": "33603705484" },
    { "property": "/properties/confidence", "dataset": "Overture", "record_id": null }
  ]
}
```

When a place has no status, the field is left out of the response entirely, and there's no `/properties/operating_status` entry in `sources`. Treat a missing field as "unknown", never as "closed".

## How the counts break down

Count each status with `limit=1` and read the `Pagination-Count` header:

```bash
curl -s -D - -o /dev/null -H "x-api-key: DEMO-API-KEY" -G 'https://api.overturemapsapi.com/places' \
-d 'lat=51.5145' -d 'lng=-0.1420' -d 'radius=500' -d 'taxonomy=food_and_drink' \
-d 'operating_status=open' -d 'limit=1' | grep -i pagination-count
```

On 7 December 2026 the search returned:

| Search | Places |
| --- | --- |
| No status filter | 977 |
| `operating_status=open` | 429 |
| `operating_status=permanently_closed` | 44 |
| `operating_status=temporarily_closed` | 0 |

So 504 places, just over half, have no status. The `operating_status=open` filter drops every one of them along with the 44 closed places, and leaves 429.

Whether a place has a status depends mostly on where it came from. In this search, all 266 places that originate from BrightQuery carry one, while none of the 154 that originate from Foursquare do. Most of the places from Meta have none either, unless another source supplied it.

Two more things we saw while testing:

- **The filter takes one value.** `operating_status=open,temporarily_closed` returned 0 places, and so did `operating_status=null`. To exclude closed places you have to filter in your own code.
- **Closed places tend to have low confidence.** The median confidence of the 44 closed places was 0.5, against 0.986 for the open ones. Adding `min_confidence=0.7` cuts the closed places to 13, so it removes most but not all of them. See [choosing a min_confidence](/docs/guides/choose-a-min-confidence-for-overture-places) for what else that threshold removes.

## Hide only what's known to be closed

For a map, a directory or a "near me" list, keep the unknowns and drop the places marked closed. Search without the status filter, page through the results, then filter:

```ts
type Place = {
  id: string;
  geometry: { type: "Point"; coordinates: [number, number] };
  properties: {
    names: { primary: string | null };
    operating_status?: "open" | "permanently_closed" | "temporarily_closed";
    confidence: number;
  };
};

const API = "https://api.overturemapsapi.com/places";
const KEY = "DEMO-API-KEY";

async function fetchAllPlaces(params: Record<string, string>): Promise<Place[]> {
  const places: Place[] = [];
  for (let page = 0; ; page++) {
    const qs = new URLSearchParams({ ...params, limit: "1000", page: String(page) });
    const res = await fetch(`${API}?${qs}`, { headers: { "x-api-key": KEY } });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const batch = (await res.json()) as Place[];
    places.push(...batch);
    const total = Number(res.headers.get("Pagination-Count"));
    if (batch.length === 0 || places.length >= total) return places;
  }
}

const CLOSED = new Set(["permanently_closed", "temporarily_closed"]);

const all = await fetchAllPlaces({
  lat: "51.5145",
  lng: "-0.1420",
  radius: "500",
  taxonomy: "food_and_drink",
});

const visible = all.filter((p) => !CLOSED.has(p.properties.operating_status ?? ""));
const unknown = visible.filter((p) => p.properties.operating_status === undefined);

console.log(`fetched ${all.length}, showing ${visible.length}, of which ${unknown.length} have no status`);
```

Run with Node 20 or later (for example `npx tsx hide-closed.ts`), it prints:

```
fetched 977, showing 933, of which 504 have no status
```

The demo key returns pages of 25 whatever `limit` you ask for, so this search takes 40 requests with it. Your own key uses the `limit` you set. The loop reads `Pagination-Count`, so it works either way.

## When `operating_status=open` is the right call

Use the filter when a wrong answer costs more than a missing one: a short list of places to send someone to tonight, a delivery zone, or a dataset you'll publish as "trading businesses". You'll get fewer results, but each one has a source saying it's open.

For anything a person browses, keep the unknowns. In this search, filtering to `open` would hide 504 places with no status, more than half of the results, to remove 44 closed ones.

## Going further

- The [what's near me guide](/docs/guides/build-a-whats-near-me-feature) uses the same client-side filter in a full nearby feed.
- [Opening hours on Overture places](/blog/2026/11/27/opening-hours-on-overture-places) adds "open now" for about 1.8 million places.
- The [`/places` reference](/docs/api-endpoints/places#operating-status) lists every filter, and [pagination](/docs/pagination) covers the paging headers.
