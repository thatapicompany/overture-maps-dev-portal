---
title: "Holiday hackathon: build something on Overture Maps over the break, 25% off for three months"
description: "Until 12 January 2027, the code HOLIDAYHACK takes 25% off Premium or Growth for your first three months. Here's how to use it, ten things you could build on the Overture Maps API in a few quiet days, and a free month for anyone who ships something and shows us."
authors: [adenforshaw]
tags: [hackathon, places, endpoints]
image: /img/blog/holiday-hackathon/hero.jpg
---

For a lot of us, the days between Christmas and the new year are the quietest of the year, and the best time to build the side project you keep putting off. So we're running a holiday hackathon. There's no entry form and no judging panel. Pick an idea, build it on the Overture Maps API, and if you'd like a commercial licence or more requests while you do, take 25% off for your first three months.

![A laptop on a desk by a window showing a dark city map with glowing blue points and building footprints beside a code editor, with fairy lights, a mug, pine sprigs, a wrapped present and a paper sketch of an app](/img/blog/holiday-hackathon/hero.jpg)

<!--truncate-->

:::note
The HOLIDAYHACK code closed at the end of 12 January 2027. Discounts already applied run their full three months, and the ideas below still stand.
:::

## The offer

Until 12 January 2027, enter **HOLIDAYHACK** at checkout for 25% off Premium or Growth for your first three monthly payments:

| Plan | Usual price | With HOLIDAYHACK, months 1 to 3 | Requests a month |
| --- | --- | --- | --- |
| Premium | $25 | $18.75 | 1,000 |
| Growth | $50 | $37.50 | 4,000 |

After three months the plan carries on at the usual price, and you can change or cancel it from the Plan page whenever you like.

To use it:

1. Sign in, or create a free account, at [app.overturemapsapi.com](https://app.overturemapsapi.com).
2. Open **Plan** and choose Premium or Growth.
3. On the checkout page, choose **Add promotion code** and enter `HOLIDAYHACK`.

You don't need a paid plan to start. The Free plan reaches every endpoint, with 100 requests a month and up to 100 results a request, which is plenty for a prototype. A paid plan adds the commercial licence, country-level place queries, pages of up to 25,000 results and more requests. Full details are on the [pricing page](/pricing).

## Ten things to build in a few days

Each of these has a guide or a post with working code to start from.

1. **A "what's near me" screen for your app.** Read the user's position and list the cafes, chemists or petrol stations around them, nearest first. [Build a what's-near-me feature](/docs/guides/build-a-whats-near-me-feature).
2. **A search box that finds places as people type.** `name_prefix` matches the start of a place name or any word in it. [Type-ahead place search](/blog/2026/10/31/type-ahead-place-search-name-prefix).
3. **An "open now" filter.** Show only the places that are open at the time someone is looking. [Opening hours on Overture places](/blog/2026/11/27/opening-hours-on-overture-places).
4. **A map that leaves out closed businesses.** [Hiding closed places with operating status](/blog/2026/12/07/hiding-closed-places-with-operating-status).
5. **A game set in a real town.** Buildings, streets, water and parks for any area, in four calls. [The zombie game write-up](/blog/2026/12/05/zombies-arent-real-built-on-overture-maps) has TypeScript to copy.
6. **A geofence that knows which suburb, county or country a point is in.** [Geofence places with Overture boundaries](/docs/guides/geofence-places-with-overture-boundaries).
7. **A store locator for a chain.** [Map every location of a retail chain](/docs/guides/map-every-location-of-a-retail-chain), then [compare competing chains in an area](/docs/guides/compare-competing-chains-in-an-area).
8. **A neighbourhood profile.** Count the kinds of places around an address, food, shopping, health, services, and compare two areas side by side. [Profile a neighbourhood](/docs/guides/profile-a-neighbourhood).
9. **A bridge to the IDs your app already uses.** [Join Overture places to Google place IDs](/blog/2026/11/05/join-overture-places-to-google-place-ids).
10. **A no-code pipeline.** Send places to a spreadsheet on a schedule. [Send Overture places to Google Sheets with n8n](/docs/guides/send-overture-places-to-google-sheets-with-n8n).

If you build with an AI assistant, the **Use with AI** page in your account shows how to connect it to the API, and every docs page is available as markdown for it to read (add `.md` to the URL, or start from [llms.txt](/llms.txt)).

## Show us what you made

Ship something before 31 January 2027 and show us, in our [Discord](https://discord.com/invite/SRaRFcQ7Yw) or by email to support@overturemapsapi.com, and we'll give you a free month: a month off your plan if you're on Premium or Growth, or a month of Premium if you're on Free. It doesn't have to be finished or polished. A working demo, a repo or a screenshot with a sentence about it is enough. With your permission, we'd love to feature the best ones here on the blog.

## The small print

The code works for new Premium and Growth subscriptions started from the Plan page until the end of 12 January 2027 (UTC). It doesn't apply to Scale or to one-off list purchases, and one code applies per checkout. Prices are in US dollars, plus any tax that applies where you are.

Happy building, and happy holidays.
