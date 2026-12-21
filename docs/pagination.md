---
sidebar_position: 4
title: "Pagination: get everything in an area in the fewest requests"
sidebar_label: Pagination
description: "Page through Overture Maps API results with limit and page. Every page counts as a request, so ask for large pages (up to 25,000 on paid plans), read Pagination-Count, and follow the Link header."
---

# Pagination

Every page you fetch counts as one request against your [monthly allowance](./limits). To get everything in an area, ask for the largest page your plan allows and fetch only as many pages as you need:

- **Paid plans:** `limit` goes up to 25,000. An area with 100,000 addresses is 4 requests at `limit=25000`, or 1,000 requests at the default `limit=100`.
- **Free plan:** a request returns at most 100 results, so page with `page` (see [Results per request](./limits#results-per-request)).

All search endpoints (`/places`, `/places/buildings`, `/buildings`, `/addresses`, `/base`, `/transportation`, `/divisions`) page the same way:

- **`limit`** is the page size: default 100, maximum 25,000.
- **`page`** is the page number, starting at `0`.

The response body is the same array (or GeoJSON FeatureCollection, or CSV) as without paging. The paging details are in the headers:

| Header | Meaning |
|---|---|
| `Pagination-Count` | Total results matching the query, across all pages |
| `Pagination-Page` | The page served (0-indexed) |
| `Pagination-Limit` | The page size used |
| `X-Total-Count` | Number of results in this response |
| `Link` | The URL of the next page, as `<...>; rel="next"`. Absent on the last page. |
| `X-Pagination-Hint` | Sent when fetching everything at your page size would take more than 10 requests and a larger `limit` is allowed, e.g. `1036 pages at limit=100; 5 at limit=25000. Each page counts as a request.` |

All of them are exposed via CORS, so browser JavaScript can read them.

## Example

Ask for the first page with a large `limit` and read the total:

```bash
curl -i -H "x-api-key: YOUR_API_KEY" -X GET -G 'https://api.overturemapsapi.com/addresses' \
-d 'lat=40.7128' -d 'lng=-74.0060' -d 'radius=5000' -d 'limit=25000' -d 'page=0'
```

```text
HTTP/2 200
Pagination-Count: 117631
Pagination-Page: 0
Pagination-Limit: 25000
Link: </addresses?lat=40.7128&lng=-74.0060&radius=5000&limit=25000&page=1>; rel="next"
```

117,631 addresses at 25,000 a page is five pages, `page=0` to `page=4`. At the default `limit=100` the same addresses would take 1,177 requests. The number of pages is always `Pagination-Count` divided by your `limit`, rounded up.

## Fetch every page

Python, stopping at the last page:

```python
import math
import requests

API = "https://api.overturemapsapi.com"
HEADERS = {"x-api-key": "YOUR_API_KEY"}


def fetch_all(path: str, params: dict, limit: int = 25000) -> list[dict]:
    results: list[dict] = []
    page = 0
    while True:
        resp = requests.get(f"{API}{path}", headers=HEADERS, params={**params, "limit": limit, "page": page}, timeout=120)
        resp.raise_for_status()
        results.extend(resp.json())
        pages = math.ceil(int(resp.headers["Pagination-Count"]) / int(resp.headers["Pagination-Limit"]))
        page += 1
        if page >= pages:
            return results


addresses = fetch_all("/addresses", {"lat": 40.7128, "lng": -74.0060, "radius": 5000})
print(len(addresses))
```

TypeScript, following the `Link` header:

```typescript
const API = "https://api.overturemapsapi.com";
const HEADERS = { "x-api-key": "YOUR_API_KEY" };

export async function fetchAll<T>(path: string, params: Record<string, string>): Promise<T[]> {
  const results: T[] = [];
  let url: string | null = `${path}?${new URLSearchParams({ ...params, limit: "25000", page: "0" })}`;
  while (url) {
    const res = await fetch(`${API}${url}`, { headers: HEADERS });
    if (!res.ok) throw new Error(`Request failed: ${res.status} ${await res.text()}`);
    results.push(...((await res.json()) as T[]));
    url = res.headers.get("Link")?.match(/<([^>]+)>;\s*rel="next"/)?.[1] ?? null;
  }
  return results;
}
```

Use `Pagination-Limit` rather than the `limit` you sent to work out the page count: on the Free plan it reports the 100 actually used.

If a page comes back `429`, see [Retrying a 429](./limits#retrying-a-429).

## Guarantees

- **Stable, non-overlapping pages.** Results are always in the same order (by distance, with the ID as a tiebreaker, for lat/lng queries, and by ID otherwise), so paging never repeats or skips a result.
- **Counts are totals.** `Pagination-Count` covers every page, so you can show a result count or page controls without fetching everything.
- **Without `page`, nothing changes.** A request with no `page` returns the first page, as it always has.

## Whole cities and regions

For more than a few hundred thousand results, or data you want in a file, create an export from your [account](https://app.overturemapsapi.com/exports) instead of paging. For bulk delivery beyond that, [get in touch](./support).
