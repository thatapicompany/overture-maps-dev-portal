---
sidebar_position: 1
title: "Overture Places API — Query POIs by Category, Brand, Country & Location"
description: "Query Overture Maps places (POIs) via a REST API. Filter by category, taxonomy, brand, country or lat/long radius, get contact details, and paginate whole countries."
sidebar_label: "GET /places"
---

# GET ./places

Allows you to get all the Places in the Overture Maps Database. You can filter by Lat/Long, Brand, Country and Categories.


## Query Parameters

Consult the [Open API documentation](/reference) for the full list of query parameters that can be used to filter the results. Here are some examples

### By Latitude / Longitude / Radius

Query params:
`lat`, `lng`, `radius`

Example Request to GET all the 'categories=cafe' within 2000m of Bondi Beach:


```bash
curl -H "x-api-key: DEMO-API-KEY" -X GET -G 'https://api.overturemapsapi.com/places?lat=-33.8910&lng=151.2769&radius=2000&categories=cafe' 
```

### Categories

e.g. `categories=water_park` - Comma separated string of Categories to filter

Example Request to GET all the Water Parks within 25km of Sydney

```bash
curl -H "x-api-key: DEMO-API-KEY" -X GET -G 'https://api.overturemapsapi.com/places' \
-d 'lat=-33.8688' -d 'lng=151.2093' -d 'radius=25000' -d 'categories=water_park'
```

:::tip Use the exact category names
Category names are lower-case `snake_case`, such as `veterinarian`, `movie_theater` or `pizza_restaurant`. [Category names](../category-names) lists them all. A request whose names are all unknown gets a `400` suggesting the right ones. In a mixed list, unknown names are ignored and listed in the `X-Unknown-Categories` response header.
:::

### Taxonomy (hierarchy-aware)

`taxonomy` — comma-separated Overture taxonomy categories. Matches the primary category **or any ancestor in the taxonomy hierarchy**, so one value covers every descendant: `taxonomy=food_and_drink` matches every restaurant, café, bar and bakery.

```bash
curl -H "x-api-key: DEMO-API-KEY" -X GET -G 'https://api.overturemapsapi.com/places' \
-d 'lat=40.7128' -d 'lng=-74.0060' -d 'radius=1500' -d 'taxonomy=food_and_drink'
```

Every place also returns its full taxonomy in the response:

```json
"taxonomy": {
  "primary": "coffee_shop",
  "hierarchy": ["food_and_drink", "non_alcoholic_beverage_venue", "coffee_shop"],
  "alternates": []
},
"basic_category": "coffee_shop"
```

### Operating Status

`operating_status` — filter by operating status, e.g. `open` or `permanently_closed`. Places without signals have a null status and are excluded when this filter is used. The field is also present on every place response.

```bash
curl -H "x-api-key: DEMO-API-KEY" -X GET -G 'https://api.overturemapsapi.com/places' \
-d 'lat=51.5074' -d 'lng=-0.1278' -d 'radius=1000' -d 'operating_status=open'
```

### Brand Details (logos, websites) via Wikidata

`enrichment_fields=brand` — adds an `ext_brand` object to branded places with the brand's logo URL, official website, industry and parent organisation, sourced from Wikidata (CC0):

```json
"ext_brand": {
  "label": "Bank of America",
  "logo_url": "http://commons.wikimedia.org/wiki/Special:FilePath/Bank%20of%20America%20logo.svg",
  "website": "https://www.bankofamerica.com/",
  "industry": "financial sector"
}
```

Logo URLs are Wikimedia Commons links — append `?width=200` for a resized image. Present where Overture links the place's brand to a Wikidata QID (~1.5M places across ~3,000 chains).

### Opening hours

Places with known opening hours return them in `ext_opening_hours`, a string in OpenStreetMap's opening hours syntax. No parameter is needed and the field is on every plan. It is absent when the hours are not known.

```json
"ext_opening_hours": "Mo-Sa 09:00-20:00; Su 11:00-17:00"
```

About 1.9 million places have hours, mostly branches of chains. See [Opening hours](../opening-hours) for the format, coverage by country and the source.

### Store page, store number and branch name

Branches of chains can also carry the chain's own page for the location in `ext_store_url`, its store number in `ext_store_ref` and its branch name in `ext_branch`. Like opening hours, they need no parameter, are on every plan and are absent when not known.

