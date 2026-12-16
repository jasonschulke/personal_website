import { type Metadata } from 'next'

import { getSite } from '@/lib/content'

// Next.js replaces the whole openGraph and twitter objects from the root layout
// when a page sets its own, so every page builds them here. Without this, link
// previews for every page showed the home page's title and description.

const SITE_NAME = getSite().name
const DEFAULT_IMAGE = { url: '/og-image.png', width: 1200, height: 630, alt: SITE_NAME }

export function pageMetadata({
  title,
  description,
  image,
}: {
  title: string
  description: string
  image?: { url: string; width?: number; height?: number; alt?: string }
}): Metadata {
  const fullTitle = `${title} - ${SITE_NAME}`
  const images = [image ?? DEFAULT_IMAGE]
  return {
    title,
    description,
    openGraph: {
      type: 'website',
      locale: 'en_US',
      url: './',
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
