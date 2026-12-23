import Link from '@docusaurus/Link';
import useBaseUrl from '@docusaurus/useBaseUrl';
import {useCurrentSidebarCategory, useDocById} from '@docusaurus/plugin-content-docs/client';
import styles from './styles.module.css';

// Card gallery for the Guides category page. It lists whatever is in the
// Guides sidebar category, so a new guide appears here as soon as its file is
// added. Give a guide a card image with this in its front matter:
//
//   sidebar_custom_props:
//     job: property   (property, product, list or study: the heading it sits under)
//     image: /img/cards/<slug>.jpg
//     image_alt: What the picture shows
//
// Card images are bold, 16:9 and free of small text, so they read at 300px.
// Keep detailed data maps for the guide itself. Use the same card as the
// guide's `image:` so it is the social card too.

type Item = {
  type: string;
  href?: string;
  label: string;
  docId?: string;
  customProps?: {job?: string; image?: string; image_alt?: string};
};

// The same jobs, in the same order, as the home page.
const JOBS = [
  {key: 'property', title: 'Look up a property'},
  {key: 'product', title: 'Put places in your product'},
  {key: 'list', title: 'Get a business list'},
  {key: 'study', title: 'Study an area or a chain'},
];

function GuideCard({item}: {item: Item}) {
  const doc = useDocById(item.docId ?? undefined);
  const image = item.customProps?.image;
  const src = useBaseUrl(image ?? '');
  return (
    <Link to={item.href} className={styles.card}>
      {image ? (
        <img className={styles.image} src={src} alt={item.customProps?.image_alt ?? ''} loading="lazy" />
      ) : (
        <div className={styles.accent} aria-hidden="true" />
      )}
      <div className={styles.body}>
        <h3 className={styles.title}>{doc?.title ?? item.label}</h3>
        {doc?.description && <p className={styles.description}>{doc.description}</p>}
      </div>
    </Link>
  );
}

export default function GuideGallery() {
  const category = useCurrentSidebarCategory();
  const items = (category.items as Item[]).filter((item) => item.type === 'link' && item.href);
  const known = new Set(JOBS.map((job) => job.key));
  const groups = [
    ...JOBS.map((job) => ({...job, items: items.filter((item) => item.customProps?.job === job.key)})),
    {key: 'more', title: 'More guides', items: items.filter((item) => !known.has(item.customProps?.job ?? ''))},
  ].filter((group) => group.items.length > 0);
  return (
    <>
      {groups.map((group) => (
        <section key={group.key}>
          <h2>{group.title}</h2>
          <div className={styles.grid}>
            {group.items.map((item) => (
              <GuideCard key={item.href} item={item} />
            ))}
          </div>
        </section>
      ))}
    </>
  );
}