```json
"ext_store_url": "https://www.ryman.co.uk/storefinder/ryman-hanover-street/",
"ext_store_ref": "1005",
"ext_branch": "Hanover Street"
```

About 1.7 million places have a store page and 2.5 million a store reference, all of them branches of chains. See [Store details](../store-details) for coverage and the source.

### Contact details (websites, phones, emails, socials)

Every place returns its contact details **by default** — no special parameter is required:

```json
"websites": ["https://www.example-cafe.co.uk"],
"phones": ["+441234567890"],
"emails": ["hello@example-cafe.co.uk"],
"socials": ["https://www.facebook.com/examplecafe"]
```

:::tip These are returned by default
You do **not** need `enrichment_fields` for websites or phones. `enrichment_fields=brand` is only for the Wikidata brand layer (logos, industry, parent). The four contact arrays above are always in the response when Overture has them.
:::

Coverage varies by country and category. In well-mapped markets, websites and phones are populated for the large majority of businesses; emails and socials are sparser.

#### Filter to places that have contact details — `has_contact`

`has_contact` returns **only** places that already have at least one of the listed contact fields. It's comma-separated and matched with **OR**, which is ideal when you only want businesses you can actually reach or verify:

```bash
# only places with a website
curl -H "x-api-key: DEMO-API-KEY" -X GET -G 'https://api.overturemapsapi.com/places' \
-d 'lat=51.5074' -d 'lng=-0.1278' -d 'radius=2000' -d 'categories=restaurant' -d 'has_contact=website'

# places with a website OR a social link (catches businesses that use a Facebook page instead of a site)
curl -H "x-api-key: DEMO-API-KEY" -X GET -G 'https://api.overturemapsapi.com/places' \
-d 'lat=51.5074' -d 'lng=-0.1278' -d 'radius=2000' -d 'categories=restaurant' -d 'has_contact=website,social'
```

Allowed values: `website`, `phone`, `email`, `social`. The `Pagination-Count` header reflects the **filtered** total, so you can see how many places match before paging through them.

### Brands / Retail Chain

e.g. `brand_name=H&M` - The name of the brand to filter by, e.g. `Uniqlo`, `McDonald's`

`brand_name` ignores case, accents and punctuation: `McDonald's`, `mcdonalds` and `MCDONALDS` all find the restaurants, and `7 eleven` finds `7-Eleven`. Where Overture stores one brand under more than one spelling, such as `BP` and `bp`, you get them all. It is still the brand's whole name, not a keyword search, so `McDonald` or a phrase such as `used car` or `coffee` returns nothing; use [`categories`](#categories) for kinds of business and `name` or `name_prefix` for words in a place's name. To see the brand names in an area, look them up in [`/places/brands`](./places-brands), or use `brand_wikidata` with the brand's Wikidata ID.

Example Request to GET Uniqlo stores within 10km of New York City

```bash
curl -H "x-api-key: DEMO-API-KEY" -X GET -G 'https://api.overturemapsapi.com/places' \
-d 'lat=40.7128' -d 'lng=-74.0060' -d 'radius=10000' -d 'brand_name=Uniqlo'
```

Example of a response for a 7-Eleven store near New York City:

```bash
curl -H "x-api-key: DEMO-API-KEY" -X GET -G 'https://api.overturemapsapi.com/places'  \
-d 'lat=40.7128' -d 'lng=-74.0060' -d 'radius=10000' -d 'limit=1' -d 'brand_name=7-Eleven'
```

### By Name

`name` filters to places whose own name matches — an additional filter on top of your lat/lng/radius (or country) search, not a standalone text search. It's a case-insensitive exact match against the place's primary name (and any localized common name, where Overture has one):

```bash
curl -H "x-api-key: DEMO-API-KEY" -X GET -G 'https://api.overturemapsapi.com/places' \
-d 'lat=40.785091' -d 'lng=-73.968285' -d 'radius=3000' -d 'name=Central Park'
```

Combine it with other filters as needed, e.g. `brand_name` to pin a chain down to one specific location by name.

### By Partial Name (type-ahead)

`name_prefix` finds places whose name starts with what someone has typed so far, or has a word that does. `blue bo` and `bottle` both match "Blue Bottle Coffee". It's case-insensitive and needs at least 2 characters.

With `lat`/`lng`, results come back nearest first, so a small `limit` gives you the closest few matches for a suggestions dropdown:

