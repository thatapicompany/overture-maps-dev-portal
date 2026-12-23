/** One payment per chain list. Keep in step with the chain list price in Stripe. */
export const CHAIN_LIST_USD = 29;
/** How long a buyer's download link works. The account app sets it. */
export const LINK_DAYS = 30;

export interface ChainBrief {
  slug: string;
  name: string;
  stores: number;
  group: string;
  logo: string | null;
}

export interface StoreRow {
  store_name: string | null;
  store_number: string | null;
  street: string | null;
  city: string | null;
  state: string;
  zip: string | null;
  phone: string | null;
  opening_hours: string | null;
}

export interface Chain extends Omit<ChainBrief, 'group'> {
  /** Date of the store finder data, YYYY-MM-DD. */
  checked: string;
  published: number;
  published_source: string;
  states: {code: string; name: string; stores: number}[];
  /** Share of rows that have each column. */
  filled: Record<string, number>;
  sample_rows: number;
  preview: StoreRow[];
  /** What kind of place it runs, as a plural noun. */
  what: string;
  /** Said about where the rows come from, when it is not only the store finder. */
  added?: string;
  more: ChainBrief[];
}
