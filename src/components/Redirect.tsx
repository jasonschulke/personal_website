import { type Metadata } from 'next'
import Link from 'next/link'

import { Container } from '@/components/Container'

// GitHub Pages can't send redirects, so an old address gets a small page that
// sends visitors on to the new one and tells search engines where it went.

export function redirectMetadata(to: string): Metadata {
  return {
    title: 'Moved',
    robots: { index: false, follow: true },
    alternates: { canonical: to },
  }
}

export function Redirect({ to }: { to: string }) {
  return (
    <Container className="mt-16 sm:mt-32">
      <meta httpEquiv="refresh" content={`0; url=${to}`} />
      <script
        dangerouslySetInnerHTML={{ __html: `location.replace(${JSON.stringify(to)} + location.hash)` }}
      />
      <p className="text-base text-zinc-600 dark:text-zinc-400">
        This page has moved to{' '}
        <Link
          href={to}
          className="font-medium text-indigo-500 hover:text-indigo-600 dark:text-indigo-400 dark:hover:text-indigo-300"
        >
          {to}
        </Link>
        .
      </p>
    </Container>
  )
}
