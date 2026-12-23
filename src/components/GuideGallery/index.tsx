import Link from '@docusaurus/Link';
import useBaseUrl from '@docusaurus/useBaseUrl';
import {useCurrentSidebarCategory, useDocById} from '@docusaurus/plugin-content-docs/client';
import styles from './styles.module.css';

// Card gallery for the Guides category page. It lists whatever is in the
// Guides sidebar category, so a new guide appears here as soon as its file is
// added. Give a guide a card image with this in its front matter:
//
//   sidebar_custom_props:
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
  customProps?: {image?: string; image_alt?: string};
};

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
  // Guides with a picture lead; the rest keep their sidebar order after them.
  const sorted = [
    ...items.filter((item) => item.customProps?.image),
    ...items.filter((item) => !item.customProps?.image),
  ];
  return (
    <div className={styles.grid}>
      {sorted.map((item) => (
        <GuideCard key={item.href} item={item} />
      ))}
    </div>
  );
}
