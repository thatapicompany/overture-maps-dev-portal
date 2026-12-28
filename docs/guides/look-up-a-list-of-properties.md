---
sidebar_position: 2
image: /img/cards/look-up-a-list-of-properties.jpg
sidebar_custom_props:
  job: property
  image: /img/cards/look-up-a-list-of-properties.jpg
  image_alt: "A row of small clay model buildings standing on a long yellow tape measure"
title: Look up a list of properties
description: Turn a CSV of coordinates into a CSV with each building's footprint area in square feet, height, floors and nearest address. One Python script, no packages to install, and it picks up where it left off.
keywords:
  - bulk building footprint lookup
  - building square footage by coordinates
  - roof area for a list of addresses
  - batch property data api
---

# Look up a list of properties

You have a spreadsheet of properties to quote, inspect or report on, and you want the size of each building beside its row. This guide takes a CSV of coordinates and writes a CSV with the footprint area, height, floors and nearest address of each one.

It uses the same two requests as [Get the building footprint and address at a coordinate](./get-the-building-footprint-at-a-coordinate), so allow two requests a property.

## Step 1: put the coordinates in a CSV

The script needs three columns: `id`, `lat` and `lng`. The `id` can be anything you use to recognise the property, as long as each one is different.

```csv title="properties.csv"
id,lat,lng
flatiron,40.7411,-73.9897
empire-state,40.7486731,-73.9854953
st-pauls,51.5138,-0.0984
bondi-pavilion,-33.8908,151.2770
notre-dame,48.8530,2.3499
bryant-park,40.7536,-73.9832
```

If your list has addresses instead of coordinates, geocode them first with the service you already use. This API doesn't turn a typed address into a point. Ask your geocoder for its rooftop result where it offers one, because a point on the street makes the building harder to pick.

## Step 2: run the script

It runs on Python 3.9 or later with nothing to install.

```python title="lookup.py"
"""Footprint area, height, floors and nearest address for every row of a CSV."""
import csv
import json
import math
import os
import sys
import time
import urllib.error
import urllib.parse
import urllib.request

KEY = os.environ.get("OVERTURE_API_KEY", "DEMO-API-KEY")
API = "https://api.overturemapsapi.com"
COLUMNS = ["id", "lat", "lng", "match", "building_id", "area_sqft", "area_m2",
           "height_m", "floors", "address", "address_metres"]


def get(path, **params):
    """One API call. Waits and tries again when the per-minute limit is reached."""
    request = urllib.request.Request(
        f"{API}{path}?{urllib.parse.urlencode(params)}", headers={"x-api-key": KEY}
    )
    for _ in range(5):
        try:
            with urllib.request.urlopen(request, timeout=60) as response:
                return json.load(response)
        except urllib.error.HTTPError as error:
            wait = int(error.headers.get("Retry-After") or 5)
            if error.code != 429 or wait > 120:  # a longer wait means the monthly limit
                raise
            time.sleep(wait)
    raise RuntimeError("still rate limited after five tries")


def rings_in_metres(geometry, lat, lng):
    """Every polygon as rings of (x, y) metres from the point."""
    polygons = geometry["coordinates"]
    if geometry["type"] == "Polygon":
        polygons = [polygons]
    east = 111_320 * math.cos(math.radians(lat))
    return [[[((x - lng) * east, (y - lat) * 110_574) for x, y, *_ in ring]
             for ring in polygon] for polygon in polygons]


def inside(ring):
    """Is the point, now at (0, 0), inside this ring?"""
    hit = False
    for (x1, y1), (x2, y2) in zip(ring, ring[1:]):
        if (y1 > 0) != (y2 > 0) and 0 < (x2 - x1) * -y1 / (y2 - y1) + x1:
            hit = not hit
    return hit


def edge_distance(ring):
    """Metres from the point to the nearest wall."""
    best = math.inf
    for (x1, y1), (x2, y2) in zip(ring, ring[1:]):
        dx, dy = x2 - x1, y2 - y1
        length = dx * dx + dy * dy
        t = max(0, min(1, -(x1 * dx + y1 * dy) / length)) if length else 0
        best = min(best, math.hypot(x1 + t * dx, y1 + t * dy))
    return best


def find_building(lat, lng, nearest_within=25):
    """The building that contains the point, or the nearest one within 25 metres."""
    found = get("/buildings", lat=lat, lng=lng, radius=150, limit=100, format="geojson",
                includes="height,num_floors,ext_footprint_area_m2,ext_footprint_area_sqft")
    nearest, nearest_metres = None, math.inf
    for building in found["features"]:
        for outer, *holes in rings_in_metres(building["geometry"], lat, lng):
            if inside(outer) and not any(inside(hole) for hole in holes):
                return building, "contains"
            metres = edge_distance(outer)
            if metres < nearest_metres:
                nearest, nearest_metres = building, metres
    if nearest_metres <= nearest_within:
        return nearest, f"nearest, {nearest_metres:.0f} m"
    return None, "none"


def look_up(row):
    lat, lng = float(row["lat"]), float(row["lng"])
    building, match = find_building(lat, lng)
    props = building["properties"] if building else {}
    addresses = get("/addresses", lat=lat, lng=lng, radius=100, limit=1)
    address = addresses[0]["properties"] if addresses else {}
    return {
        "id": row["id"], "lat": lat, "lng": lng, "match": match,
        "building_id": (building.get("id") or props.get("id")) if building else None,
        "area_sqft": props.get("ext_footprint_area_sqft"),
        "area_m2": props.get("ext_footprint_area_m2"),
        "height_m": props.get("height"), "floors": props.get("num_floors"),
        "address": " ".join(filter(None, [address.get("number"), address.get("street"),
                                          address.get("postcode")])),
        "address_metres": address.get("ext_distance"),
    }


source, target = sys.argv[1], sys.argv[2]
done = set()
if os.path.exists(target):
    with open(target, newline="", encoding="utf-8") as f:
        done = {row["id"] for row in csv.DictReader(f)}

with open(source, newline="", encoding="utf-8-sig") as f_in, \
        open(target, "a", newline="", encoding="utf-8") as f_out:
    writer = csv.DictWriter(f_out, fieldnames=COLUMNS)
    if not done:
        writer.writeheader()
    for row in csv.DictReader(f_in):
        if row["id"] not in done:
            writer.writerow(look_up(row))
            f_out.flush()
```

