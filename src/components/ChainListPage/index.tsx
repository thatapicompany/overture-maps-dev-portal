import Link from '@docusaurus/Link';
import Head from '@docusaurus/Head';
import useBaseUrl from '@docusaurus/useBaseUrl';
import Layout from '@theme/Layout';
import Heading from '@theme/Heading';

import {APP_URL} from '@site/src/data/category-lists';
import {CHAIN_LIST_USD, LINK_DAYS, type Chain} from '@site/src/data/chain-lists';
import styles from './styles.module.css';

const SITE = 'https://www.overturemapsapi.com';
const number = (n: number) => new Intl.NumberFormat('en-GB').format(n);
const day = (iso: string, options: Intl.DateTimeFormatOptions) =>
  new Intl.DateTimeFormat('en-GB', {...options, timeZone: 'UTC'}).format(new Date(`${iso}T00:00:00Z`));
/** 100% only when every row has it. */
const share = (part: number) => (part >= 1 ? '100%' : part > 0.99 ? '99%' : `${Math.round(part * 100)}%`);

const COLUMNS: [string, string][] = [
  ['street', 'Street address'],
  ['zip', 'ZIP code'],
  ['latitude', 'Latitude and longitude'],
  ['phone', 'Phone number'],
  ['opening_hours', 'Opening hours'],
  ['store_number', 'Store number'],
  ['store_page', "Link to the location's own page"],
  ['overture_id', 'Overture place ID'],
];

