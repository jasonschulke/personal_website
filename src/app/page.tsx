import Link from 'next/link'

import { Button } from '@/components/Button'
import { CertificateIcon, CertificationList } from '@/components/Certifications'
import { Container } from '@/components/Container'
import { SiteLinks } from '@/components/SiteLinks'
import { HeroCarousel, type CarouselSlide } from '@/components/HeroCarousel'
import { RichText } from '@/components/RichText'
import { slideClasses } from '@/lib/colors'
import { getCertifications, getHomePage, getJobs, getPaths, getSite, type Job } from '@/lib/content'
import { imageSize } from '@/lib/imageSize'

// The home page copy and testimonials are in content/pages/home.yml; the
// Recent Work and Certifications cards list the jobs and certifications marked
// "Show on home page". Edit them all at /admin.
const site = getSite()
const page = getHomePage()
const paths = getPaths()
const jobs = getJobs()
const homeJobs = jobs.filter((job) => job.showOnHome)
const homeCertifications = getCertifications().filter((certification) => certification.showOnHome)
const currentJob = jobs[0]

// Other addresses that are also Jason, for search engines: the "Other profiles"
// list in site settings, then the home page links (not email). The same
// address written two ways (www or not, a trailing slash) is listed once.
function profileKey(url: string) {
  return url.toLowerCase().replace(/^https?:\/\/(www\.)?/, '').replace(/\/+$/, '')
}
const profiles = [
  ...site.sameAs,
  ...site.links.filter((link) => link.icon !== 'email').map((link) => link.url),
].filter((url, i, all) => all.findIndex((other) => profileKey(other) === profileKey(url)) === i)

const jsonLd = {
  '@context': 'https://schema.org',
  '@type': 'Person',
  name: site.name,
  url: 'https://jasonschulke.com',
  image: /^https?:\/\//.test(site.avatar) ? site.avatar : `https://jasonschulke.com${site.avatar}`,
  ...(currentJob && {
    jobTitle: currentJob.title,
    worksFor: {
      '@type': 'Organization',
      name: currentJob.company,
      ...(currentJob.url && { url: currentJob.url }),
    },
  }),
  ...(site.knowsAbout.length > 0 && { knowsAbout: site.knowsAbout }),
  sameAs: profiles,
  address: {
    '@type': 'PostalAddress',
    addressLocality: 'Austin',
    addressRegion: 'TX',
    addressCountry: 'US',
  },
  description: site.searchSummary,
}

const testimonialSlides: CarouselSlide[] = page.testimonials.map((testimonial) => ({
  type: 'testimonial',
  quote: testimonial.quote,
  author: testimonial.author,
  authorTitle: testimonial.title,
  authorUrl: testimonial.url,
  authorImage: testimonial.photo,
  bgClass: slideClasses[testimonial.color],
}))

const heroSize = page.heroImage ? imageSize(page.heroImage) : null
const desktopSlides: CarouselSlide[] = page.heroImage
  ? [
      {
        type: 'image',
        src: page.heroImage,
        alt: page.heroImageAlt,
        width: heroSize?.width,
        height: heroSize?.height,
      },
      ...testimonialSlides,
    ]
  : testimonialSlides

function BriefcaseIcon(props: React.ComponentPropsWithoutRef<'svg'>) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...props}
    >
      <path
        d="M2.75 9.75a3 3 0 0 1 3-3h12.5a3 3 0 0 1 3 3v8.5a3 3 0 0 1-3 3H5.75a3 3 0 0 1-3-3v-8.5Z"
        className="fill-zinc-100 stroke-zinc-400 dark:fill-zinc-100/10 dark:stroke-zinc-500"
      />
      <path
        d="M3 14.25h6.249c.484 0 .952-.002 1.316.319l.777.682a.996.996 0 0 0 1.316 0l.777-.682c.364-.32.832-.319 1.316-.319H21M8.75 6.5V4.75a2 2 0 0 1 2-2h2.5a2 2 0 0 1 2 2V6.5"
        className="stroke-zinc-400 dark:stroke-zinc-500"
      />
    </svg>
  )
}

