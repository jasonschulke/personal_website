import { type Metadata } from 'next'

import { Providers } from '@/app/providers'
import { Layout } from '@/components/Layout'
import { getSite } from '@/lib/content'

import '@/styles/tailwind.css'

const siteUrl = 'https://jasonschulke.com'

// The name, tagline and description are in content/site.yml. Edit them at /admin.
const site = getSite()
const defaultTitle = `${site.name} - ${site.tagline}`

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    template: `%s - ${site.name}`,
    default: defaultTitle,
  },
  description: site.description,
  keywords: [
    'Solutions Architect',
    'Customer Education',
    'SaaS Consulting',
    'Product Education',
    'Operations',
    'Austin',
    'Texas',
  ],
  authors: [{ name: site.name, url: siteUrl }],
  creator: site.name,
  openGraph: {
    type: 'website',
    locale: 'en_US',
    // './' resolves to each page's own URL
    url: './',
    siteName: site.name,
    title: defaultTitle,
    description: site.description,
    images: [
      {
        url: '/og-image.png',
        width: 1200,
        height: 630,
        alt: site.name,
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: defaultTitle,
    description: site.description,
    images: ['/og-image.png'],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
  alternates: {
    // './' resolves to each page's own URL, so every page is its own canonical
    canonical: './',
  },
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" className="h-full antialiased" suppressHydrationWarning>
      <body className="flex h-full bg-zinc-50 dark:bg-black">
        <Providers>
          <div className="flex w-full">
            <Layout>{children}</Layout>
          </div>
        </Providers>
      </body>
    </html>
  )
}
