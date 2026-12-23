---
sidebar_position: 4
image: /img/cards/match-a-business-by-name.jpg
sidebar_custom_props:
  job: product
  image: /img/cards/match-a-business-by-name.jpg
  image_alt: "Two jigsaw pieces about to join, one carrying a small shop and the other a map pin"
title: Match a business name to an Overture place
description: Look up a business you already know by its name and rough location, and get Overture's record for it with address, phone, website and category. Handles legal suffixes, punctuation and short names.
keywords:
  - match business name to place
  - business lookup api
  - enrich business records
  - verify business address api
  - overture places name search
---

# Match a business name to an Overture place

A common job: you have a business's name and roughly where it is, from your own records, a sign-up form or a listing, and you want the full record. Its street address, phone, website, category and Overture's ID, so you can fill gaps or check what you hold.

The `name` filter on [`/places`](../api-endpoints/places) does this in one request. This guide uses central London, one of the demo key's cities, so every request works as written with `DEMO-API-KEY`.

## What you'll build

A `matchBusiness(name, lat, lng)` function that returns Overture's best match for a business, or nothing when Overture doesn't have it, and copes with names written differently from Overture's.

## Step 1: Look up a name near a point

Pass the name with a `lat` and `lng`. Here, a sandwich chain near Oxford Circus:

```bash
curl -H "x-api-key: DEMO-API-KEY" -X GET -G 'https://api.overturemapsapi.com/places' \
-d 'lat=51.5154' -d 'lng=-0.1419' --data-urlencode 'name=Pret A Manger' -d 'limit=3'
```

Each result is a full place, with `names`, `addresses`, `phones`, `websites` and `taxonomy`, as in the [places reference](../api-endpoints/places).

## Step 2: Let the names differ

The name you hold is rarely written exactly as Overture has it. Around a point, `name` matches a place whose name contains every word you give, ignoring case, accents, punctuation, apostrophes and legal suffixes such as Ltd, LLC and Inc. Words written joined or apart match too. So all of these find the same branches:

```bash
curl -H "x-api-key: DEMO-API-KEY" -G 'https://api.overturemapsapi.com/places' \
-d 'lat=51.5154' -d 'lng=-0.1419' -d 'name=Pret' -d 'limit=3'

curl -H "x-api-key: DEMO-API-KEY" -G 'https://api.overturemapsapi.com/places' \
-d 'lat=51.5154' -d 'lng=-0.1419' --data-urlencode 'name=Pret A Manger Ltd' -d 'limit=3'
```

and `name=Fiveguys` finds Five Guys.

Results come **best name match first**: an exact name, then the same words joined differently, then names that contain all your words. Within each, nearest first. Ask for `Hamleys` and the place called exactly "Hamleys" comes before "Hamleys of London", even though that one is slightly closer.

The search covers at least 1,000 m round the point whatever `radius` you send, because a business's map point is often a few hundred metres from the address its owner gives.

## Step 3: Wrap it in a function

Take the first result, and check its distance yourself if your use needs the place to be close to the address you hold:

```typescript
type Place = {
  id: string;
  geometry: { type: 'Point'; coordinates: [number, number] };
  properties: {
    names: { primary: string };
    addresses?: { freeform?: string; locality?: string; postcode?: string; country?: string }[];
    phones?: string[];
    websites?: string[];
    confidence: number;
  };
};

const API = 'https://api.overturemapsapi.com';

function metresBetween(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const rad = (d: number) => (d * Math.PI) / 180;
  const a =
    Math.sin(rad(lat2 - lat1) / 2) ** 2 +
    Math.cos(rad(lat1)) * Math.cos(rad(lat2)) * Math.sin(rad(lng2 - lng1) / 2) ** 2;
  return 2 * 6_371_000 * Math.asin(Math.sqrt(a));
}

export async function matchBusiness(
  name: string,
  lat: number,
  lng: number,
  apiKey: string,
  maxMetres = 1_000,
): Promise<Place | null> {
  const params = new URLSearchParams({ name, lat: String(lat), lng: String(lng), limit: '3' });
  const response = await fetch(`${API}/places?${params}`, { headers: { 'x-api-key': apiKey } });
  if (!response.ok) throw new Error(`Overture Maps API returned ${response.status}`);
  const places = (await response.json()) as Place[];
  const best = places[0];
  if (!best) return null;
  const [placeLng, placeLat] = best.geometry.coordinates;
  return metresBetween(lat, lng, placeLat, placeLng) <= maxMetres ? best : null;
}
```

## Step 4: When nothing comes back

An empty result usually means Overture has no business by that name near that point yet. To see what it does have, search by the first few letters with [`name_prefix`](../api-endpoints/places), which matches names that start with them, or have a word that does, closest first:

```bash
curl -H "x-api-key: DEMO-API-KEY" -G 'https://api.overturemapsapi.com/places' \
-d 'lat=51.5154' -d 'lng=-0.1419' -d 'name_prefix=pre' -d 'limit=10'
```

If the business still isn't there, it is a gap in Overture's data for that town. Coverage varies by country and grows with each monthly release.

## Going further

- Keep only well-supported records with [`min_confidence`](./choose-a-min-confidence-for-overture-places).
- Add brand details (logo, official website, parent company) with `enrichment_fields=brand`: see [enriched data](../enriched-data).
- Matching many records? Each lookup is one request against your plan's monthly allowance: see [usage limits](../limits).
- With `country` and no `lat`/`lng` (paid plans), `name` matches the whole name exactly, because a country is too large for word matching.
