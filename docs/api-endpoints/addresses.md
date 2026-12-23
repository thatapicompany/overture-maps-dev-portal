---
sidebar_position: 6
---

# GET ./addresses

Point addresses from the Overture Maps `addresses` theme — street number, street, unit, postcode and country for hundreds of millions of address points, sourced from open government address datasets such as OpenAddresses.

## Query Parameters

Consult the [Open API documentation](/reference) for the full list of query parameters.

### By Latitude / Longitude / Radius

`lat`, `lng`, `radius` — address points near a location, nearest first, each with its distance from your point in metres in `ext_distance`:

```bash
curl -H "x-api-key: DEMO-API-KEY" -X GET -G 'https://api.overturemapsapi.com/addresses' \
-d 'lat=40.7128' -d 'lng=-74.0060' -d 'radius=200'
```

Example response:

```json
[
  {
    "id": "a518dcf5-5857-4ca9-8019-5cf3933e42e8",
    "geometry": { "type": "Point", "coordinates": [-74.0063046, 40.7129115] },
    "properties": {
      "number": "254",
      "street": "BROADWAY",
      "unit": null,
      "postcode": "10007",
      "country": "US",
      "address_levels": ["NY"],
      "sources": [{ "dataset": "us/ny/city_of_new_york" }],
      "ext_distance": 28.51
    }
  }
]
```

### Other Parameters

- `limit` — maximum number of results (default 100, up to 25,000)
- `format` — `json` (default), `geojson` or `csv`
- `includes` — comma-separated list of property fields to keep, for lighter responses

## Use Cases

- Reverse lookup: "what addresses are at/near this point?" See [Find the nearest address to a point](../guides/find-the-nearest-address-to-a-point), which also has coverage by country
- Address density and delivery-area analysis
- Validating or enriching your own address data against open sources

## Pagination

Supports `limit` + `page` with `Pagination-Count` / `Pagination-Page` / `Pagination-Limit` response headers — see [Pagination](../pagination).

{/* openapi:generated:start */}

## Parameter reference

Generated from the [OpenAPI spec](https://api.overturemapsapi.com/api-docs.json) (operation `searchAddresses`). Find address points within `radius` metres of a `lat`/`lng`. A location is required. Results come nearest first, with the distance in metres in `ext_distance`, so `limit=1` gives the nearest address to a point (reverse geocoding). It does not turn an address into coordinates.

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
    "https://api.overturemapsapi.com/addresses",
    headers={"x-api-key": "DEMO-API-KEY"},  # use your own key outside the demo cities
    params={
        "lat": 40.7128,
        "lng": -74.006,
        "radius": 100,
        "limit": 10,
    },
    timeout=30,
)
if resp.status_code == 429:
    raise SystemExit(f"Rate limited, retry in {resp.headers['Retry-After']}s")
resp.raise_for_status()  # 4xx bodies are {"statusCode", "message"}; the message says how to fix the request

results = resp.json()
print(resp.headers.get("Pagination-Count"), "results in total")
for address in results:
    props = address["properties"]
    print(props.get("number"), props.get("street"), props.get("postcode"))
```

Results are paginated: pass `page` (0-indexed) and `limit`, and read the total from the `Pagination-Count` header. See [Pagination](/docs/pagination) and [Usage limits](/docs/limits).

{/* openapi:generated:end */}
