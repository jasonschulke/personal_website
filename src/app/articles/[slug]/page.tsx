import { type Metadata } from 'next'
import Link from 'next/link'

import { Container } from '@/components/Container'
import { ProjectBody } from '@/components/ProjectMarkdown'
import { articleHref, getArticlePages, getPaths, getSite, type Article } from '@/lib/content'
import { pageMetadata } from '@/lib/metadata'

// An article's own page, for each entry in content/articles that has a body.
// Articles without a body only link out from the Writing list.

export const dynamicParams = false

const siteUrl = 'https://jasonschulke.com'
// Next.js won't export a dynamic route with no pages, so when no article has a
// body yet this one placeholder page is built. It is a 404 and not in the sitemap.
const PLACEHOLDER = 'none-yet'

export function generateStaticParams() {
  const slugs = getArticlePages().map((article) => article.slug)
  return (slugs.length > 0 ? slugs : [PLACEHOLDER]).map((slug) => ({ slug }))
}

type Props = { params: Promise<{ slug: string }> }

async function find(params: Props['params']): Promise<Article | undefined> {
  const { slug } = await params
  return getArticlePages().find((article) => article.slug === slug)
}

function formatDate(date: string): string {
  return new Date(`${date}T12:00:00Z`).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    timeZone: 'UTC',
  })
}

function hostOf(url: string): string | undefined {
  try {
    return new URL(url).hostname.replace(/^www\./, '')
  } catch {
    return undefined
  }
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const article = await find(params)
  if (!article) return { title: 'Not found', robots: { index: false, follow: false } }
  return pageMetadata({
    title: article.seoTitle ?? article.title,
    description: article.seoDescription ?? article.description,
    image: article.image ? { url: article.image, alt: article.title } : undefined,
    type: 'article',
    noindex: article.hideFromSearch,
    canonical: article.canonicalUrl ?? articleHref(article.slug),
  })
}

export default async function ArticlePage({ params }: Props) {
  const article = await find(params)
  if (!article) {
    return (
      <Container className="mt-16 sm:mt-32">
        <p className="text-base text-zinc-600 dark:text-zinc-400">There's no article here.</p>
      </Container>
    )
  }

  const site = getSite()
  const url = `${siteUrl}${articleHref(article.slug)}`
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: article.title,
    ...(article.description && { description: article.seoDescription ?? article.description }),
    ...(article.image && { image: article.image }),
    datePublished: article.date,
    dateModified: article.updated ?? article.date,
    author: { '@type': 'Person', name: site.name, url: siteUrl },
    mainEntityOfPage: article.canonicalUrl ?? url,
  }
  const elsewhere = article.link && /^https?:\/\//.test(article.link) ? article.link : undefined
  const elsewhereHost = elsewhere ? hostOf(elsewhere) : undefined
  const writing = `${getPaths().projects}#writing`

  return (
    <Container className="mt-9 sm:mt-16">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }}
      />
      <article className="max-w-2xl">
        <header>
          <Link
            href={writing}
            className="text-sm font-medium text-indigo-500 hover:text-indigo-600 dark:text-indigo-400 dark:hover:text-indigo-300"
          >
            &larr; All writing
          </Link>
          <h1 className="mt-6 text-4xl font-bold tracking-tight text-zinc-800 sm:text-5xl dark:text-zinc-100">
            {article.title}
          </h1>
          {article.description && (
            <p className="mt-6 text-base text-zinc-600 dark:text-zinc-400">{article.description}</p>
          )}
          <p className="mt-3 text-sm font-medium text-zinc-500 dark:text-zinc-400">
            <time dateTime={article.date}>{formatDate(article.date)}</time>
            {elsewhere && elsewhereHost && (
              <>
                {' · '}
                <a
                  href={elsewhere}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-indigo-500 hover:text-indigo-600 dark:text-indigo-400 dark:hover:text-indigo-300"
                >
                  Also on {elsewhereHost}
                </a>
              </>
            )}
          </p>
        </header>
        <ProjectBody markdown={article.body} accent="indigo" />
      </article>
    </Container>
  )
}
