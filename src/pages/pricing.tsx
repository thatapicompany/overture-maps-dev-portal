import clsx from 'clsx';
import Link from '@docusaurus/Link';
import Layout from '@theme/Layout';
import Heading from '@theme/Heading';

import styles from './pricing.module.css';

// Plan details for the hosted API. Keep these in step with the plan
// configuration the API enforces (see /docs/limits): when a plan's price,
// allowance, refusal point or key count changes, change it here too.
const ACCOUNT_URL = 'https://app.overturemapsapi.com';
// Holiday hackathon code, redeemable until the end of 12 January 2027 (UTC).
const HOLIDAY_HACK_ENDS = Date.UTC(2027, 0, 13);
const UPGRADE_URL = `${ACCOUNT_URL}/plan`;

type Plan = {
  name: string;
  price: string;
  period?: string;
  tagline: string;
  features: string[];
  cta: { label: string; href: string };
  highlight?: boolean;
};

const PLANS: Plan[] = [
  {
    name: 'Free',
    price: '$0',
    tagline: 'For trying the API and non-commercial projects.',
    features: [
      '100 requests a month',
      'Keeps working up to 200, then refused until the 1st',
      'Non-commercial use',
      '3 API keys',
      'Every endpoint, searched by lat/lng and radius (up to 25 km)',
      'Up to 100 results per request',
      'Basic support',
    ],
    cta: { label: 'Get a free key', href: ACCOUNT_URL },
  },
  {
    name: 'Premium',
    price: '$25',
    period: '/month',
    tagline: 'For a commercial product getting started, or up to 500 property lookups.',
    features: [
      '1,000 requests a month',
      'Keeps working up to 1,200, then refused until the 1st',
      'Commercial licence',
      '10 API keys',
      'Country-level place queries',
      'Fast email support',
    ],
    cta: { label: 'Choose Premium', href: UPGRADE_URL },
    highlight: true,
  },
  {
    name: 'Growth',
    price: '$50',
    period: '/month',
    tagline: 'For steady daily use, or up to 2,000 property lookups.',
    features: [
      '4,000 requests a month',
      'Keeps working up to 4,800, then refused until the 1st',
      'Commercial licence',
      '15 API keys',
      'Country-level place queries',
      'Fast email support',
    ],
    cta: { label: 'Choose Growth', href: UPGRADE_URL },
  },
  {
    name: 'Scale',
    price: '$100',
    period: '/month',
    tagline: 'For a product in daily production use.',
    features: [
      '10,000 requests a month',
      'Keeps working up to 12,000, then refused until the 1st',
      'Commercial licence',
      '25 API keys',
      'Country-level place queries',
      'Fast email support',
    ],
    cta: { label: 'Choose Scale', href: UPGRADE_URL },
  },
];

// One-off list files from the account app's exports, no plan needed. Keep in
// step with the one-time prices on the list export product in Stripe.
const LISTS = {
  title: 'Buy a single list',
  body: 'Need a file of businesses rather than an API? Choose a category and a country or area in the account app, check the count and a free sample, then pay once for the CSV or GeoJSON. No plan needed.',
  prices: [
    { price: '$9', size: 'up to 2,500 places' },
    { price: '$15', size: 'up to 10,000 places' },
    { price: '$19', size: 'up to 25,000 places' },
  ],
  cta: { label: 'Get a list', href: `${ACCOUNT_URL}/exports` },
};

// Shown as a wide banner under the four plans rather than a fifth card.
const ENQUIRY_BODY = [
  'Company:',
  'What you are building:',
  'Expected requests a month:',
  'Do you need bulk extracts, invoicing or annual terms?',
].join('\n\n');
const ENQUIRY_URL = `mailto:support@overturemapsapi.com?subject=${encodeURIComponent(
  'Overture Maps API: enterprise enquiry',
)}&body=${encodeURIComponent(ENQUIRY_BODY)}`;

const CUSTOM = {
  title: 'Enterprise and custom volume',
  body: 'For teams running the API in production, or keeping their own copy of the data up to date.',
  points: [
    'Monthly volume sized to your use, with overage billed rather than refused',
    'Bulk extracts by country, category or brand, delivered as files',
    'Annual or monthly terms, invoicing and payment by bank transfer',
    'A named contact for your team',
  ],
  cta: { label: 'Talk to us', href: ENQUIRY_URL },
};

