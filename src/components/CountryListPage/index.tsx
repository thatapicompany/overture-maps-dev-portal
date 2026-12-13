import Link from '@docusaurus/Link';
import Head from '@docusaurus/Head';
import Layout from '@theme/Layout';
import Heading from '@theme/Heading';
import CodeBlock from '@theme/CodeBlock';

import {APP_URL, LIST_PRICES, MAX_FILE_ROWS, exportLink, findList} from '@site/src/data/category-lists';
import {COUNTRY_COUNTED_ON, COUNTRY_LISTS, findCountryList} from '@site/src/data/country-lists';
import styles from '../ListPage/styles.module.css';

const number = (n: number) => new Intl.NumberFormat('en-GB').format(n);
const percent = (part: number, whole: number) => `${Math.round((part / whole) * 100)}%`;
/** The name as it reads after "in": "the United States", "France". */
const inCountry = (code: string, name: string) => (['US', 'GB', 'NL', 'AE', 'PH'].includes(code) ? `the ${name}` : name);
const label = (category: string) => {
  const words = category.replace(/_/g, ' ');
  return words.charAt(0).toUpperCase() + words.slice(1);
};
/** The one-off price of a file this size, if one file can hold it. */
const priceFor = (rows: number) => LIST_PRICES.find((p) => rows <= p.rows);

