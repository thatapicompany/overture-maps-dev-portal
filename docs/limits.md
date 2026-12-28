---
sidebar_position: 4
title: Usage limits
description: Monthly request limits, the X-Quota headers, what counts as a request, and which queries need a paid plan on the hosted Overture Maps API.
---

# Usage limits

These limits apply to the hosted API at `api.overturemapsapi.com`. If you self-host, you set your own.

## Monthly requests

Every plan includes a monthly allowance of requests. Past the allowance your requests keep working, with an `X-Quota-Warning` header, until you reach the plan's refusal point: 200 on Free, and 20% over the allowance on paid plans, which is 1,200 on Premium, 4,800 on Growth and 12,000 on Scale. That margin is room to upgrade, not a second allowance. At the limit the API returns `429` with `"error": "monthly_quota_exceeded"` and a `Retry-After` header, until 00:00 UTC on the 1st of next month. Each plan's allowance is on the [pricing page](/pricing), and your own numbers are in the headers below.

Every response to a key with a monthly limit carries (the demo key has none):

| Header | Meaning |
|---|---|
| `X-Quota-Plan` | Your plan |
| `X-Quota-Limit` | Monthly allowance |
| `X-Quota-Hard-Limit` | The point where requests are refused |
| `X-Quota-Used` | Requests counted so far this month |
| `X-Quota-Remaining` | Requests left before the allowance |
| `X-Quota-Reset` | When the count resets (Unix seconds, UTC) |
| `X-Quota-Warning` | Present once you are past the allowance |

The headers are exposed via CORS, so browser code can read them.

