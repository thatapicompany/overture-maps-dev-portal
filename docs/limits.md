---
sidebar_position: 4
title: Usage limits
description: Monthly request limits, the X-Quota headers, what counts as a request, and which queries need a paid plan on the hosted Overture Maps API.
---

# Usage limits

These limits apply to the hosted API at `api.overturemapsapi.com`. If you self-host, you set your own.

## Monthly requests

Every plan includes a monthly allowance of requests. Past the allowance your requests keep working, with an `X-Quota-Warning` header, until you reach the plan's refusal point: 200 on Free, and 20% over the allowance on paid plans, which is 1,200 on Premium, 4,800 on Growth and 12,000 on Scale. That margin is room to upgrade, not a second allowance. The paid-plan figures apply from 1 December 2026; until then they are 2,000, 6,000 and 20,000. At the limit the API returns `429` with `"error": "monthly_quota_exceeded"` and a `Retry-After` header, until 00:00 UTC on the 1st of next month. Each plan's allowance is on the [pricing page](/pricing), and your own numbers are in the headers below.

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

Only successful requests count. Errors (`4xx`/`5xx`), including validation errors, `403`s and `429`s, do not use up your allowance.

## Results per request

On the Free plan a request returns at most 100 results, whatever `limit` you send, on `/places`, `/places/buildings`, `/buildings`, `/addresses`, `/base` and `/transportation`. Page through more with `page`, one request per page: `Pagination-Count` is the total and `Pagination-Limit` the page size used. Responses where this applies carry an `X-Plan-Row-Limit` header. The lookup lists (`/places/categories`, `/places/brands`, `/places/countries`) and `/divisions` are not capped. Paid plans take `limit` up to 25,000.

## Per-minute rate limit

There is also a per-minute limit on each endpoint: 60 requests a minute on the Free plan and 120 on paid plans, counted per account. Every response carries `X-RateLimit-Limit`, `X-RateLimit-Remaining` and `X-RateLimit-Reset` (seconds until the window resets). Going over returns `429` with `"error": "rate_limited"` and a `Retry-After` header; wait that many seconds and retry. Like other errors, these `429`s do not use up your monthly allowance.

If you need a higher per-minute rate, [get in touch](/contact).

## Country-level place queries

A `/places` query with a `country` and no `lat`/`lng` reads a whole country, so it is a [paid-plan](/pricing) feature. On the Free plan, search by `lat`, `lng` and `radius` (up to 25 km); `country` still works as an extra filter alongside them. A Free key sending a country-level query gets a `403` with this explanation, and it does not count towards your allowance.

## The demo key

`DEMO-API-KEY` is for trying the API out. It covers lat/lng searches within 10 km of a few demo cities (New York, London, Paris and Bondi Beach), returns small pages, and does not support country-level queries. On `/divisions` it supports searches by `name` without geometry, or by `lat`/`lng` near a demo city. [Sign up](https://app.overturemapsapi.com) for a free key to search anywhere.