/** One business list in one country: how many, how reachable, how to split it, and how to get it. */
export default function CountryListPage({list: listSlug, country}: {list: string; country: string}): JSX.Element {
  const list = findList(listSlug);
  const row = findCountryList(listSlug, country)!;
  const where = inCountry(row.country, row.name);
  const oneFile = row.places <= MAX_FILE_ROWS;
  const price = priceFor(row.places);
  const title = `${list.title} in ${where}: ${number(row.places)} places, as CSV or API`;
  const description = `A list of ${number(row.places)} ${list.plural} in ${where} from Overture Maps open data, ${percent(row.withPhone, row.places)} with a phone number and ${percent(row.withWebsite, row.places)} with a website. Download it as a CSV, from US$${LIST_PRICES[0].usd} a file, or query it through the API.`;
  const others = COUNTRY_LISTS[listSlug].filter((other) => other.country !== row.country);
  const structured = {
    '@context': 'https://schema.org',
    '@type': 'Dataset',
    name: `${list.title} in ${where} from Overture Maps`,
    description,
    url: `https://www.overturemapsapi.com/lists/${listSlug}/${row.slug}`,
    spatialCoverage: row.name,
    creator: {'@type': 'Organization', name: 'Overture Maps Foundation', url: 'https://overturemaps.org/'},
    isAccessibleForFree: true,
    license: 'https://docs.overturemaps.org/attribution/',
  };

  return (
    <Layout title={title} description={description}>
      <Head>
        <script type="application/ld+json">{JSON.stringify(structured)}</script>
      </Head>
      <main className={styles.page}>
        <div className="container">
          <p className={styles.crumb}>
            <Link to="/business-listings-api">Business lists</Link> /{' '}
            <Link to={`/lists/${listSlug}`}>{list.title}</Link> / {row.name}
          </p>
          <Heading as="h1">
            {list.title} in {where}: {number(row.places)} places
          </Heading>
          <p className={styles.lead}>
            Every {list.singular} in {where} that the Overture Maps Foundation&apos;s open places data
            knows of, with addresses and, for most, a phone number and a website. Download them as a CSV,
            or pull them into your own system through the API.
          </p>

          <div className={styles.stats}>
            <div>
              <strong>{number(row.places)}</strong>
              <span>places in {where}</span>
            </div>
            <div>
              <strong>{percent(row.withPhone, row.places)}</strong>
              <span>have a phone number</span>
            </div>
            <div>
              <strong>{percent(row.withWebsite, row.places)}</strong>
              <span>have a website</span>
            </div>
            <div>
              <strong>{percent(row.withEmail, row.places)}</strong>
              <span>have an email address</span>
            </div>
          </div>

          <div className={styles.actions}>
            <Link className="button button--primary button--lg" href={exportLink(list.exportCategories, row.country)}>
              Download a list for {where}
            </Link>
            <Link className="button button--secondary button--lg" to="/explorer">
              See them on a map
            </Link>
          </div>
          <p className={styles.note}>
            Creating an account is free and needs no card. You see the count and a free sample file before
            you pay for anything.
          </p>

          <div className={styles.prices} aria-label="List prices">
            {LIST_PRICES.map(({rows, usd}) => (
              <div key={rows}>
                <strong>US${usd}</strong>
                <span>up to {number(rows)} places</span>
              </div>
            ))}
          </div>
          <p className={styles.note}>
            One payment per file, no plan needed.{' '}
            {oneFile && price
              ? `All ${number(row.places)} fit in one file, which is US$${price.usd}.`
              : `One file holds up to ${number(MAX_FILE_ROWS)} places, so choose the kinds of business below, or an area round a town, to get the part you need.`}{' '}
            Buying lists every month, or need the API too? <Link to="/pricing">Premium</Link> is US$25 a month.
          </p>

          <Heading as="h2">By kind of business</Heading>
          <p>
            The largest categories among {list.plural} in {where}, by each place&apos;s main category.
            {oneFile ? '' : ' Each one you can download on its own.'}
          </p>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>Category</th>
                <th>Places</th>
                <th aria-label="Download" />
              </tr>
            </thead>
            <tbody>
              {row.categories.map(([category, count]) => (
                <tr key={category}>
                  <td>
                    {label(category)}
                    {category === list.taxonomy ? ' (no more specific category)' : ''} (<code>{category}</code>)
                  </td>
                  <td>{number(count)}</td>
                  <td>
                    <Link href={exportLink([category], row.country)}>
                      {count <= MAX_FILE_ROWS ? 'Get this list' : 'Get part of it'}
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {row.towns.length > 0 && (
            <>
              <Heading as="h2">Where they are</Heading>
              <p>
                The towns and cities with the most {list.plural} in Overture, as written in the
                addresses. To get one town, export the area round it (up to 25 km) in the account app.
              </p>
              <table className={styles.table}>
                <thead>
                  <tr>
                    <th>Town or city</th>
                    <th>Places</th>
                  </tr>
                </thead>
                <tbody>
                  {row.towns.map(([town, count]) => (
                    <tr key={town}>
                      <td>{town}</td>
                      <td>{number(count)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </>
          )}

          <Heading as="h2">What each row holds</Heading>
          <p>
            Name, category, street address, town, region, postcode, country, latitude and longitude, plus
            website, phone, email and social links where Overture has them. Chains also carry their brand,
            and often their opening hours. You can ask for only the places that have a phone number or a
            website. Open the{' '}
            <Link to="pathname:///samples/overture-places-sample-london-food-and-drink.csv">sample CSV</Link>{' '}
            to see the columns.
          </p>

          <Heading as="h2">With the API</Heading>
          <p>
            One request per page of results, with the total in the <code>Pagination-Count</code> header.
            Searching a whole country needs a <Link to="/pricing">paid plan</Link>; on the Free plan, search
            round a point with <code>lat</code>, <code>lng</code> and <code>radius</code>.
          </p>
          <CodeBlock language="bash">
            {`curl -i -H "x-api-key: YOUR-API-KEY" -G 'https://api.overturemapsapi.com/places' \\
  -d 'country=${row.country}' -d 'taxonomy=${list.taxonomy}' \\
  -d 'has_contact=phone' -d 'limit=1000' -d 'page=0'`}
          </CodeBlock>
          <p>
            The <Link to="/docs/guides/build-a-business-list-by-category">business list guide</Link> covers
            finding the right category, sizing a list and saving it to CSV. The{' '}
            <Link href={`${APP_URL}/exports`}>account app</Link> does the same without code.
          </p>

          <Heading as="h2">Where the numbers come from</Heading>
          <p>
            Places in Overture&apos;s public release whose category sits under <code>{list.taxonomy}</code>{' '}
            and whose first address is in {where}, counted on {COUNTRY_COUNTED_ON}. Overture publishes a new
            release every month, so expect the figures to move. Coverage varies by town, and each place
            carries a confidence score you can filter on with{' '}
            <Link to="/docs/guides/choose-a-min-confidence-for-overture-places">
              <code>min_confidence</code>
            </Link>
            . The data is open: what you download is yours to keep and use under{' '}
            <Link to="/terms#data-licences">Overture&apos;s licences</Link>.
          </p>

          <Heading as="h2">{list.title} in other countries</Heading>
          <ul className={styles.others}>
            {others.map((other) => (
              <li key={other.country}>
                <Link to={`/lists/${listSlug}/${other.slug}`}>{other.name}</Link> ({number(other.places)})
              </li>
            ))}
          </ul>
        </div>
      </main>
    </Layout>
  );
}
