import { type Metadata } from 'next'

import { getSite } from '@/lib/content'

// Next.js replaces the whole openGraph and twitter objects from the root layout
// when a page sets its own, so every page builds them here. Without this, link
// previews for every page showed the home page's title and description.

const SITE_NAME = getSite().name
const DEFAULT_IMAGE = { url: '/og-image.png', width: 1200, height: 630, alt: SITE_NAME }

// noindex: the page's "Hide from search" setting. Search engines are asked not
// to list it, but may still follow its links.
// canonical: the page's preferred address; leave it out for the page's own.
export function pageMetadata({
  title,
  description,
  image,
  type = 'website',
  noindex = false,
  canonical,
}: {
  title: string
  description: string
  image?: { url: string; width?: number; height?: number; alt?: string }
  type?: 'website' | 'article'
  noindex?: boolean
  canonical?: string
}): Metadata {
  const fullTitle = `${title} - ${SITE_NAME}`
  const images = [image ?? DEFAULT_IMAGE]
  return {
    title,
    description,
    ...(noindex && { robots: { index: false, follow: true } }),
    ...(canonical && { alternates: { canonical } }),
    openGraph: {
      type,
      locale: 'en_US',
      url: canonical ?? './',
      siteName: SITE_NAME,
      title: fullTitle,
      description,
      images,
    },
    twitter: {
      card: 'summary_large_image',
      title: fullTitle,
      description,
      images: images.map((i) => i.url),
    },
  }
}
