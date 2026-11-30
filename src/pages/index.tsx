import {useEffect, useState} from 'react';
import clsx from 'clsx';
import Link from '@docusaurus/Link';
import Head from '@docusaurus/Head';
import Layout from '@theme/Layout';
import HomepageFeatures from '@site/src/components/HomepageFeatures';
import ListPicker from '@site/src/components/ListPage/Picker';
import Heading from '@theme/Heading';

import styles from './index.module.css';

// Keyword-rich homepage title that keeps "OpenSource" leading (the framing
// that lets us use the Overture name on the domain), plus the terms people
// actually search for ("overture maps", "places", "api").
const HOMEPAGE_TITLE =
  'OpenSource Overture Maps API — Places, Buildings & Address Data via REST';

// Structured data helps Google understand the site as a software product and
// entity, and can enable richer search results.
const STRUCTURED_DATA = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'WebSite',
      name: 'OpenSource Overture Maps API',
      url: 'https://www.overturemapsapi.com/',
    },
    {
      '@type': 'Organization',
      name: 'ThatAPICompany',
      url: 'https://thatapicompany.com/',
      sameAs: ['https://github.com/thatapicompany/overture-maps-api'],
    },
    {
      '@type': 'SoftwareApplication',
      name: 'OpenSource Overture Maps API',
      applicationCategory: 'DeveloperApplication',
      operatingSystem: 'Any',
      url: 'https://www.overturemapsapi.com/',
      description:
        'A hosted, open-source REST API for Overture Maps data — query billions of places, buildings, addresses and administrative divisions with a simple API key.',
      offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
    },
  ],
};

function HomepageHeader() {
  return (
    <header className={clsx('hero hero--primary', styles.heroBanner)}>
      <div className="container">
        <Heading as="h1" className={clsx('hero__title', styles.heroTitle)}>
          Overture Maps data, ready to query
        </Heading>
        <p className={clsx('hero__subtitle', styles.heroSubtitle)}>
          Places, buildings, addresses and boundaries from the Overture Maps
          Foundation&apos;s open data, searched by location, name or category
          through one hosted API. Independent and open source, from
          ThatAPICompany.
        </p>
        <div className={styles.buttons}>
          <Link
            className={clsx('button button--lg', styles.ctaPrimary)}
            href="https://app.overturemapsapi.com">
            Get a free API key
          </Link>
          <Link className={clsx('button button--lg', styles.ctaSecondary)} to="/explorer">
            Try the Explorer
          </Link>
          <Link className={clsx('button button--lg', styles.ctaSecondary)} to="/docs/category/guides">
            Browse the guides
          </Link>
        </div>
        <p className={styles.licenceLine}>
          Free for non-commercial projects. Commercial use of the API needs
          a <Link to="/pricing">paid plan</Link>, from $25 a month. The data
          stays open: whatever you retrieve is yours to keep
          under <Link to="/terms#data-licences">Overture&apos;s licences</Link>,
          on any plan.
        </p>
      </div>
    </header>
  );
}

// Stills of the three most-used Explorer views, shown in turn. A live,
// embedded Explorer can replace this later.
const EXPLORER_VIEWS = [
  {
    key: 'places',
    label: 'Places',
    caption: 'Search by category, brand or name around any point, with the API call shown above the map.',
    alt: 'Pharmacies in Lower Manhattan in the Overture Maps API Explorer, with the API call shown above the map',
  },
  {
    key: 'brands',
    label: 'Brands',
    caption: 'See the chains near any point. We match Overture places to Wikidata and add each brand\'s logo, website and parent company.',
    alt: 'Brands near Lower Manhattan in the Overture Maps API Explorer, listed with their logos and websites and mapped',
  },
  {
    key: 'buildings',
    label: 'Buildings',
    caption: 'Building footprints in 3D, extruded by height or floor count.',
    alt: 'Overture building footprints in Lower Manhattan, shown in 3D by height in the Overture Maps API Explorer',
  },
];

const ROTATE_MS = 5000;