const FAQ: { q: string; a: React.ReactNode }[] = [
  {
    q: 'Which plan do I need?',
    a: (
      <>
        <strong>Looking up properties:</strong> a building and its nearest address take two requests, so Premium covers
        500 properties a month and Growth 2,000. See <Link to="/building-footprints-api">property lookups</Link>.{' '}
        <strong>Places in your product:</strong> each search your users make is one request. You can store the results,
        so a repeat search needn&apos;t be a new one. <strong>One list of businesses:</strong> you don&apos;t need a
        plan. <Link to="/business-listings-api">Buy the file once</Link>. <strong>Many countries, bulk files or an
        invoice:</strong> <Link to="/contact">talk to us</Link>.
      </>
    ),
  },
  {
    q: 'What counts as a request?',
    a: (
      <>
        Every successful API call counts as one request, whatever it returns. Errors do not count, including
        validation errors and refused requests. Each response carries <code>X-Quota-*</code> headers showing how
        many you have used this month. See <Link to="/docs/limits">Usage limits</Link>.
      </>
    ),
  },
  {
    q: 'What happens when I reach my monthly allowance?',
    a: (
      <>
        Requests keep working past the allowance, with an <code>X-Quota-Warning</code> header, up to each plan&apos;s
        refusal point: 200 on Free, 1,200 on Premium, 4,800 on Growth and 12,000 on Scale. Requests are then refused
        with a <code>429</code> until 00:00 UTC on the 1st of next month. That margin is room to upgrade, not a
        second allowance. You can upgrade at any time from your <Link href={UPGRADE_URL}>account</Link> and the
        limit lifts within a minute. Enterprise plans are not cut off: usage above the agreed volume is billed.
      </>
    ),
  },
  {
    q: 'Can I buy one list without a plan?',
    a: (
      <>
        Yes. Every export in the account app shows the count and a free sample first. You can then buy that file on its
        own: $9 for up to 2,500 places, $15 for up to 10,000 and $19 for up to 25,000. On a paid plan the same
        download comes out of your monthly allowance instead. See the <Link to="/business-listings-api">business
        lists</Link> for what each row holds.
      </>
    ),
  },
  {
    q: 'Why does Free return at most 100 results per request?',
    a: (
      <>
        Free is for trying every endpoint and building against it. A request on Free returns up to 100 results, and
        you can page through more with <code>page</code>, one request per page. The <code>X-Plan-Row-Limit</code>{' '}
        header says when this applies. Paid plans take <code>limit</code> up to 25,000.
      </>
    ),
  },
  {
    q: 'What is a country-level query?',
    a: (
      <>
        A <code>/places</code> search with a <code>country</code> and no <code>lat</code>/<code>lng</code>, such as
        every bakery in France. It reads a whole country, so it is on paid plans. On Free, search around a point with{' '}
        <code>lat</code>, <code>lng</code> and <code>radius</code> (up to 25 km), and add <code>country</code> as an
        extra filter if you like.
      </>
    ),
  },
  {
    q: 'What does the commercial licence cover?',
    a: (
      <>
        Free is for non-commercial use. If you use the API in a product or service you sell, or for a business,
        choose a paid plan. Paid plans cover commercial use of every kind, including storing results and
        reselling them in your own products. We add no restrictions to the data itself: it stays under
        Overture&apos;s open licences, on every plan. See <Link to="/terms#what-you-can-build">what you can build</Link>{' '}
        and <Link to="/terms#attribution">how to credit the data</Link>.
      </>
    ),
  },
  {
    q: 'Can I try it before signing up?',
    a: (
      <>
        Yes. The public <code>DEMO-API-KEY</code> works for searches near a few demo cities, and the{' '}
        <Link href="https://demo.overturemapsapi.com">live demo</Link> uses it. A free key lets you search anywhere.
      </>
    ),
  },
  {
    q: 'Can I run it myself instead?',
    a: (
      <>
        Yes. The API is <Link href="https://github.com/thatapicompany/overture-maps-api">open source</Link> and
        deploys to your own Google Cloud project, where you pay Google for the BigQuery queries you run. See{' '}
        <Link to="/docs/deploy-to-gcp">Deploy to GCP</Link>.
      </>
    ),
  },
  {
    q: 'How is billing handled?',
    a: (
      <>
        Paid plans are billed monthly in US dollars through Stripe, plus tax where it applies. Enterprise plans
        can be invoiced in advance, monthly or annually, and paid by card or bank transfer.{' '}
        <Link href={ENQUIRY_URL}>Get in touch</Link> to set this up.
      </>
    ),
  },
];

