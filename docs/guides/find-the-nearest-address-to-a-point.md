---
sidebar_position: 2
image: /img/cards/find-the-nearest-address-to-a-point.jpg
sidebar_custom_props:
  job: property
  image: /img/cards/find-the-nearest-address-to-a-point.jpg
  image_alt: "A large red map pin on the pavement beside a red front door, lit by a porch lamp at dusk"
title: Find the nearest address to a point (reverse geocoding)
sidebar_label: Find the nearest address to a point
description: Turn a latitude and longitude into the nearest street address with one request to the Overture Maps API, and use the distance to decide whether to trust it. With code, coverage by country and limits.
keywords:
  - reverse geocoding api
  - nearest address api
  - lat lng to address
  - coordinates to address
  - overture addresses api
---

# Find the nearest address to a point

You have a coordinate, from a phone, a GPS tracker, a photo or a pin dropped on a map, and you want the street address there. [`/addresses`](../api-endpoints/addresses) does this in one request: it returns address points nearest first, so `limit=1` is the nearest one.

```bash
curl -H "x-api-key: DEMO-API-KEY" -G 'https://api.overturemapsapi.com/addresses' \
  -d 'lat=40.7484' -d 'lng=-73.9857' -d 'radius=500' -d 'limit=1' \
  -d 'includes=number,street,postcode,country,ext_distance'
```

```json
[
  {
    "id": "7317445f-3d81-4265-a819-9aa559734429",
    "type": "Feature",
    "geometry": { "type": "Point", "coordinates": [-73.9854953, 40.7486731] },
    "properties": {
      "number": "2",
      "street": "W 34 ST",
      "postcode": "10118",
      "country": "US",
      "ext_distance": 34.92
    }
  }
]
```

`ext_distance` is the distance in metres from your point to the address point.

## Use the distance to decide

The nearest address isn't always the right one. In the middle of a park it can be 100 metres away, on the other side of a lake. So ask with a generous radius, then decide from the distance. One wide request also saves you repeating narrow ones, because every request counts towards your monthly allowance, including one that finds nothing.

This runs as it stands on Node 20 or later:

```js
// The nearest address to a point, or null when there isn't one close enough.
const KEY = process.env.OVERTURE_API_KEY ?? 'DEMO-API-KEY';

async function nearestAddress(lat, lng, maxMetres = 500) {
  const url = new URL('https://api.overturemapsapi.com/addresses');
  url.search = new URLSearchParams({ lat, lng, radius: maxMetres, limit: 1 });
  const response = await fetch(url, { headers: { 'x-api-key': KEY } });
  if (!response.ok) throw new Error(`${response.status} ${await response.text()}`);
  const [address] = await response.json();
  if (!address) return null;
  const { number, street, postcode, country, ext_distance } = address.properties;
  return { number, street, postcode, country, metres: ext_distance };
}

console.log(await nearestAddress(40.7527, -73.9772)); // Grand Central Terminal, New York
console.log(await nearestAddress(48.8584, 2.2945)); // Eiffel Tower, Paris
console.log(await nearestAddress(40.7829, -73.9654)); // the middle of Central Park
console.log(await nearestAddress(51.5074, -0.1278)); // Trafalgar Square, London
```

Run on 23 December 2026 with the demo key:

```
{ number: '89', street: 'E 42 ST', postcode: '10017', country: 'US', metres: 41.01 }
{ number: '5', street: 'Avenue Anatole France', postcode: '75007', country: 'FR', metres: 47.13 }
{ number: '100', street: '86 ST TRANSVERSE', postcode: '10000', country: 'US', metres: 98.4 }
null
```

The first three found an address. The last is `null` because Overture has no addresses for the United Kingdom (see below).

What counts as close enough depends on the job. An address point often sits at the building's centre or entrance, so for a large building it can be tens of metres from where you're standing. For "which property is this?", find the building that contains your point first: [Get the building footprint and address at a coordinate](./get-the-building-footprint-at-a-coordinate).

## Which countries have addresses

Overture's addresses come from open national and local datasets. On 23 December 2026 there were 475 million in 41 countries and territories. These have the most:

| Country | Addresses | With a number and a street |
| --- | --- | --- |
| United States | 126,202,542 | 99% |
| Brazil | 89,887,635 | 82% |
| Mexico | 30,726,687 | 49% |
| Italy | 26,841,754 | 99% |
| France | 26,055,980 | 100% |
| Japan | 19,587,926 | 100% |
| Germany | 19,301,292 | 100% |
| Canada | 16,946,268 | 100% |
| Australia | 15,764,215 | 100% |
| Spain | 15,627,615 | 100% |

There are none for the United Kingdom, India or South Africa, among others. The nearest business from `/places` isn't a safe stand-in there: a business's listed address can be somewhere else entirely, such as a registered office.

Fields vary by source. Italy, Japan and Taiwan have no `postcode`, for example, and streets are written the way the source writes them, such as `E 42 ST`.

## What it doesn't do

This goes from a point to an address. The API doesn't turn a typed address into coordinates, so if you start from an address you need a geocoder first, then the coordinates it gives you.

## Licence

Addresses follow the licences of their national and local sources, listed in each result's `sources`. The details are in [the data and its licences](/terms#data-licences).