```bash
curl -H "x-api-key: DEMO-API-KEY" -X GET -G 'https://api.overturemapsapi.com/places' \
-d 'lat=40.7128' -d 'lng=-74.0060' -d 'radius=5000' -d 'name_prefix=blue bo' -d 'limit=5'
```

Each call is a normal request and counts towards your monthly allowance, so debounce keystrokes (around 300 ms) and wait for 2 or 3 characters before searching. Responses typically take a second or two, so show a loading state.

### By Country

e.g. `?country=US` - The ISO 3166-1 alpha-2 country code to filter by. e.g. `US`, `GB`, `FR` (UK is GB).

Country-level queries (a `country` with no `lat`/`lng`) are available on [paid plans](/pricing) and must include at least one narrowing filter: `categories`, `taxonomy`, `brand_name`, `brand_wikidata`, `name` or `name_prefix`. A paid key sending a country-level query with none of these gets a `400` listing them. On the Free plan and with the demo key, search by `lat`, `lng` and `radius` (up to 25 km) instead; you can still add `country` alongside them as an extra filter. A Free key sending a country-level query gets a `403` explaining this. See [Usage limits](../limits).

Example Request to GET 10 restaurants in the US (paid plan):

```bash
curl -H "x-api-key: YOUR-API-KEY" -X GET -G 'https://api.overturemapsapi.com/places'  \
-d 'country=US' -d 'categories=restaurant' -d 'limit=10'
```

### Pagination

`limit` (page size) + `page` (0-indexed). Totals come back in the `Pagination-Count` / `Pagination-Page` / `Pagination-Limit` response headers.

[Find out more - Pagination](../pagination)

### Enriched Responses

e.g. Conflating with the OpenStreetMap equivalent

[Find out more - Enriched Data Options](../enriched-data)

{/* openapi:generated:start */}

## Parameter reference

