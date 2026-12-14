---
title: "Overture Maps data: download the GeoParquet files or use an API?"
description: "When to download Overture's GeoParquet releases and query them yourself with DuckDB, Athena or BigQuery, and when a hosted API, or a ready-made CSV, gets you the same places with less work."
---

# Overture Maps data: download the files, or use an API?

The Overture Maps Foundation publishes its whole dataset free, as GeoParquet files on Amazon S3 and Microsoft Azure, with copies on BigQuery, Databricks and Snowflake ([about Overture](/docs/what-is-overture-maps)). This API serves the same data over REST. Both are good choices for different jobs. This page helps you pick.

## Download the files when

- **You analyse a whole theme or country at once**: every building in a country, every road segment, national statistics. Running your own SQL over the full release is the most direct way.
- **You need columns or themes this API doesn't serve**, or Overture's raw schema exactly as published.
- **You already run DuckDB, Athena, BigQuery or Spark**, and someone on the team will pick up each monthly release, check the [release notes](https://docs.overturemaps.org/blog/) and re-import.
- **You want no supplier at all.** The files are free to download; you pay only for your own storage and compute.

Overture's own quick start covers its Python CLI and DuckDB ([Overture documentation](https://docs.overturemaps.org/)).

## Use the API when

- **You query by place, not by file**: what's near a point, every location of a brand, a business looked up by its [name](/docs/guides/match-a-business-by-name). One request, no spatial SQL, no files measured in gigabytes.
- **The data goes straight into an app or an AI assistant.** Requests come back as JSON or GeoJSON, and the [MCP server](/docs/use-with-ai-tools) lets Claude, ChatGPT and Cursor search places directly.
- **You don't want to maintain a monthly import.** The API moves to each new Overture release, and the [changelog](/docs/changelog) says what changed for callers.
- **You want what we add on top of Overture**: brand logos, official websites and parent companies from Wikidata ([enriched data](/docs/enriched-data)), opening hours for about 1.8 million places, mostly chains ([opening hours](/docs/opening-hours)), and filters such as `has_contact` and `operating_status`.

## Just need a list?

If what you want is a spreadsheet of businesses rather than code, the account app turns a category and a country, a brand, or an area into a CSV. You see the count and a free sample first, then buy that one file, from US$9 up to US$19 by size, with no plan. Browse the [business lists](/business-listings-api), for example [home services](/lists/home-services) or [restaurants](/lists/restaurants), with counts by country.

## What stays the same

Either way the data is Overture's, under [Overture's open licences](/terms#data-licences). What you download through the API is yours to keep, on any plan, as it would be from the files. The API is also [open source](https://github.com/thatapicompany/overture-maps-api) and deploys to your own Google Cloud project if you'd rather run it yourself ([deploy to GCP](/docs/deploy-to-gcp)).

<p>
  <a class="button button--primary button--lg" href="https://app.overturemapsapi.com">Get a free API key</a>{' '}
  <a class="button button--secondary button--lg" href="/explorer">See the data first</a>
</p>
