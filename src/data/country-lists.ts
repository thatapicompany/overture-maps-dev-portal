// Per-country detail for the /lists/<category>/<country> pages: the twenty
// countries with the most places under each list's taxonomy node, with
// contact coverage, the largest kinds of business and the towns with most
// places. Counted from Overture's public BigQuery table
// (bigquery-public-data.overture_maps.place) by the country, town and primary
// category of each place's first address, town names folded for case. Refresh
// with the category counts in category-lists.ts after each Overture release.

import data from './country-lists.json';

export const COUNTRY_COUNTED_ON = '13 December 2026';

export type CountryList = {
  /** ISO 3166-1 alpha-2. */
  country: string;
  /** English name, and the URL slug made from it. */
  name: string;
  slug: string;
  places: number;
  withPhone: number;
  withWebsite: number;
  withEmail: number;
  /** Largest primary categories: Overture category and places. */
  categories: [string, number][];
  /** Towns with the most places, as written in the addresses. */
  towns: [string, number][];
};

export const COUNTRY_LISTS = data as Record<string, CountryList[]>;

export function findCountryList(listSlug: string, country: string): CountryList | undefined {
  return COUNTRY_LISTS[listSlug]?.find((row) => row.country === country);
}
