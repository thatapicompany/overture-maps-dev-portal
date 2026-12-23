---
title: "Building footprints API: area, outline and address for any coordinate"
description: "Get the footprint area in square feet and square metres, outline, height, floors and nearest address of the building at any latitude and longitude. For roofing, solar, estimating, insurance and property tools."
---

# Building footprints for any coordinate

Send a latitude and longitude. Get back the building there: its footprint area in square feet and square metres, its outline, and its height and floor count where known. A second request gives the nearest address on record. The data is the Overture Maps Foundation's open buildings and addresses themes, served from one hosted API.

```bash
curl -H "x-api-key: DEMO-API-KEY" -G 'https://api.overturemapsapi.com/buildings' \
  -d 'lat=40.7486731' -d 'lng=-73.9854953' -d 'radius=150' \
  -d 'includes=names,class,height,num_floors,ext_footprint_area_m2,ext_footprint_area_sqft'
```

```json
{
  "id": "0e8abfe5-a7f3-4e8e-b6f0-db1fb0bb5b0c",
  "geometry": { "type": "Polygon", "coordinates": ["..."] },
  "properties": {
    "names": { "primary": "Empire State Building" },
    "class": "office",
    "height": 443.2,
    "num_floors": 102,
    "ext_footprint_area_m2": 7692.6,
    "ext_footprint_area_sqft": 82802
  }
}
```

<p>
  <a class="button button--primary button--lg" href="https://app.overturemapsapi.com">Get a free API key</a>{' '}
  <a class="button button--secondary button--lg" href="/docs/guides/get-the-building-footprint-at-a-coordinate">Read the guide</a>
</p>

## What people build with it

- **[Roofing](/roof-area-api).** Start a quote from the footprint area before anyone climbs a ladder. Try the estimator to see roofing squares.
- **[Solar](/solar-building-data-api).** Size a system for a lead, or sort a whole portfolio by roof size.
- **Property and tax reports.** Put footprint area, floors and building class into a cost or depreciation study, with the source of each value.
- **Insurance and lending.** Attach footprint size, height and floors to a property record.
- **Fire safety and inspections.** See every building and address on a site, not only the one on the form.
- **Field service and delivery.** Show the right building, not a pin in the road.
- **3D maps.** Extrude footprints by height. The [buildings page](/docs/api-endpoints/buildings#draw-buildings-in-3d) has a MapLibre example.

## What comes back

| Field | What it is |
| --- | --- |
| `ext_footprint_area_sqft`, `ext_footprint_area_m2` | Ground area the outline covers, worked out for you. On every building |
| `geometry` | The footprint as a `Polygon` or `MultiPolygon` |
| `height`, `num_floors` | Height in metres and floor count, where a source supplies them |
| `subtype`, `class` | What the building is for, such as `residential` or `office` |
| `roof_shape`, `roof_material`, `facade_material` | Roof and facade details, where known |
| `id` | The building's GERS ID, stable across Overture's monthly releases |
| `sources` | Where each value came from, with its licence |

Addresses come from a second call to [`/addresses`](/docs/api-endpoints/addresses): house number, street, unit, postcode and country for the nearest address points. To get places together with the building they sit in, use [`/places/buildings`](/docs/api-endpoints/places-buildings).

## Honest limits

- **You need coordinates.** The API doesn't turn a typed address into a point, so geocode it first with the service you already use.
- Every building has a footprint. Height and floor count are present for some buildings and missing for many. Check your area in the [Explorer](/explorer) first.
- Footprints are outlines seen from above. A roof's true surface depends on its pitch, which you supply.
- Address coverage follows the open address datasets Overture draws on. It is strong in some countries and absent in others.
- There is no owner, valuation or parcel data.

## Pricing and licence

One request returns the building and its neighbours, and one more returns the nearest address. So a property costs one or two requests:

| Properties a month | Footprint only | Footprint and address |
| --- | --- | --- |
| Up to 500 | Premium, $25 | Premium, $25 |
| Up to 1,000 | Premium, $25 | Growth, $50 |
| Up to 2,000 | Growth, $50 | Growth, $50 |
| Up to 5,000 | Scale, $100 | Scale, $100 |

You can store what you look up, so a property never has to be fetched twice. The Free plan covers 100 requests a month for non-commercial projects. See [pricing](/pricing).

The data stays open. Buildings are ODbL 1.0, and what you retrieve is yours to keep under [Overture's licences](/terms#data-licences) on any plan.

Have a spreadsheet of properties? [This guide](/docs/guides/look-up-a-list-of-properties) fills it in with one script. For more than 5,000 a month, [tell us](/contact) what you are working on.
