---
sidebar_position: 5.3
title: Store pages, store numbers and branch names
sidebar_label: Store details
description: The chain's own page for each location, its store number and its branch name, in the ext_store_url, ext_store_ref and ext_branch fields on Overture places. Coverage, uses and where the data comes from.
---

# Store pages, store numbers and branch names

For branches of chains, we add three details from the chain's own store finder. `/places` and `/places/buildings` return them on every plan, including the demo key, with no parameter needed.

| Field | What it holds | Example |
| --- | --- | --- |
| `ext_store_url` | The chain's own page for this location, usually with its address, hours and services | `https://www.ryman.co.uk/storefinder/ryman-hanover-street/` |
| `ext_store_ref` | The chain's own reference for this location, usually a store number | `"1005"` |
| `ext_branch` | The name the chain gives this location, without the brand | `"Hanover Street"` |

```json
{
  "id": "5e1a2d57-49fe-45bb-a1c2-0d3e87e4b1c3",
  "properties": {
    "names": { "primary": "Ryman Stationery" },
    "websites": ["https://www.ryman.co.uk/"],
    "ext_store_url": "https://www.ryman.co.uk/storefinder/ryman-hanover-street/",
    "ext_store_ref": "1005",
    "ext_branch": "Hanover Street"
  }
}
```

Each field is absent when we don't know it. If you use `includes` to trim the response, name the fields you want, since `includes` returns only the properties you list:

```bash
curl -H "x-api-key: DEMO-API-KEY" -G 'https://api.overturemapsapi.com/places' \
-d 'lat=51.5145' -d 'lng=-0.1420' -d 'radius=500' -d 'includes=names,websites,ext_store_url,ext_store_ref,ext_branch'
```

## What each one is for

- **`ext_store_url`** links straight to the location's own page, where people can check hours, services and stock or book. Overture's `websites` often holds the chain's home page instead. When both are present, link to `ext_store_url`.
- **`ext_store_ref`** lets you join a place to the chain's own records: a franchise list, a sales territory file or a store-level report that identifies locations by number. References are unique within a chain, not across chains, so join on the brand and the reference together.
- **`ext_branch`** gives a short label for telling a chain's locations apart, such as "Hanover Street" for one of many branches in the same city.

## Coverage

Measured on 23 December 2026 on the live data, over open places with a confidence of 0.5 or more. Worldwide, 1,705,452 places have a store page, 2,531,583 a store reference and 1,081,773 a branch name.

| Country | Store page | Store reference | Branch name |
| --- | --- | --- | --- |
| United States | 637,217 (4.0%) | 668,986 (4.2%) | 230,696 (1.4%) |
| Japan | 233,804 (8.4%) | 364,276 (13.0%) | 170,391 (6.1%) |
| United Kingdom | 169,646 (4.3%) | 155,420 (4.0%) | 86,637 (2.2%) |
| France | 143,489 (4.3%) | 131,997 (3.9%) | 109,864 (3.3%) |
| Germany | 79,549 (1.7%) | 131,216 (2.8%) | 29,783 (0.6%) |
| India | 49,987 (1.6%) | 53,474 (1.7%) | 56,854 (1.8%) |
| Canada | 41,095 (3.0%) | 64,776 (4.7%) | 19,076 (1.4%) |
| Poland | 34,417 (4.0%) | 90,497 (10.5%) | 11,361 (1.3%) |
| Australia | 33,841 (3.0%) | 59,828 (5.2%) | 27,780 (2.4%) |
| Italy | 28,254 (0.8%) | 78,030 (2.2%) | 44,293 (1.3%) |
| Spain | 24,220 (1.0%) | 45,289 (1.9%) | 23,114 (1.0%) |
| South Africa | 21,094 (4.5%) | 42,357 (9.0%) | 37,481 (7.9%) |

They come from chains' store finders, so coverage is far higher for places Overture marks with a brand: 42% of branded places have a store page (695,586 of 1,641,896) and 78% a store reference (1,288,539). To pull only branded places, filter with `brand_name` or `brand_wikidata`. See [Map every location of a retail chain](./guides/map-every-location-of-a-retail-chain).

## Where the data comes from

These details come from the chains' own store finders, collected by the open [All The Places](https://www.alltheplaces.xyz/) project and released under CC0. We match each record to an Overture place by its GERS ID, with the same strict rules as [opening hours](./opening-hours): the same source record Overture itself used, the same phone number at the same spot, a near-identical name within 100 metres, or the same brand within 150 metres.

We would rather leave a field empty than fill it with the wrong value, so we leave out:

- a page the store finder gives to more than one location, such as the chain's home page or the finder itself
- social media and map links
- a reference that more than one location shares, or one the collector made up rather than the chain's own
- a branch name that only repeats the place's name or brand

## Filtering

`has_contact=website` checks Overture's `websites` field only, so it doesn't consider `ext_store_url`. To find places with a store page, filter on the field in your own code after fetching.

## How fresh it is

We refresh these fields once a month, after each Overture release, from the last four weekly All The Places collections. Each chain's details come from its most recent complete week, so a week when a chain's store finder fails to collect doesn't remove it.

## Credit

All The Places data is CC0, so no credit is required. We list it, with every other source, on [Data sources and licences](./data-sources).