function PlanCard({ plan }: { plan: Plan }) {
  return (
    <div className={clsx('card', styles.plan, plan.highlight && styles.highlight)}>
      <div className="card__header">
        <Heading as="h2" className={styles.planName}>
          {plan.name}
        </Heading>
        <p className={styles.price}>
          {plan.price}
          {plan.period && <span className={styles.period}>{plan.period}</span>}
        </p>
        <p className={styles.tagline}>{plan.tagline}</p>
      </div>
      <div className="card__body">
        <ul className={styles.features}>
          {plan.features.map((f) => (
            <li key={f}>{f}</li>
          ))}
        </ul>
      </div>
      <div className="card__footer">
        <Link
          className={clsx('button button--block', plan.highlight ? 'button--primary' : 'button--secondary')}
          href={plan.cta.href}>
          {plan.cta.label}
        </Link>
      </div>
    </div>
  );
}

export default function Pricing(): JSX.Element {
  return (
    <Layout
      title="Pricing"
      description="Plans for the hosted Overture Maps API: a free plan for non-commercial use, and Premium, Growth and Scale plans with a commercial licence, from $25 a month.">
      <main className="container margin-vert--xl">
        <header className={styles.intro}>
          <Heading as="h1">Pricing</Heading>
          <p>
            Start free, and move to a paid plan when you need a commercial licence, country-level queries or more
            requests. Prices are in US dollars.
          </p>
        </header>

        {Date.now() < HOLIDAY_HACK_ENDS && (
          <div className={clsx('alert alert--info', styles.offer)} role="note">
            <strong>Holiday hackathon:</strong> enter <code>HOLIDAYHACK</code> at checkout for 25% off Premium or
            Growth for your first three months ($18.75 and $37.50 a month). Until 12 January 2027.{' '}
            <Link to="/blog/2026/12/16/holiday-hackathon">Ideas to build over the break</Link>.
          </div>
        )}

        <div className={styles.grid}>
          {PLANS.map((plan) => (
            <PlanCard key={plan.name} plan={plan} />
          ))}
        </div>

        <div className={clsx('card', styles.custom)}>
          <div>
            <Heading as="h2" className={styles.customTitle}>
              {LISTS.title}
            </Heading>
            <p className={styles.customBody}>{LISTS.body}</p>
            <ul className={styles.customPoints}>
              {LISTS.prices.map(({ price, size }) => (
                <li key={size}>
                  <strong>{price}</strong> {size}
                </li>
              ))}
            </ul>
          </div>
          <Link className="button button--primary button--lg" href={LISTS.cta.href}>
            {LISTS.cta.label}
          </Link>
        </div>

        <div className={clsx('card', styles.custom)}>
          <div>
            <Heading as="h2" className={styles.customTitle}>
              {CUSTOM.title}
            </Heading>
            <p className={styles.customBody}>{CUSTOM.body}</p>
            <ul className={styles.customPoints}>
              {CUSTOM.points.map((point) => (
                <li key={point}>{point}</li>
              ))}
            </ul>
          </div>
          <Link className="button button--secondary button--lg" href={CUSTOM.cta.href}>
            {CUSTOM.cta.label}
          </Link>
        </div>

        <p className={styles.trust}>
          <Link to="/terms">Terms</Link> · <Link to="/privacy-policy">Privacy</Link> ·{' '}
          <Link to="/terms#attribution">Data licence and attribution</Link> ·{' '}
          <Link href="https://github.com/thatapicompany/overture-maps-api">Open source</Link>
        </p>

        <section className={styles.faq}>
          <Heading as="h2">Questions</Heading>
          {FAQ.map(({ q, a }) => (
            <details key={q} className={styles.faqItem}>
              <summary>{q}</summary>
              <p>{a}</p>
            </details>
          ))}
        </section>
      </main>
    </Layout>
  );
}
