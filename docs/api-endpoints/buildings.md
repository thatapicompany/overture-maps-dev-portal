---
sidebar_position: 4
title: "Overture Buildings API: Footprints, Heights and Floors by Location"
description: "Query Overture Maps building footprints by lat/lng radius. Polygons with footprint area in m² and sq ft, height, floors, class, roof and facade details, as JSON or GeoJSON, with pagination. No GeoParquet downloads."
sidebar_label: "GET /buildings"
keywords:
  - overture buildings api
  - building footprints api
  - building height api
  - building footprint area api
  - building square footage api
  - overture maps buildings
  - 3d buildings geojson
---

# GET ./buildings

Returns Overture Maps **building footprints** around a point: the polygon for each building, plus whatever Overture knows about it, such as height, number of floors, class, roof shape and facade material. It's the buildings theme of Overture on its own. If you want *places* matched to the building they sit in, use [`/places/buildings`](./places-buildings) instead.

![376 Overture building footprints around St Paul's Cathedral, London, extruded by height](/img/guides/buildings-st-pauls.jpg)

<sub>376 buildings within 450 m of St Paul's, from one <code>/buildings</code> request with <code>format=geojson</code>. Map: OpenFreeMap, © OpenMapTiles, data © OpenStreetMap contributors.</sub>

## Query parameters

| Parameter | Description |
| --- | --- |
| `lat`, `lng` | Centre of the search. Required. |
| `radius` | Search radius in metres. Default `1000`, maximum `25000`. Only buildings wholly inside the circle are returned. |
| `limit` | Results per page. Default `100`, maximum `25000`. |
| `page` | Page number, 0-indexed. See [Pagination](/docs/pagination). |
| `format` | `json` (default) or `geojson`. |
| `includes` | Comma-separated list of property names to return, to keep responses small. Properties with no value are left out. |

The full parameter list is in the [OpenAPI reference](/reference).

## Example

Buildings within 200 m of St Paul's Cathedral in London, first three results:

```bash
curl -i -H "x-api-key: DEMO-API-KEY" -X GET -G 'https://api.overturemapsapi.com/buildings' \
-d 'lat=51.5138' -d 'lng=-0.0984' -d 'radius=200' -d 'limit=3'
```

```
Pagination-Count: 43
Pagination-Page: 0
Pagination-Limit: 3
```

`Pagination-Count` is the total for the search: 43 buildings within 200 m. Each result is a building with a `Polygon` (or `MultiPolygon`) geometry:

```json
{
  "id": "551debe5-6bb3-4c63-809d-c861141916dd",
  "geometry": { "type": "Polygon", "coordinates": [[[-0.0990366, 51.5134959], "..."]] },
  "properties": {
    "names": { "primary": "St Paul's Cathedral" },
    "subtype": "religious",
    "class": "cathedral",
    "height": 35,
    "has_parts": true,
    "is_underground": false,
    "num_floors": null,
    "roof_shape": null,
    "facade_material": null,
    "ext_footprint_area_m2": 7889.2,
    "ext_footprint_area_sqft": 84919,
    "sources": [{ "dataset": "OpenStreetMap", "license": "ODbL-1.0" }],
    "theme": "buildings",
    "type": "building"
  }
}
```

The `id` is the building's [GERS](https://docs.overturemaps.org/gers/) ID, the same stable identifier Overture uses everywhere, so you can join it to other Overture data.

## What's in the properties

How much each building carries depends on its sources. In the St Paul's example, the cathedral has a `height` but no `num_floors`, while St Paul's Chapterhouse next door has `num_floors: 3`, a height of about 26.6 m, `facade_material: "brick"` and `roof_shape: "mansard"`. Many smaller buildings have only a footprint. Within 450 m of St Paul's, 68 of 376 buildings have a `height` and 217 have `num_floors`.

| Property | What it is |
| --- | --- |
| `names.primary` | The building's name, where it has one |
| `subtype`, `class` | What the building is for, from broad (`religious`) to specific (`cathedral`) |
| `height`, `min_height` | Height in metres, and where the building starts above ground |
| `num_floors`, `num_floors_underground`, `min_floor` | Floor counts |
| `roof_shape`, `roof_material`, `roof_color`, `roof_height`, `roof_direction`, `roof_orientation` | Roof details |
| `facade_material`, `facade_color` | Facade details |
| `has_parts` | `true` when Overture also models separate building parts, such as a tower or dome |
| `is_underground` | `true` for underground structures |
| `sources` | Which dataset each value came from, with its licence |
| `ext_footprint_area_m2`, `ext_footprint_area_sqft` | Ground area the outline covers, in square metres and square feet. Added by this API, see [Footprint area](#footprint-area) |

If you only need a few of these, use `includes`, so the response only carries those properties:

```bash
curl -H "x-api-key: DEMO-API-KEY" -X GET -G 'https://api.overturemapsapi.com/buildings' \
-d 'lat=51.5138' -d 'lng=-0.0984' -d 'radius=200' -d 'includes=height,num_floors,class'
```

## Footprint area

Every building carries `ext_footprint_area_m2` and `ext_footprint_area_sqft`: the ground area its outline covers, computed from the polygon on the WGS84 spheroid, so it is accurate at any latitude. Courtyards and other holes in the outline are left out. Square metres are rounded to one decimal place and square feet to a whole number. Both are `null` when a building has no polygon.

It is the **footprint, not the floor area**. St Paul's covers 7,889.2 m² of ground, whatever happens above it. For a rough gross floor area, multiply by `num_floors` where Overture has it; floors aren't always the same size, so treat the result as an estimate.

The building at an address is usually the first result of a small search, because results come back nearest first:

```bash
curl -H "x-api-key: DEMO-API-KEY" -G 'https://api.overturemapsapi.com/buildings' \
-d 'lat=40.74111' -d 'lng=-73.98966' -d 'radius=40' -d 'limit=25' \
-d 'includes=names,num_floors,ext_footprint_area_m2,ext_footprint_area_sqft'
```

The first result is the Flatiron Building in New York: 1,006.5 m², 10,834 sq ft, 21 floors. Only buildings that sit wholly inside the circle are returned, so make the radius comfortably bigger than the building you want; if a small search comes back empty, widen it. Set `limit` and read `Pagination-Count`, so you know you have every building in the circle.

## Draw buildings in 3D

Ask for `format=geojson` and the response is a `FeatureCollection` you can hand straight to MapLibre, Mapbox or deck.gl. This is how the image at the top of this page was made:

```typescript
import maplibregl from "maplibre-gl";

const params = new URLSearchParams({
  lat: "51.5138",
  lng: "-0.0984",
  radius: "450",
  limit: "2000",
  format: "geojson",
});
const res = await fetch(`https://api.overturemapsapi.com/buildings?${params}`, {
  headers: { "x-api-key": "YOUR-API-KEY" },
});
const buildings: GeoJSON.FeatureCollection = await res.json();

