---
sidebar_position: 1
title: "Overture Maps API: REST API for Places, Buildings & Address Data"
description: "The OpenSource Overture Maps API is a simple REST API for Overture Maps data. Query places, buildings, addresses and divisions without Athena, BigQuery or SQL. Hosted or self-hostable."
sidebar_label: "Introduction"
---

# Introduction

The Overture Maps API gives you places, buildings, addresses and boundaries from the [Overture Maps Foundation](https://overturemaps.org/)'s open data. You send a request with an API key and get JSON or GeoJSON back.

Overture publishes its data as very large files, free to download. Querying those yourself takes SQL and a data warehouse, or a pipeline of your own. This API does that part, and keeps up with each monthly release. It is [open source](https://github.com/thatapicompany/overture-maps-api), so you can also [run it yourself](./deploy-to-gcp).

## Start with what you're doing

| You want to | Start here |
| --- | --- |
| **Look up a property:** footprint area, height, floors, nearest address | [Building and address at a coordinate](./guides/get-the-building-footprint-at-a-coordinate), or [a whole list of them](./guides/look-up-a-list-of-properties) |
| **Put places in your product:** search, match by name, "what's near me" | [Match a business by name](./guides/match-a-business-by-name), or [a "what's near me" feature](./guides/build-a-whats-near-me-feature) |
| **Get a business list:** every business of one kind, with contact details | [Download one, no code](/business-listings-api), or [build it with the API](./guides/build-a-business-list-by-category) |
| **Study an area or a chain** | [Compare competing chains](./guides/compare-competing-chains-in-an-area), or [profile a neighbourhood](./guides/profile-a-neighbourhood) |
| **Use it from an AI assistant** | [Use with AI tools](./use-with-ai-tools) |

Every guide runs on the demo key, so you can see the output before you sign up. The [API reference](/reference) lists every endpoint and parameter.

## Make a first request

Save the **Starbucks** branches near the centre of New York as a JSON file:

```bash
curl -o starbucks-near-nyc.json -H "x-api-key: DEMO-API-KEY" -X GET -G 'https://api.overturemapsapi.com/places'  \
-d 'lat=40.7128' -d 'lng=-74.0060' -d 'radius=2000' -d 'brand_name=Starbucks'
```

Or see 10 **Tesco** stores near London in your terminal:

```bash
curl -H "x-api-key: DEMO-API-KEY" -X GET -G 'https://api.overturemapsapi.com/places' \
-d 'lat=51.5074' -d 'lng=-0.1278' -d 'radius=2000' -d 'brand_name=Tesco' -d 'limit=10'
```

:::tip The demo key is for nearby search
`DEMO-API-KEY` works for lat/lng radius queries around a few demo cities (New York, London, Paris and Bondi Beach). A `/places` search with it covers 2 km at most and returns up to 25 places. For country-wide pulls and your own locations, [grab a free API key](https://app.overturemapsapi.com). It takes a minute.
:::

## Deploying to your own infrastructure

- [Deploying to Google Cloud Platform](./deploy-to-gcp/): Google gives new accounts free credit, which is a good way to try it.
- AWS / Athena / Snowflake - Coming soon - please [contact us](mailto:aden@thatapicompany.com) if you would like to help with this.

## Who we are

We are **[ThatAPICompany](https://thatapicompany.com/)** - a specialist dev Agency helping clients make amazing APIs that get used, and creating public APIs like TheCatAPI.com to help educate the next generation of developers how to use APIs to make amazing things!

We have built this API to make it easier for developers of any skill level to access the Overture Maps data, and to help the Overture Maps Foundation to get more people using their data.