Only successful requests count. Errors (`4xx`/`5xx`), including validation errors, `403`s and `429`s, do not use up your allowance. Every page of a paged result is a request, so to fetch a whole area ask for large pages: see [Pagination](./pagination). A request counts each time you send it, so asking for the same thing again counts again, and so does a `304 Not Modified`: see [Cache what you fetch](#cache-what-you-fetch).

## Results per request

On the Free plan a request returns at most 100 results, whatever `limit` you send, on `/places`, `/places/buildings`, `/buildings`, `/addresses`, `/base` and `/transportation`. Page through more with `page`, one request per page: `Pagination-Count` is the total and `Pagination-Limit` the page size used. Responses where this applies carry an `X-Plan-Row-Limit` header. The lookup lists (`/places/categories`, `/places/brands`, `/places/countries`) and `/divisions` are not capped. Paid plans take `limit` up to 25,000.

## Per-minute rate limit

There is also a per-minute limit on each endpoint: 60 requests a minute on the Free plan and 120 on paid plans, counted per account. Every response carries `X-RateLimit-Limit`, `X-RateLimit-Remaining` and `X-RateLimit-Reset` (seconds until the window resets). Going over returns `429` with `"error": "rate_limited"` and a `Retry-After` header; wait that many seconds and retry. Like other errors, these `429`s do not use up your monthly allowance.

If you need a higher per-minute rate, [get in touch](/contact).

## Retrying a 429

A `429` comes with an `error` field saying which limit you hit, and a `Retry-After` header in seconds. Handle the two common ones differently:

- **`rate_limited`**: you went over the per-minute limit. Wait `Retry-After` seconds (under a minute) and retry the same request.
- **`monthly_quota_exceeded`**: you've used this month's requests. `Retry-After` runs to 00:00 UTC on the 1st, so stop the job instead of retrying. Retrying won't get through, and a script that keeps trying just fills its logs.
- **`country_level_daily_limit`**: an unusually large volume of country-level queries in a day. Wait `Retry-After` seconds, or search by `lat`, `lng` and `radius`, which this limit doesn't affect.

Three habits keep you clear of all of them: send requests a few at a time rather than all at once, ask for large pages ([Pagination](./pagination)), and keep results for an area instead of fetching them again, because Overture's data changes once a month.

Python:

```python
import time
import requests

API = "https://api.overturemapsapi.com"
HEADERS = {"x-api-key": "YOUR_API_KEY"}


class MonthlyLimitReached(Exception):
    pass


def get(path: str, params: dict, attempts: int = 5) -> requests.Response:
    for _ in range(attempts):
        resp = requests.get(f"{API}{path}", headers=HEADERS, params=params, timeout=120)
        if resp.status_code != 429:
            resp.raise_for_status()
            return resp
        error = resp.json().get("error")
        if error == "monthly_quota_exceeded":
            raise MonthlyLimitReached(resp.json()["message"])  # stop; it resets on the 1st
        time.sleep(int(resp.headers.get("Retry-After", "30")))
    raise RuntimeError(f"Still rate limited after {attempts} attempts")
```

TypeScript:

```typescript
const API = "https://api.overturemapsapi.com";
const HEADERS = { "x-api-key": "YOUR_API_KEY" };

export class MonthlyLimitReached extends Error {}

export async function get(path: string, params: Record<string, string>, attempts = 5): Promise<Response> {
  for (let i = 0; i < attempts; i++) {
    const res = await fetch(`${API}${path}?${new URLSearchParams(params)}`, { headers: HEADERS });
    if (res.status !== 429) {
      if (!res.ok) throw new Error(`Request failed: ${res.status} ${await res.text()}`);
      return res;
    }
    const body = await res.json();
    if (body.error === "monthly_quota_exceeded") throw new MonthlyLimitReached(body.message); // stop; it resets on the 1st
    const wait = Number(res.headers.get("Retry-After") ?? "30");
    await new Promise((resolve) => setTimeout(resolve, wait * 1000));
  }
  throw new Error(`Still rate limited after ${attempts} attempts`);
}
```

To slow down before you reach a limit, watch `X-RateLimit-Remaining` within the minute and `X-Quota-Remaining` across the month.

## Cache what you fetch

Overture publishes new data about once a month, so the same request returns the same answer until the next release. Every successful request counts towards your allowance, a repeat included, so keep what you fetch and reuse it instead of asking again. This matters most when your app looks something up each time a user opens a page, or when a job re-runs over the same list.

Key the cache on the full request: path plus parameters, in a fixed order. Round `lat` and `lng` to 5 decimal places (about a metre) first, so the same spot always makes the same request.

Python, a small cache on disk that keeps answers for 30 days:

```python
import hashlib
import json
import pathlib
import time

import requests

API = "https://api.overturemapsapi.com"
HEADERS = {"x-api-key": "YOUR_API_KEY"}
CACHE = pathlib.Path(".overture-cache")
MAX_AGE = 30 * 24 * 3600  # Overture releases new data about once a month


def get_cached(path: str, params: dict) -> dict | list:
    key = hashlib.sha256(f"{path}?{sorted(params.items())}".encode()).hexdigest()
    file = CACHE / f"{key}.json"
    if file.exists() and time.time() - file.stat().st_mtime < MAX_AGE:
        return json.loads(file.read_text())
    resp = requests.get(f"{API}{path}", headers=HEADERS, params=params, timeout=120)
    resp.raise_for_status()
    CACHE.mkdir(exist_ok=True)
    file.write_text(resp.text)
    return resp.json()


building = get_cached("/buildings", {"lat": round(51.5007123, 5), "lng": round(-0.1246018, 5), "radius": 150})
```

TypeScript, in memory for the life of the process (put the same idea in Redis or your database for a server that restarts):

```typescript
const API = "https://api.overturemapsapi.com";
const HEADERS = { "x-api-key": "YOUR_API_KEY" };
const cache = new Map<string, unknown>();

export async function getCached(path: string, params: Record<string, string>): Promise<unknown> {
  const url = `${API}${path}?${new URLSearchParams(Object.entries(params).sort())}`;
  if (cache.has(url)) return cache.get(url);
  const res = await fetch(url, { headers: HEADERS });
  if (!res.ok) throw new Error(`Request failed: ${res.status} ${await res.text()}`);
  const data = await res.json();
  cache.set(url, data);
  return data;
}
```

Responses also carry an `ETag`. Sending it back in `If-None-Match` gets a `304 Not Modified` with no body, which saves bandwidth but still counts as a request, so a cache that answers without calling the API is what saves your allowance.

## Country-level place queries

A `/places` query with a `country` and no `lat`/`lng` reads a whole country, so it is a [paid-plan](/pricing) feature. On the Free plan, search by `lat`, `lng` and `radius` (up to 25 km); `country` still works as an extra filter alongside them. A Free key sending a country-level query gets a `403` with this explanation, and it does not count towards your allowance.

## The demo key

`DEMO-API-KEY` is for trying the API out. It covers lat/lng searches within 10 km of a few demo cities (New York, London, Paris and Bondi Beach), returns at most 25 places a request, and does not support country-level queries. A `/places` search with it covers 2 km at most, whatever `radius` you send. On `/divisions` it supports searches by `name` without geometry, or by `lat`/`lng` near a demo city. [Sign up](https://app.overturemapsapi.com) for a free key to search anywhere.