Generated from the [OpenAPI spec](https://api.overturemapsapi.com/api-docs.json) (operation `searchPlaces`). Find points of interest near a point, or across a country on paid plans. Best query: `lat` + `lng` + `radius` (metres) with optional `categories`, `taxonomy`, `brand_name` or `name_prefix`. Country-level searches (`country` with no lat/lng) need a paid plan and a narrowing filter. Get valid category values from `GET /places/categories`. Page with `limit` and `page` and read the total from the `Pagination-Count` header. `enrichment_fields=brand` adds Wikidata brand details. The demo key is limited to small lat/lng searches.

| Parameter | Type | Default | Description |
| --- | --- | --- | --- |
| `lat` | number |  | Latitude coordinate. Required if country code is not provided. |
| `lng` | number |  | Longitude coordinate. Required if country code is not provided. |
| `radius` | integer | `1000` | Search radius in meters, defaulting to 1000 meters if not provided. |
| `limit` | integer | `100` | Limit on the number of results returned, defaulting to 100 if not provided, up to 25,000. Every page counts as one request against your monthly allowance, so to fetch everything in an area ask for large pages and use `page` only for the rest. On the Free plan a request returns at most 100 rows, whatever limit you ask for; the X-Plan-Row-Limit header says when that applies. |
| `page` | integer | `0` | Page number for pagination (0-indexed), used together with `limit` as the page size. Responses include Pagination-Count (total matching results), Pagination-Page and Pagination-Limit headers. Defaults to 0. |
| `format` | `json`, `csv`, `geojson` | `json` | Response format, defaulting to JSON. Options are "json", "geojson" (a FeatureCollection) or "csv" (text/csv, one row per result: id, name, category, latitude, longitude, address fields, website, phone and brand where present, then every other property; shapes other than points in a final geometry column as GeoJSON). |
| `includes` | string |  | Array of fields to include in the properties field of the response, provided as a comma-separated string. Any fields not in the list will be excluded from the properties object. This is used to make the response lighter so your application is faster. |
| `country` | string |  | ISO 3166 country code consisting of 2 characters. Required if lat/lng are not provided. A country-level query (country without lat/lng) needs a paid plan and at least one narrowing filter: categories, taxonomy, brand_name, brand_wikidata, name or name_prefix. |
| `source` | string |  | Filter places to only those with a source dataset matching this value. |
| `brand_wikidata` | string |  | Wikidata brand ID associated with the place. |
| `brand_name` | string |  | Brand name associated with the place. Ignores case, accents and punctuation ("mcdonalds" matches "McDonald's", "7 eleven" matches "7-Eleven"). A brand whose whole name matches is used on its own. If none does, the value is taken as the start of brand names ("costa coff" finds Costa Coffee, "pret" finds Pret A Manger), from 3 characters, up to the 10 biggest brands, and the X-Matched-Brands response header lists them. Not a keyword search: use categories for kinds of business and name or name_prefix for words in a name. Look up brand names with GET /places/brands, or filter by brand_wikidata. |
| `name` | string |  | Filter by the place's own name: an additional filter on top of lat/lng/radius (or country) search, not a standalone text search. Ignores case and accents ("cafe" matches "Café"). Around a point (lat/lng), a place matches when its name contains every word you give, or its words joined together equal yours, ignoring punctuation and legal suffixes such as Inc, LLC and Ltd ("Example Autoparts Ltd" matches "Example Auto Parts"; "Example" matches "Example Garage"). Results come best name match first, then nearest, and the search covers at least 1,000 m whatever radius you give, because a business's map point is often a few hundred metres from its street address. With country and no lat/lng, the whole name must match names.primary or a localized value in names.common. |
| `name_prefix` | string |  | Partial-name search for type-ahead: matches places whose primary name starts with this text, or has a word that does (so "blue bo" and "bottle" both match "Blue Bottle Coffee"). Ignores case and accents ("sao" matches "São Paulo"), at least 2 characters. Around a point (lat/lng) it also matches by words, ignoring punctuation: every word you have finished typing must be in the name, in any order, and the last word only has to start one ("marios" matches "Mario's", "park ho" matches "Hotel Park"). A last word that matches nothing, such as a town typed after the name, does not rule a place out once an earlier word matches. Combine with lat/lng/radius and a small limit: results come best match first (the name or one of its words starting with the text as typed, then every word, then all but the last), then nearest. With country and no lat/lng, only the name or one of its words starting with the text matches. |
| `min_confidence` | number | `0.5` | Minimum confidence score for the places to be returned, defaulting to 0.5 if not provided. |
| `categories` | string |  | Category names, comma-separated. Matches a place's primary taxonomy category or its basic_category, e.g. "veterinarian" or "restaurant". Use `taxonomy` to match a parent category and everything under it. A request whose names are all unknown gets a 400 that suggests the right names; unknown names alongside valid ones are ignored and listed in the X-Unknown-Categories header. GET /places/categories lists the names used in an area. |
| `taxonomy` | string |  | Array of Overture taxonomy categories, provided as a comma-separated string. Matches the primary category or any ancestor in the taxonomy hierarchy, so e.g. "food_and_drink" matches every descendant category. Unknown names are handled as for `categories`. |
| `operating_status` | string |  | Filter by operating status, e.g. "open" or "permanently_closed". Places without signals have a null operating status and are excluded when this filter is used. |
| `enrichment_fields` | string |  | Comma-separated list of enrichment fields to include. Use "brand" for Wikidata-sourced brand details (logo, website, industry, parent) on branded places. |
| `has_contact` | string |  | Return only places that already have at least one of the listed contact fields. Comma-separated, matched with OR: e.g. "website" returns places with a website; "website,social" returns places with a website OR a social link. Useful for filtering to businesses you can verify. Allowed values: website, phone, email, social. |

## Python example

```python
import requests

resp = requests.get(
    "https://api.overturemapsapi.com/places",
    headers={"x-api-key": "DEMO-API-KEY"},  # use your own key outside the demo cities
    params={
        "lat": 51.5138,
        "lng": -0.0984,
        "radius": 500,
        "categories": "cafe",
        "limit": 10,
    },
    timeout=30,
)
if resp.status_code == 429:
    raise SystemExit(f"Rate limited, retry in {resp.headers['Retry-After']}s")
resp.raise_for_status()  # 4xx bodies are {"statusCode", "message"}; the message says how to fix the request

results = resp.json()
print(resp.headers.get("Pagination-Count"), "results in total")
for place in results:
    print(place["properties"]["names"]["primary"], place["properties"].get("categories", {}).get("primary"))
```

Results are paginated: pass `page` (0-indexed) and `limit`, and read the total from the `Pagination-Count` header. See [Pagination](/docs/pagination) and [Usage limits](/docs/limits).

{/* openapi:generated:end */}