function ExplorerPreview() {
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const [stopped, setStopped] = useState(false);

  useEffect(() => {
    // No movement for people who have asked for less of it.
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) setStopped(true);
  }, []);

  useEffect(() => {
    if (paused || stopped) return undefined;
    const timer = window.setInterval(
      () => setActive((i) => (i + 1) % EXPLORER_VIEWS.length),
      ROTATE_MS,
    );
    return () => window.clearInterval(timer);
  }, [paused, stopped]);

  const choose = (i: number) => {
    setActive(i);
    setStopped(true);
  };

  return (
    <section className={styles.explorer}>
      <div className="container">
        <Heading as="h2" className={styles.explorerTitle}>
          See the data before you sign up
        </Heading>
        <p className={styles.explorerText}>
          The Explorer puts Overture places, brands, buildings and boundaries
          on a live map, and shows the API call behind every view.
        </p>
        <div className={styles.explorerTabs} role="tablist" aria-label="Explorer views">
          {EXPLORER_VIEWS.map((view, i) => (
            <button
              key={view.key}
              type="button"
              role="tab"
              aria-selected={i === active}
              className={clsx(styles.explorerTab, i === active && styles.explorerTabActive)}
              onClick={() => choose(i)}>
              {view.label}
            </button>
          ))}
        </div>
        <div
          className={styles.explorerFrame}
          onMouseEnter={() => setPaused(true)}
          onMouseLeave={() => setPaused(false)}
          onFocus={() => setPaused(true)}
          onBlur={() => setPaused(false)}>
          <Link to="/explorer" className={styles.explorerShot} aria-label="Open the Explorer">
            {EXPLORER_VIEWS.map((view, i) => (
              <img
                key={view.key}
                src={`/img/explorer-${view.key}.webp`}
                srcSet={`/img/explorer-${view.key}.webp 1440w, /img/explorer-${view.key}@2x.webp 2880w`}
                sizes="(max-width: 1200px) 100vw, 1140px"
                width={1440}
                height={805}
                loading={i === 0 ? 'eager' : 'lazy'}
                alt={view.alt}
                aria-hidden={i !== active}
                className={clsx(styles.explorerImage, i === active && styles.explorerImageActive)}
              />
            ))}
          </Link>
        </div>
        <p className={styles.explorerCaption} aria-live="polite">
          {EXPLORER_VIEWS[active].caption}
        </p>
        <div className={styles.explorerButton}>
          <Link className="button button--primary button--lg" to="/explorer">
            Open the Explorer
          </Link>
        </div>
      </div>
    </section>
  );
}

// Three guides to show what people build with the API. The full list lives
// on the Guides page, which updates itself from the docs sidebar.
const FEATURED_GUIDES = [
  {
    to: '/docs/guides/build-a-whats-near-me-feature',
    title: 'Build a "what\'s near me" feature',
    text: 'A nearby places feed with category chips and walking distances, around Bondi Beach.',
    image: '/img/guides/whats-near-me-bondi.png',
  },
  {
    to: '/docs/guides/export-overture-places-to-geojson-and-csv',
    title: 'Export places to GeoJSON and CSV',
    text: 'Get Overture places into QGIS, a spreadsheet or a web map without DuckDB.',
    image: '/img/guides/export-overture-places-to-geojson-and-csv.png',
  },
  {
    to: '/docs/guides/profile-a-neighbourhood',
    title: 'Profile a neighbourhood',
    text: 'The category mix of any area in one request, compared across two London districts.',
    image: '/img/guides/profile-a-neighbourhood.png',
  },
];

function GuidesSection() {
  return (
    <section className={styles.guides}>
      <div className="container">
        <Heading as="h2" className={styles.explorerTitle}>
          Guides with code you can run
        </Heading>
        <p className={styles.explorerText}>
          Step-by-step builds using the demo key, so every request works before you sign up.
        </p>
        <div className={styles.guideGrid}>
          {FEATURED_GUIDES.map((guide) => (
            <Link key={guide.to} to={guide.to} className={styles.guideCard}>
              <img src={guide.image} alt="" loading="lazy" className={styles.guideImage} />
              <span className={styles.guideBody}>
                <strong>{guide.title}</strong>
                <span>{guide.text}</span>
              </span>
            </Link>
          ))}
        </div>
        <p>
          <Link to="/docs/category/guides">See all guides</Link>
        </p>
      </div>
    </section>
  );
}

// For people who want the data as a file: choose a kind of business and a
// country, see how many Overture has, and carry the choice into the account
// app's export form.
function ListSection() {
  return (
    <section className={styles.lists}>
      <div className="container">
        <Heading as="h2" className={styles.explorerTitle}>
          Need a list, not an API?
        </Heading>
        <p className={styles.explorerText}>
          Download every business of one kind in a country as a CSV, with addresses, phone numbers
          and websites. Check the count and a sample before you download.
        </p>
        <ListPicker />
        <p>
          <Link to="/business-listings-api">How business lists work</Link>
        </p>
      </div>
    </section>
  );
}

export default function Home(): JSX.Element {
  return (
    <Layout
      title={HOMEPAGE_TITLE}
      description="Query Overture Maps places, buildings, addresses and boundaries with one API key, or download business lists as CSV. Free key, no card. Open source, and the data is yours to keep.">
      <Head>
        <title>{HOMEPAGE_TITLE}</title>
        <script type="application/ld+json">{JSON.stringify(STRUCTURED_DATA)}</script>
      </Head>
      <HomepageHeader />
      <main>
        <ExplorerPreview />
        <GuidesSection />
        <ListSection />
        <div className="container" style={{ textAlign: 'center', marginTop: '20px' }}>
          <a href="https://overturemaps.org" target="_blank" rel="noopener noreferrer">
            Find out more about the Overture Maps Foundation here...
          </a>
        </div>
        <HomepageFeatures />
      </main>
    </Layout>
  );
}
