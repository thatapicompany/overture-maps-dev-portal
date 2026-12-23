import Link from '@docusaurus/Link';
import Head from '@docusaurus/Head';
import useBaseUrl from '@docusaurus/useBaseUrl';
import Layout from '@theme/Layout';
import Heading from '@theme/Heading';

import {CHAIN_LIST_USD, LINK_DAYS, type ChainBrief} from '@site/src/data/chain-lists';
import styles from './styles.module.css';

const number = (n: number) => new Intl.NumberFormat('en-GB').format(n);
const GROUPS: [string, string][] = [
  ['Groceries', 'Supermarkets and warehouse clubs'],
  ['Shops', 'Shops and pharmacies'],
  ['Restaurants', 'Restaurants and coffee shops'],
];

/** All the chain lists on sale. */
export default function ChainIndex({chains}: {chains: ChainBrief[]}): JSX.Element {
  const logos = useBaseUrl('/img/chains/');
  const title = `Store location lists for ${chains.length} US chains, for Excel or CSV`;
  const description = `Download the US locations of Walmart, Starbucks, McDonald's, Target and ${chains.length - 4} more chains, with addresses, coordinates and, for most, phone numbers and opening hours. US$${CHAIN_LIST_USD} a list, no account needed.`;
  const structured = {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: title,
    itemListElement: chains.map((chain, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: `${chain.name} locations in the United States`,
      url: `https://www.overturemapsapi.com/lists/chains/${chain.slug}`,
    })),
  };
  return (
    <Layout title={title} description={description}>
      <Head>
        <script type="application/ld+json">{JSON.stringify(structured)}</script>
      </Head>
      <main className={styles.page}>
        <div className="container">
          <p className={styles.crumb}>
            <Link to="/business-listings-api">Business lists</Link> / US chains
          </p>
          <Heading as="h1">Store location lists for US chains</Heading>
          <p className={styles.lead}>
            The US locations of a chain in one file, one row each, with addresses and coordinates and, for most chains, phone numbers and opening
            hours. Each list is US${CHAIN_LIST_USD}, paid once. You don&apos;t need an account, and every list has a free sample.
          </p>
          {GROUPS.map(([group, heading]) => {
            const inGroup = chains.filter((chain) => chain.group === group);
            return inGroup.length === 0 ? null : (
              <section key={group}>
                <Heading as="h2">{heading}</Heading>
                <ul className={styles.cards}>
                  {inGroup.map((chain) => (
                    <li key={chain.slug}>
                      <Link to={`/lists/chains/${chain.slug}`}>
                        <span className={styles.cardLogo}>
                          {chain.logo ? <img src={`${logos}${chain.logo}`} alt="" loading="lazy" /> : <span aria-hidden="true">{chain.name}</span>}
                        </span>
                        <strong>{chain.name}</strong>
                        <span className={styles.count}>{number(chain.stores)} locations</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </section>
            );
          })}

          <Heading as="h2">How the lists are made</Heading>
          <p>
            Each one starts from the chain&apos;s own public store finder, collected by the open{' '}
            <Link href="https://www.alltheplaces.xyz/">All The Places</Link> project, and is matched to Overture Maps for place IDs and missing phone
            numbers. We only sell a list whose count is within 10% of a store count published elsewhere, and its page shows both numbers. We rebuild
            the lists every month, and your download link gives you the newest version for {LINK_DAYS} days.
          </p>

          <Heading as="h2">Looking for something else?</Heading>
          <p>
            For every business of a kind in a country, such as car dealers or vets, see{' '}
            <Link to="/business-listings-api">business lists by category</Link>. If the chain you want isn&apos;t here, email{' '}
            <a href="mailto:support@overturemapsapi.com">support@overturemapsapi.com</a> and we&apos;ll tell you whether we can build it.
          </p>

          <p className={styles.legal}>
            We are not affiliated with or endorsed by any of these chains. Their names and logos belong to their owners and are shown only to say
            which locations each list covers.
          </p>
        </div>
      </main>
    </Layout>
  );
}
