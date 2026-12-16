import Link from 'next/link'
import Script from 'next/script'

import { Button } from '@/components/Button'
import { CertificateIcon, CertificationList } from '@/components/Certifications'
import { Container } from '@/components/Container'
import { GitHubIcon, LinkedInIcon } from '@/components/SocialIcons'
import { HeroCarousel, type CarouselSlide } from '@/components/HeroCarousel'
import { RichText } from '@/components/RichText'
import { getCertifications, getHomePage, getJobs, getSite, type Job } from '@/lib/content'
import { imageSize } from '@/lib/imageSize'

// The home page copy and testimonials are in content/pages/home.yml; the
// Recent Work and Certifications cards list the jobs and certifications marked
// "Show on home page". Edit them all at /admin.
const site = getSite()
const page = getHomePage()
const jobs = getJobs()
const homeJobs = jobs.filter((job) => job.showOnHome)
const homeCertifications = getCertifications().filter((certification) => certification.showOnHome)
const currentJob = jobs[0]

const jsonLd = {
  '@context': 'https://schema.org',
  '@type': 'Person',
  name: site.name,
  url: 'https://jasonschulke.com',
  ...(currentJob && {
    jobTitle: currentJob.title,
    worksFor: {
      '@type': 'Organization',
      name: currentJob.company,
      ...(currentJob.url && { url: currentJob.url }),
    },
  }),
  sameAs: [site.github, site.linkedin, site.substack].filter(Boolean),
  address: {
    '@type': 'PostalAddress',
    addressLocality: 'Austin',
    addressRegion: 'TX',
    addressCountry: 'US',
  },
  description: site.searchSummary,
}

const gradients = {
  indigo: 'bg-gradient-to-br from-indigo-50 to-purple-50 dark:from-indigo-950/50 dark:to-purple-950/50',
  rose: 'bg-gradient-to-br from-rose-50 to-orange-50 dark:from-rose-950/50 dark:to-orange-950/50',
}

const testimonialSlides: CarouselSlide[] = page.testimonials.map((testimonial) => ({
  type: 'testimonial',
  quote: testimonial.quote,
  author: testimonial.author,
  authorTitle: testimonial.title,
  authorUrl: testimonial.url,
  authorImage: testimonial.photo,
  bgClass: gradients[testimonial.color],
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

function MailIcon(props: React.ComponentPropsWithoutRef<'svg'>) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" {...props}>
      <path
        fillRule="evenodd"
        d="M6 5a3 3 0 0 0-3 3v8a3 3 0 0 0 3 3h12a3 3 0 0 0 3-3V8a3 3 0 0 0-3-3H6Zm.245 2.187a.75.75 0 0 0-.99 1.126l6.25 5.5a.75.75 0 0 0 .99 0l6.25-5.5a.75.75 0 0 0-.99-1.126L12 12.251 6.245 7.187Z"
      />
    </svg>
  )
}

function SubstackIcon(props: React.ComponentPropsWithoutRef<'svg'>) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" {...props}>
      <path d="M22.539 8.242H1.46V5.406h21.08v2.836zM1.46 10.812V24l9.56-5.573 9.52 5.573V10.812H1.46zm0-7.971h21.08V0H1.46v2.841z" />
    </svg>
  )
}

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
        href="/experience"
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
        href="/experience"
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
      <Script
        id="json-ld"
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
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
            <div className="mt-8 flex flex-wrap gap-x-6 gap-y-3">
              {site.github && (
                <Link
                  href={site.github}
                  className="group flex items-center gap-2 text-sm font-medium text-zinc-600 transition hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100"
                >
                  <GitHubIcon className="h-5 w-5 flex-none fill-zinc-800 dark:fill-zinc-300" />
                  GitHub
                </Link>
              )}
              {site.linkedin && (
                <Link
                  href={site.linkedin}
                  className="group flex items-center gap-2 text-sm font-medium text-zinc-600 transition hover:text-[#0A66C2] dark:text-zinc-400 dark:hover:text-[#0A66C2]"
                >
                  <LinkedInIcon className="h-5 w-5 flex-none fill-[#0A66C2]" />
                  LinkedIn
                </Link>
              )}
              {site.substack && (
                <Link
                  href={site.substack}
                  className="group flex items-center gap-2 text-sm font-medium text-zinc-600 transition hover:text-[#FF6719] dark:text-zinc-400 dark:hover:text-[#FF6719]"
                >
                  <SubstackIcon className="h-5 w-5 flex-none fill-[#FF6719]" />
                  Substack
                </Link>
              )}
              <Link
                href={`mailto:${site.email}`}
                className="group flex items-center gap-2 text-sm font-medium text-zinc-600 transition hover:text-indigo-500 dark:text-zinc-400 dark:hover:text-indigo-400"
              >
                <MailIcon className="h-5 w-5 flex-none fill-indigo-500" />
                Email
              </Link>
            </div>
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
