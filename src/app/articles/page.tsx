import Link from 'next/link'

import { Container } from '@/components/Container'
import { getPaths, getProjectsPage } from '@/lib/content'

// The old Articles page. Writing now lives on the Projects page.
const to = `${getPaths().projects}#writing`
const label = getProjectsPage().menuLabel

export default function ArticlesRedirect() {
  return (
    <Container className="mt-16 sm:mt-32">
      <meta httpEquiv="refresh" content={`0; url=${to}`} />
      <script dangerouslySetInnerHTML={{ __html: `location.replace(${JSON.stringify(to)})` }} />
      <p className="text-base text-zinc-600 dark:text-zinc-400">
        My writing now lives on the{' '}
        <Link
          href={to}
          className="font-medium text-indigo-500 hover:text-indigo-600 dark:text-indigo-400 dark:hover:text-indigo-300"
        >
          {label}
        </Link>{' '}
        page. Redirecting you there now.
      </p>
    </Container>
  )
}
