import { type Metadata } from 'next'

import { Redirect, redirectMetadata } from '@/components/Redirect'
import { getPaths, getProjectsPage } from '@/lib/content'
import { CalculatorPage } from './Calculator'

// This project's page is code, so its address is always <Projects page address>/zapier-or-make.
// At the Projects page's old addresses it redirects here.

export const dynamicParams = false

export function generateStaticParams() {
  const current = getPaths().projects.slice(1)
  return [current, ...getProjectsPage().oldAddresses.filter((old) => old !== current)].map((section) => ({ section }))
}

type Props = { params: Promise<{ section: string }> }

function target(section: string): string | null {
  const current = getPaths().projects
  return section === current.slice(1) ? null : `${current}/zapier-or-make`
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const to = target((await params).section)
  return to ? redirectMetadata(to) : {}
}

const jsonLd = {
  '@context': 'https://schema.org',
  '@type': 'WebApplication',
  name: 'Zapier vs Make Pricing Calculator',
  description:
    'Compare Zapier and Make pricing to find the cheapest automation platform for your workflows.',
  applicationCategory: 'BusinessApplication',
  operatingSystem: 'Any',
  offers: {
    '@type': 'Offer',
    price: '0',
    priceCurrency: 'USD',
  },
  featureList: [
    'Compare Zapier and Make pricing',
    'Convert Zapier tasks to Make operations',
    'Find the best value automation plan',
    'Side-by-side plan comparison',
  ],
}

export default async function ZapierOrMakePage({ params }: Props) {
  const to = target((await params).section)
  if (to) return <Redirect to={to} />
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <CalculatorPage />
    </>
  )
}