/** One chain's US locations: what the file holds, a preview, and a card to buy it with no account. */
export default function ChainListPage({chain}: {chain: Chain}): JSX.Element {
  const {name, slug, stores, filled, states} = chain;
  const logo = useBaseUrl(`/img/chains/${chain.logo}`);
  const has = (column: string, least = 0.5) => (filled[column] ?? 0) >= least;
  const extras = [has('phone') && 'phone numbers', has('opening_hours') && 'opening hours', has('store_number') && 'store numbers'].filter(Boolean) as string[];
  const extrasText = extras.length > 1 ? `${extras.slice(0, -1).join(', ')} and ${extras.at(-1)}` : extras[0];
  const withText = extrasText ? `, with addresses, coordinates, ${extrasText}` : ', with addresses and coordinates';
  const title = `${name} locations in the US: a list of ${number(stores)}, for Excel or CSV`;
  const description = `Download ${number(stores)} ${name} locations in the United States${withText}. US$${CHAIN_LIST_USD}, one payment, no account. Free sample. Data from ${day(chain.checked, {month: 'long', year: 'numeric'})}.`;
  const url = `${SITE}/lists/chains/${slug}`;
  const structured = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Product',
        name: `List of ${name} locations in the United States`,
        description,
        url,
        category: 'Business location data',
        offers: {
          '@type': 'Offer',
          price: CHAIN_LIST_USD,
          priceCurrency: 'USD',
          availability: 'https://schema.org/InStock',
          url,
          seller: {'@type': 'Organization', name: 'Overture Maps API', url: SITE},
        },
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          {'@type': 'ListItem', position: 1, name: 'Business lists', item: `${SITE}/business-listings-api`},
          {'@type': 'ListItem', position: 2, name: 'US chains', item: `${SITE}/lists/chains`},
          {'@type': 'ListItem', position: 3, name, item: url},
        ],
      },
    ],
  };
  const shown = COLUMNS.filter(([column]) => (filled[column] ?? 0) > 0);
  const missing = COLUMNS.filter(([column]) => !((filled[column] ?? 0) > 0)).map(([, label]) => label.toLowerCase());

  return (
    <Layout title={title} description={description}>
      <Head>
        <script type="application/ld+json">{JSON.stringify(structured)}</script>
      </Head>
      <main className={styles.page}>
        <div className="container">
          <p className={styles.crumb}>
            <Link to="/business-listings-api">Business lists</Link> / <Link to="/lists/chains">US chains</Link> / {name}
          </p>

          <div className={styles.top}>
            <div className={styles.intro}>
              <div className={styles.heading}>
                {chain.logo && (
                  <span className={styles.logo}>
                    <img src={logo} alt={`${name} logo`} />
                  </span>
                )}
                <Heading as="h1">{name} locations in the United States</Heading>
              </div>
              <p className={styles.lead}>
                {number(stores)} {name} {chain.what.startsWith('Supercenters') ? 'stores' : 'locations'} in one file, one row each
                {withText}. It opens in Excel or Google Sheets. You don&apos;t need an account or any code.
              </p>
              <dl className={styles.stats}>
                <div>
                  <dt>Locations</dt>
                  <dd>{number(stores)}</dd>
                </div>
                <div>
                  <dt>{states.some((s) => s.code === 'DC') ? 'States and DC' : 'States'}</dt>
                  <dd>{states.length}</dd>
                </div>
                <div>
                  <dt>Data from</dt>
                  <dd>{day(chain.checked, {month: 'short', year: 'numeric'})}</dd>
                </div>
              </dl>
            </div>

            <aside className={styles.buy} aria-label="Buy this list">
              <p className={styles.price}>US${CHAIN_LIST_USD}</p>
              <p className={styles.once}>One payment for the whole list</p>
              <form method="post" action={`${APP_URL}/lists/${slug}/buy`}>
                <button type="submit" className="button button--primary button--lg button--block">
                  Buy and download
                </button>
              </form>
              <a className="button button--outline button--primary button--block" href={`${APP_URL}/lists/${slug}/sample`} rel="nofollow">
                Free sample ({chain.sample_rows} rows)
              </a>
              <ul>
                <li>Excel and CSV, {number(stores)} rows</li>
                <li>Download straight after you pay by card</li>
                <li>The link is emailed to you and works for {LINK_DAYS} days</li>
                <li>Something wrong with it? We fix it or refund you</li>
              </ul>
            </aside>
          </div>

          <Heading as="h2" id="sample">What the rows look like</Heading>
          <p>Real rows from the file. The free sample has {chain.sample_rows} of them, spread across the country, with every column.</p>
          <div className={styles.scroll} tabIndex={0} role="region" aria-label={`Sample rows from the ${name} list`}>
            <table className={styles.rows}>
              <thead>
                <tr>
                  {has('store_number') && <th scope="col">Store no.</th>}
                  <th scope="col">Address</th>
                  <th scope="col">City</th>
                  <th scope="col">State</th>
                  <th scope="col">ZIP</th>
                  {has('phone') && <th scope="col">Phone</th>}
                  {has('opening_hours') && <th scope="col">Opening hours</th>}
                </tr>
              </thead>
              <tbody>
                {chain.preview.map((row, i) => (
                  <tr key={i}>
                    {has('store_number') && <td>{row.store_number}</td>}
                    <td>{row.street}</td>
                    <td>{row.city}</td>
                    <td>{row.state}</td>
                    <td>{row.zip}</td>
                    {has('phone') && <td className={styles.nowrap}>{row.phone}</td>}
                    {has('opening_hours') && <td>{row.opening_hours}</td>}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className={styles.pair}>
            <div>
              <Heading as="h2">How complete it is</Heading>
              <table className={styles.table}>
                <thead>
                  <tr>
                    <th scope="col">Column</th>
                    <th scope="col">Rows with it</th>
                  </tr>
                </thead>
                <tbody>
                  {shown.map(([column, label]) => (
                    <tr key={column}>
                      <td>{label}</td>
                      <td>{share(filled[column])}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {missing.length > 0 && <p className={styles.note}>Not available for {name}: {missing.join(', ')}.</p>}
            </div>
            <div>
              <Heading as="h2">How we checked the count</Heading>
              <p>
                We compare each list with a store count published elsewhere, and only sell it when the two are within 10%. For {name} that
                count is {number(chain.published)} ({chain.published_source}). This list has {number(stores)}, which
                is {Math.round((stores / chain.published) * 100)}% of it.
              </p>
              <p>
                The two never match exactly. Stores open and close, counts are taken on different dates, and some include kinds of location that
                others leave out.
              </p>
            </div>
          </div>

          <Heading as="h2">{name} locations by state</Heading>
          <p>
            {name} runs {chain.what}. {states[0].name} has the most in this list, with {number(states[0].stores)}
            {states[1] ? `, then ${states[1].name} with ${number(states[1].stores)}` : ''}.
          </p>
          <ul className={styles.states}>
            {states.map((state) => (
              <li key={state.code}>
                <span>{state.name}</span>
                <span>{number(state.stores)}</span>
              </li>
            ))}
          </ul>

          <Heading as="h2">Before you buy</Heading>
          <div className={styles.questions}>
            <Heading as="h3">Where does the data come from?</Heading>
            <p>
              From {name}&apos;s public store finder, collected by the open <Link href="https://www.alltheplaces.xyz/">All The Places</Link>{' '}
              project. We match each location to <Link to="/docs/what-is-overture-maps">Overture Maps</Link>, which adds its place ID and fills in
              phone numbers and addresses the store finder leaves out.{chain.added ? ` ${chain.added}` : ''}
            </p>
            <Heading as="h3">How fresh is it?</Heading>
            <p>
              This version uses store finder data from the week of {day(chain.checked, {day: 'numeric', month: 'long', year: 'numeric'})}. We rebuild
              the lists every month, and your link gives you the newest version for {LINK_DAYS} days.
              {has('opening_hours') && ' Opening hours are as the store finder showed them that week, so around a public holiday they can be the holiday hours.'}
            </p>
            <Heading as="h3">What can I do with it?</Heading>
            <p>
              Keep it and use it in your business: maps, territory planning, site research, market analysis. The data is open and carries{' '}
              <Link to="/terms#data-licences">open licences</Link> that allow commercial use. We add no restrictions of our own.
            </p>
            <Heading as="h3">Need it every month, or in your own software?</Heading>
            <p>
              The <Link to="/docs/guides/map-every-location-of-a-retail-chain">API</Link> finds locations by brand anywhere in the world. There is a free
              plan, and <Link to="/pricing">Premium</Link> is US$25 a month.
            </p>
            <Heading as="h3">Want a different chain or country?</Heading>
            <p>
              Email <a href="mailto:support@overturemapsapi.com">support@overturemapsapi.com</a> and we&apos;ll tell you whether we can build it.
            </p>
          </div>

          <Heading as="h2">More US chains</Heading>
          <ul className={styles.more}>
            {chain.more.map((other) => (
              <li key={other.slug}>
                <Link to={`/lists/chains/${other.slug}`}>{other.name}</Link>
                <span>{number(other.stores)}</span>
              </li>
            ))}
          </ul>
          <p>
            <Link to="/lists/chains">See all the chains</Link>
          </p>

          <p className={styles.legal}>
            We are not affiliated with or endorsed by {name}. Its name{chain.logo ? ' and logo belong' : ' belongs'} to its owner and{' '}
            {chain.logo ? 'are' : 'is'} shown only to say which locations the list covers.
          </p>
        </div>
      </main>
    </Layout>
  );
}
