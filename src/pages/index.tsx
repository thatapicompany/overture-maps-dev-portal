import {useEffect, useState} from 'react';
import clsx from 'clsx';
import Link from '@docusaurus/Link';
import Head from '@docusaurus/Head';
import Layout from '@theme/Layout';
import ListPicker from '@site/src/components/ListPage/Picker';
import Heading from '@theme/Heading';

import styles from './index.module.css';

const APP_URL = 'https://app.overturemapsapi.com';

// Keyword-rich homepage title that keeps "OpenSource" leading (the framing
// that lets us use the Overture name on the domain), plus the terms people
// search for ("overture maps", "places", "api").
const HOMEPAGE_TITLE =
  'OpenSource Overture Maps API: Places, Buildings and Address Data via REST';

const HOMEPAGE_DESCRIPTION =
  'Query Overture Maps places, buildings, addresses and boundaries with one API key: search by category, brand or name, or get the building at a coordinate. Business lists as CSV from $9. Free key, no card.';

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
        'A hosted, open-source REST API for Overture Maps data. Query places, buildings, addresses and administrative divisions with a simple API key.',
      offers: {'@type': 'Offer', price: '0', priceCurrency: 'USD'},
    },
  ],
};

type GtagWindow = Window & {gtag?: (...args: unknown[]) => void};

// Records which way in a visitor chose, so the API and list routes can be
// compared. Does nothing where analytics isn't loaded.
function track(choice: string) {
  if (typeof window === 'undefined') return;
  (window as GtagWindow).gtag?.('event', 'home_choice', {choice});
}

function HomepageHeader() {
  return (
    <header className={clsx('hero hero--primary', styles.heroBanner)}>
      <div className="container">
        <Heading as="h1" className={clsx('hero__title', styles.heroTitle)}>
          Overture Maps data in your product, without the pipeline
        </Heading>
        <p className={clsx('hero__subtitle', styles.heroSubtitle)}>
          Search places by category, brand or name, get the building and address at any point,
          and stay on the latest Overture release. One API key, JSON or GeoJSON back, nothing to
          download or run. Independent and open source, from ThatAPICompany.
        </p>
        <div className={styles.buttons}>
          <Link
            className={clsx('button button--lg', styles.ctaPrimary)}
            href={APP_URL}
            onClick={() => track('api_key')}>
            Get a free API key
          </Link>
          <Link
            className={clsx('button button--lg', styles.ctaSecondary)}
            to="/explorer"
            onClick={() => track('explorer')}>
            Try the Explorer
          </Link>
        </div>
        <p className={styles.listDoor}>
          Need a list of businesses rather than an API?{' '}
          <Link to="/business-listings-api" onClick={() => track('list')}>
            Download one from $9, no subscription
          </Link>
        </p>
        <p className={styles.licenceLine}>
          Free for non-commercial use. Commercial use needs a{' '}
          <Link to="/pricing">paid plan</Link>, from $25 a month. Whatever you retrieve is yours
          to keep under <Link to="/terms#data-licences">Overture&apos;s licences</Link>.
        </p>
      </div>
    </header>
  );
}

// The three jobs people pay for, each with the guides that show how.
const BUILDS = [
  {
    title: 'Look up a property',
    text: 'The footprint area in square feet, outline, height, floors and nearest address for any latitude and longitude. For roofing, solar, estimating, inspections and insurance.',
    image: '/img/cards/get-the-building-footprint-at-a-coordinate.jpg',
    alt: 'The Empire State Building drawn as a tall red block on a pale map of Midtown Manhattan',
    links: [
      {label: 'Get the building at a coordinate', to: '/docs/guides/get-the-building-footprint-at-a-coordinate'},
      {label: 'Look up a list of properties', to: '/docs/guides/look-up-a-list-of-properties'},
      {label: 'For roofing', to: '/roof-area-api'},
      {label: 'For solar', to: '/solar-building-data-api'},
    ],
  },
  {
    title: 'Put places in your product',
    text: 'Find places around a point by category, brand or name, with brand logos, opening hours and contact details where Overture has them.',
    image: '/img/cards/build-a-whats-near-me-feature.jpg',
    alt: 'A giant phone showing a map pin, standing in beach sand among a cafe, an ice cream cart and a surf shack',
    links: [
      {label: 'Match a business by name', to: '/docs/guides/match-a-business-by-name'},
      {label: 'Moving from Google Places', to: '/google-places-api-alternative'},
    ],
  },
  {
    title: 'Get a business list',
    text: 'Every business of one kind in a country or area, as a CSV with phone, website and email where Overture has them. Check the count and a free sample first.',
    image: '/img/cards/build-a-business-list-by-category.jpg',
    alt: 'A clipboard holding a list of rows, each with a spanner and a green tick, beside a spanner and a brass tap',
    links: [
      {label: 'Check a count', to: '#lists'},
      {label: 'How business lists work', to: '/business-listings-api'},
    ],
  },
];

