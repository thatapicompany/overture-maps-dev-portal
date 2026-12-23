import React, {type ReactNode} from 'react';
import clsx from 'clsx';
import Link from '@docusaurus/Link';
import useBaseUrl from '@docusaurus/useBaseUrl';
import {useBlogPost} from '@docusaurus/plugin-content-blog/client';
import BlogPostItemContainer from '@theme/BlogPostItem/Container';
import BlogPostItemHeader from '@theme/BlogPostItem/Header';
import BlogPostItemContent from '@theme/BlogPostItem/Content';
import BlogPostItemFooter from '@theme/BlogPostItem/Footer';
import type {Props} from '@theme/BlogPostItem';
import styles from './styles.module.css';

// The theme's blog post item, plus a card image on list pages. The card is the
// post's `image:` front matter (also its social card), described by
// `image_alt`. Pictures inside a post go after its truncate marker, so a list
// never shows two.
function CardImage() {
  const {metadata, frontMatter} = useBlogPost();
  const src = useBaseUrl(frontMatter.image ?? '');
  if (!frontMatter.image) return null;
  const alt = (frontMatter as {image_alt?: string}).image_alt ?? metadata.title;
  return (
    <Link to={metadata.permalink} className={styles.cardLink}>
      <img className={styles.cardImage} src={src} alt={alt} width={1600} height={900} loading="lazy" />
    </Link>
  );
}

export default function BlogPostItem({children, className}: Props): ReactNode {
  const {isBlogPostPage} = useBlogPost();
  return (
    <BlogPostItemContainer className={clsx(!isBlogPostPage && 'margin-bottom--xl', className)}>
      <BlogPostItemHeader />
      {!isBlogPostPage && <CardImage />}
      <BlogPostItemContent>{children}</BlogPostItemContent>
      <BlogPostItemFooter />
    </BlogPostItemContainer>
  );
}