map.addSource("buildings", { type: "geojson", data: buildings });
map.addLayer({
  id: "buildings-3d",
  type: "fill-extrusion",
  source: "buildings",
  paint: {
    // height if known, otherwise floors x 3.2 m, otherwise 8 m
    "fill-extrusion-height": [
      "coalesce",
      ["get", "height"],
      ["*", ["get", "num_floors"], 3.2],
      8,
    ],
    "fill-extrusion-color": [
      "interpolate", ["linear"],
      ["coalesce", ["get", "height"], 8],
      0, "#BFDBFE", 30, "#3B82F6", 100, "#1E3A8A",
    ],
    "fill-extrusion-opacity": 0.9,
  },
});
```

Try it without writing any code in the [Buildings demo](https://demo.overturemapsapi.com/buildings).

## Tips

- **Keep the radius tight.** Building polygons are much larger than place points. A few hundred metres in a city centre already returns hundreds of buildings, so start small and page with `limit` and `page` rather than using a large radius.
- **Check `Pagination-Count` first.** Ask for `limit=1` to see how many buildings an area holds before pulling them all.
- **Expect gaps in heights and floors.** Use a fallback, as in the example above, rather than assuming every building has a height.
- **The demo key** works within 10 km of New York, London, Paris and Bondi Beach. [Sign up for a free key](https://app.overturemapsapi.com) to search anywhere.

{/* openapi:generated:start */}

## Parameter reference

Generated from the [OpenAPI spec](https://api.overturemapsapi.com/api-docs.json) (operation `searchBuildings`). Find buildings within `radius` metres of a `lat`/`lng`, with footprint geometry and attributes such as height and number of floors where known. A location is required. Use `format=geojson` to draw them on a map.

| Parameter | Type | Default | Description |
| --- | --- | --- | --- |
| `lat` | number |  | Latitude coordinate. Required if country code is not provided. |
| `lng` | number |  | Longitude coordinate. Required if country code is not provided. |
| `radius` | number | `1000` | Search radius in meters, defaulting to 1000 meters if not provided. |
| `limit` | number | `100` | Limit on the number of results returned, defaulting to 100 if not provided, up to 25,000. Every page counts as one request against your monthly allowance, so to fetch everything in an area ask for large pages and use `page` only for the rest. On the Free plan a request returns at most 100 rows, whatever limit you ask for; the X-Plan-Row-Limit header says when that applies. |
| `page` | number | `0` | Page number for pagination (0-indexed), used together with `limit` as the page size. Responses include Pagination-Count (total matching results), Pagination-Page and Pagination-Limit headers. Defaults to 0. |
| `format` | `json`, `csv`, `geojson` | `json` | Response format, defaulting to JSON. Options are "json", "geojson" (a FeatureCollection) or "csv" (text/csv, one row per result: id, name, category, latitude, longitude, address fields, website, phone and brand where present, then every other property; shapes other than points in a final geometry column as GeoJSON). |
| `includes` | list of string (comma-separated) |  | Array of fields to include in the properties field of the response, provided as a comma-separated string. Any fields not in the list will be excluded from the properties object. This is used to make the response lighter so your application is faster. |
| `country` | string |  | ISO 3166 country code consisting of 2 characters. Required if lat/lng are not provided. |

## Python example

```python
import requests

resp = requests.get(
    "https://api.overturemapsapi.com/buildings",
    headers={"x-api-key": "DEMO-API-KEY"},  # use your own key outside the demo cities
    params={
        "lat": 51.5138,
        "lng": -0.0984,
        "radius": 200,
        "limit": 10,
    },
    timeout=30,
)
if resp.status_code == 429:
    raise SystemExit(f"Rate limited, retry in {resp.headers['Retry-After']}s")
resp.raise_for_status()  # 4xx bodies are {"statusCode", "message"}; the message says how to fix the request

results = resp.json()
print(resp.headers.get("Pagination-Count"), "results in total")
for building in results:
    props = building["properties"]
    print(building["id"], props.get("class"), props.get("height"), props.get("num_floors"))
```

Results are paginated: pass `page` (0-indexed) and `limit`, and read the total from the `Pagination-Count` header. See [Pagination](/docs/pagination) and [Usage limits](/docs/limits).

{/* openapi:generated:end */}

## Related

- [`/places/buildings`](./places-buildings): places, each matched to its nearest building shape
- [`/places`](./places): points of interest, with categories, brands and contact details
- [Overture's buildings documentation](https://docs.overturemaps.org/guides/buildings/): the upstream schema and sources