function BuildSection() {
  return (
    <section className={styles.builds}>
      <div className="container">
        <Heading as="h2" className={styles.sectionTitle}>
          What people build with it
        </Heading>
        <div className={styles.buildGrid}>
          {BUILDS.map((build) => (
            <div key={build.title} className={styles.buildCard}>
              <img src={build.image} alt={build.alt} loading="lazy" className={styles.buildImage} />
              <div className={styles.buildBody}>
                <Heading as="h3">{build.title}</Heading>
                <p>{build.text}</p>
                <ul>
                  {build.links.map((link) => (
                    <li key={link.to}>
                      <Link to={link.to}>{link.label}</Link>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          ))}
        </div>
        <p>
          <Link to="/docs/category/guides">All guides, with code that runs on the demo key</Link>
        </p>
      </div>
    </section>
  );
}

function AiBand() {
  return (
    <section className={styles.aiBand}>
      <div className="container">
        <img src="/img/ai-assistant.svg" alt="" className={styles.aiImage} />
        <div>
          <Heading as="h2" className={styles.aiTitle}>
            Building with an AI assistant?
          </Heading>
          <p>
            Connect the open-source MCP server to Claude, ChatGPT or Cursor so it can search
            places, buildings and boundaries, or point your coding assistant
            at <a href="/llms.txt">llms.txt</a> and the OpenAPI spec.{' '}
            <Link to="/docs/use-with-ai-tools">Set it up in a few minutes</Link>.
          </p>
        </div>
      </div>
    </section>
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
        <Heading as="h2" className={styles.sectionTitle}>
          See the data before you sign up
        </Heading>
        <p className={styles.sectionText}>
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

// What the API adds over querying Overture's own files. Only list what is
// live for every caller.
const ADDS = [
  {
    title: 'Query by place',
    text: 'A point and radius, a category, a brand, a name or a country, in one request. No spatial SQL, no gigabyte downloads.',
  },
  {
    title: 'Brand details',
    text: (
      <>
        Logo, official website and parent company for chains, matched through Wikidata.{' '}
        <Link to="/docs/api-endpoints/places#brand-details-logos-websites-via-wikidata">How it works</Link>
      </>
    ),
  },
  {
    title: 'Opening hours',
    text: (
      <>
        Hours for about 1.9 million places, mostly chains, on every plan.{' '}
        <Link to="/docs/opening-hours">Coverage</Link>
      </>
    ),
  },
  {
    title: 'Filters for usable records',
    text: (
      <>
        Keep only places with contact details (<code>has_contact</code>), drop closed ones
        (<code>operating_status</code>) and set a confidence floor.
      </>
    ),
  },
  {
    title: 'Name lookups that forgive',
    text: 'Find "Pret" or "Pret A Manger Ltd" as Pret A Manger: legal suffixes, punctuation and spacing are ignored.',
  },
  {
    title: 'Every release, loaded',
    text: (
      <>
        Overture publishes roughly monthly. The API moves to each release and
        the <Link to="/docs/changelog">changelog</Link> says what changed for callers.
      </>
    ),
  },
];

function FilesOrApiSection() {
  return (
    <section className={styles.adds}>
      <div className="container">
        <Heading as="h2" className={styles.sectionTitle}>
          Why not download Overture&apos;s files?
        </Heading>
        <p className={styles.sectionText}>
          Overture publishes everything free as GeoParquet, and for analysing a whole country
          at once that is the right choice. The API is for querying by place, and adds what the
          files don&apos;t have.
        </p>
        <div className={styles.addGrid}>
          {ADDS.map((add) => (
            <div key={add.title} className={styles.addItem}>
              <strong>{add.title}</strong>
              <span>{add.text}</span>
            </div>
          ))}
        </div>
        <p>
          <Link to="/overture-geoparquet-or-api">Files or API: how to choose</Link>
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
    <section id="lists" className={styles.lists}>
      <div className="container">
        <Heading as="h2" className={styles.sectionTitle}>
          Need a list, not an API?
        </Heading>
        <p className={styles.sectionText}>
          Download businesses of one kind as a CSV, with addresses, phone numbers and websites.
          Check the count and a free sample before you pay.
        </p>
        <ListPicker showPrice />
        <p>
          <Link to="/business-listings-api">How business lists work</Link>
        </p>
      </div>
    </section>
  );
}

const PRICES = [
  {name: 'Free', price: '$0', text: 'Non-commercial use. 100 requests a month, up to 100 results a request.'},
  {name: 'Premium', price: '$25 a month', text: 'Commercial licence, 1,000 requests a month, country-level queries.'},
  {name: 'Growth and Scale', price: '$50 or $100', text: 'A month, for 4,000 or 10,000 requests. For products in daily use.'},
  {name: 'A single list', price: 'From $9', text: 'One CSV or GeoJSON file of up to 25,000 businesses, paid once.'},
];

function PricingStrip() {
  return (
    <section className={styles.pricing}>
      <div className="container">
        <Heading as="h2" className={styles.sectionTitle}>
          Pricing
        </Heading>
        <div className={styles.priceGrid}>
          {PRICES.map((plan) => (
            <div key={plan.name} className={styles.priceItem}>
              <span className={styles.priceName}>{plan.name}</span>
              <strong>{plan.price}</strong>
              <span>{plan.text}</span>
            </div>
          ))}
        </div>
        <p>
          <Link to="/pricing">Compare plans</Link>. Larger volumes, invoicing or annual
          terms? <Link to="/contact">Talk to us</Link>.
        </p>
      </div>
    </section>
  );
}

function OvertureCredit() {
  return (
    <section className={styles.credit}>
      <div className="container">
        <img src="/img/overture-maps-logo.png" alt="Overture Maps Foundation" className={styles.creditLogo} />
        <div>
          <Heading as="h2" className={styles.aiTitle}>
            Built on the Overture Maps Foundation&apos;s open data
          </Heading>
          <p>
            Overture publishes addresses, buildings, base, divisions, places and transportation in
            one common schema, drawn from OpenStreetMap, Meta, Microsoft, Esri, OpenAddresses
            and <Link href="https://docs.overturemaps.org/attribution/">more</Link>. We serve it,
            add to it and keep it current.{' '}
            <Link href="https://overturemaps.org">About the Overture Maps Foundation</Link>. The
            API&apos;s code is open source on{' '}
            <Link href="https://github.com/thatapicompany/overture-maps-api">GitHub</Link>.
          </p>
        </div>
      </div>
    </section>
  );
}

export default function Home(): JSX.Element {
  return (
    <Layout title={HOMEPAGE_TITLE} description={HOMEPAGE_DESCRIPTION}>
      <Head>
        <title>{HOMEPAGE_TITLE}</title>
        <script type="application/ld+json">{JSON.stringify(STRUCTURED_DATA)}</script>
      </Head>
      <HomepageHeader />
      <main>
        <BuildSection />
        <AiBand />
        <ExplorerPreview />
        <FilesOrApiSection />
        <ListSection />
        <PricingStrip />
        <OvertureCredit />
      </main>
    </Layout>
  );
}