function ArrowDownIcon(props: React.ComponentPropsWithoutRef<'svg'>) {
  return (
    <svg viewBox="0 0 16 16" fill="none" aria-hidden="true" {...props}>
      <path
        d="M4.75 8.75 8 12.25m0 0 3.25-3.5M8 12.25v-8.5"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function Role({ job }: { job: Job }) {
  // An ongoing job ends in the year the site was last built.
  const role = {
    company: job.company,
    title: job.title,
    logo: job.logo,
    url: job.url,
    start: job.start,
    end: /^\d+$/.test(job.end)
      ? job.end
      : { label: job.end, dateTime: new Date().getFullYear().toString() },
  }

  let startLabel = role.start
  let startDate = role.start

  let endLabel = typeof role.end === 'string' ? role.end : role.end.label
  let endDate = typeof role.end === 'string' ? role.end : role.end.dateTime

  const logoImage = role.logo ? (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={role.logo} alt={role.company} className="h-7 w-7 object-contain" />
  ) : null

  return (
    <li className="flex gap-4">
      <div className="relative mt-1 flex h-10 w-10 flex-none items-center justify-center">
        {role.url ? (
          <Link href={role.url} target="_blank" rel="noopener noreferrer">
            {logoImage}
          </Link>
        ) : (
          logoImage
        )}
      </div>
      <dl className="flex flex-auto flex-col">
        <div className="flex items-center justify-between">
          <dt className="sr-only">Company</dt>
          <dd className="text-sm font-medium text-zinc-900 dark:text-zinc-100">
            {role.url ? (
              <Link
                href={role.url}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-indigo-500 dark:hover:text-indigo-400"
              >
                {role.company}
              </Link>
            ) : (
              role.company
            )}
          </dd>
          <dt className="sr-only">Date</dt>
          <dd
            className="text-xs text-zinc-400 dark:text-zinc-500"
            aria-label={`${startLabel} until ${endLabel}`}
          >
            <time dateTime={startDate}>{startLabel}</time>{' '}
            <span aria-hidden="true">—</span>{' '}
            <time dateTime={endDate}>{endLabel}</time>
          </dd>
        </div>
        <dt className="sr-only">Role</dt>
        <dd className="text-xs text-zinc-500 dark:text-zinc-400">
          {role.title}
        </dd>
      </dl>
    </li>
  )
}

function Resume() {
  return (
    <div className="rounded-2xl border border-zinc-100 bg-zinc-50 p-6 dark:border-zinc-700/40 dark:bg-zinc-800/50">
      <h2 className="flex items-center gap-4 text-sm font-semibold text-zinc-900 dark:text-zinc-100">
        <div className="flex h-10 w-10 flex-none items-center justify-center rounded-full bg-white dark:bg-zinc-800">
          <BriefcaseIcon className="h-6 w-6" />
        </div>
        <span>{page.recentWorkTitle}</span>
      </h2>
      <div className="mt-4 border-t border-zinc-200 dark:border-zinc-700" />
      <ol className="mt-4 space-y-4">
        {homeJobs.map((job) => (
          <Role key={job.slug} job={job} />
        ))}
      </ol>
      <Button
        href={paths.experience}
        variant="primary"
        className="group mt-6 w-full bg-indigo-500 hover:bg-indigo-600 dark:bg-indigo-600 dark:hover:bg-indigo-500"
      >
        {page.recentWorkButton}
        <ArrowDownIcon className="h-4 w-4 rotate-[-90deg] stroke-white transition" />
      </Button>
    </div>
  )
}

function Certifications() {
  return (
    <div className="rounded-2xl border border-zinc-100 bg-zinc-50 p-6 dark:border-zinc-700/40 dark:bg-zinc-800/50">
      <h2 className="flex items-center gap-4 text-sm font-semibold text-zinc-900 dark:text-zinc-100">
        <div className="flex h-10 w-10 flex-none items-center justify-center rounded-full bg-white dark:bg-zinc-800">
          <CertificateIcon />
        </div>
        <span>{page.certificationsTitle}</span>
      </h2>
      <div className="mt-4 border-t border-zinc-200 dark:border-zinc-700" />
      <CertificationList certifications={homeCertifications} />
      <Button
        href={paths.experience}
        variant="primary"
        className="group mt-6 w-full bg-indigo-500 hover:bg-indigo-600 dark:bg-indigo-600 dark:hover:bg-indigo-500"
      >
        {page.certificationsButton}
        <ArrowDownIcon className="h-4 w-4 rotate-[-90deg] stroke-white transition" />
      </Button>
    </div>
  )
}

export default function Home() {
  return (
    <>
      {/* A plain script tag, so the details are in the page's HTML for search engines. */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }}
      />
      <Container className="mt-9 sm:mt-16">
        {/* Hero section - two columns */}
        <div className="grid grid-cols-1 gap-y-16 lg:grid-cols-2 lg:gap-x-12 lg:gap-y-12">
          {/* Left column - intro */}
          <div>
            <h1 className="text-4xl font-bold tracking-tight text-zinc-800 sm:text-5xl dark:text-zinc-100">
              {page.heading}
            </h1>
            <div className="mt-6 space-y-7 text-lg text-zinc-600 dark:text-zinc-400">
              <RichText markdown={page.intro} />
            </div>
            <SiteLinks links={site.links} />
          </div>
          {/* Right column - carousel */}
          <div className="lg:pl-12">
            {/* Mobile carousel - testimonials only */}
            <div className="lg:hidden px-8">
              <HeroCarousel slides={testimonialSlides} interval={7000} />
            </div>
            {/* Desktop carousel - with Austin image */}
            <div className="hidden lg:block">
              <HeroCarousel slides={desktopSlides} interval={7000} />
            </div>
          </div>
        </div>

        {/* Full-width sections */}
        <div className="mt-16 space-y-16 lg:mt-24">
          {page.sections.map((section) => (
            <div key={section.heading} className="max-w-3xl">
              <h2 className="text-4xl font-bold tracking-tight text-zinc-800 sm:text-5xl dark:text-zinc-100">
                {section.heading}
              </h2>
              <RichText markdown={section.body} className="mt-6 text-lg text-zinc-600 dark:text-zinc-400" />
            </div>
          ))}
        </div>

        {/* Bottom cards - 50/50 layout */}
        <div className="mt-16 grid grid-cols-1 gap-8 lg:mt-24 lg:grid-cols-2">
          <Resume />
          <Certifications />
        </div>
      </Container>
    </>
  )
}
