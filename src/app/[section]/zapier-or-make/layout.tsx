import { type Metadata } from 'next'

import projectImage from './zapier_vs_make_project_image.jpg'

export const metadata: Metadata = {
  title: 'Zapier vs Make Pricing Calculator - Find the Cheapest Automation Plan',
  description:
    'Compare Zapier and Make pricing side-by-side. Enter your Zapier usage to estimate Make operations and find which automation platform costs less for your workflows.',
  keywords: [
    'Zapier pricing',
    'Make pricing',
    'Zapier vs Make',
    'automation pricing calculator',
    'Zapier alternative',
    'Make vs Zapier cost',
    'workflow automation pricing',
  ],
  openGraph: {
    title: 'Zapier vs Make Pricing Calculator',
    description:
      'Compare Zapier and Make pricing side-by-side. Find the cheapest automation plan for your workflows.',
    type: 'website',
    images: [
      {
        url: projectImage.src,
        width: projectImage.width,
        height: projectImage.height,
        alt: 'Zapier vs Make Pricing Calculator',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Zapier vs Make Pricing Calculator',
    description:
      'Compare Zapier and Make pricing side-by-side. Find the cheapest automation plan for your workflows.',
    images: [projectImage.src],
  },
}

export default function ZapierOrMakeLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <>{children}</>
  )
}