```bash
export OVERTURE_API_KEY=your-key
python3 lookup.py properties.csv results.csv
```

Without a key it uses the demo key, which covers the example rows above.

## Step 3: check the match column

These are the results for the example rows, run on 24 December 2026:

| id | match | area_sqft | height_m | floors | address | address_metres |
| --- | --- | --- | --- | --- | --- | --- |
| flatiron | contains | 10834 | 86 | 21 | 175 5 AVE 10010 | 3.14 |
| empire-state | contains | 82802 | 443.2 | 102 | 2 W 34 ST 10118 | 0 |
| st-pauls | contains | 84918 | 35 | | | |
| bondi-pavilion | nearest, 15 m | 828 | | | | |
| notre-dame | contains | 73900 | 10.5 | | 6P2 Parvis Notre-Dame Place Jean-Paul II 75004 | 40.62 |
| bryant-park | none | | | | 25 W 40 ST 10018 | 48.16 |

`match` says how far to trust the row:

- **`contains`**: the point is inside the building's outline.
- **`nearest`**: the point is outside every outline, and this is the closest building within 25 metres. Check these by eye. The Bondi row is one to reject: 828 square feet is far too small to be the pavilion, and the point sits just off it.
- **`none`**: there is no building within 25 metres. The Bryant Park row is a lawn.

Read `address_metres` the same way. A few metres is the property's own address; 40 metres may be a neighbour's. A blank address means Overture has none within 100 metres, and some countries, the UK among them, have no open address data at all. [Coverage by country](./find-the-nearest-address-to-a-point) is in the address guide.

## How it saves requests

- **It asks once, with a wide circle.** Only buildings that fit wholly inside the circle come back, so a tight radius can miss the building you are standing in. At 150 metres one request is enough for most buildings. For a very large one, such as a warehouse or a shopping centre, raise `radius` in `find_building`.
- **It never repeats a row.** Each result is saved as it arrives. Run the same command again after adding rows, or after a break in your connection, and it looks up only the ones that are missing.
- **It waits at the per-minute limit** and carries on. At the monthly limit it stops with an error, and what it has saved stays saved.
- **Keep the answers in your own app too.** If your app looks a property up each time someone opens it, store the result against the property and reuse it. Buildings and addresses change with Overture's monthly release, and every repeat counts as a request. See [Cache what you fetch](../limits#cache-what-you-fetch).

| Properties a month | Requests | Plan |
| --- | --- | --- |
| Up to 50 | 100 | Free, for non-commercial use |
| Up to 500 | 1,000 | Premium, $25 |
| Up to 2,000 | 4,000 | Growth, $50 |
| Up to 5,000 | 10,000 | Scale, $100 |

Need more than that, or a one-off file for a large portfolio? [Tell us about it](/contact).

## From footprint to estimate

`area_sqft` is the ground the building covers. It is a starting point for these, not the finished figure:

- **Roof area.** Multiply by a pitch factor. A flat roof is 1.0, and a 6 in 12 pitch is about 1.12. The [roofing](/roof-area-api) and [solar](/solar-building-data-api) pages have an estimator and a table of factors.
- **Floor area.** Multiply by `floors` where it is known. This overstates buildings that narrow as they rise.

Footprints come from several open sources and vary in precision. Compare a few you know before you quote from them.

## Licence

You can store the results and use them in quotes and reports on any paid plan. Buildings are ODbL 1.0 and need an OpenStreetMap credit when you show them. See [the data and its licences](/terms#data-licences).
