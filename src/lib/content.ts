import fs from 'node:fs'
import path from 'node:path'
import matter from 'gray-matter'
import { toColor, type Color } from '@/lib/colors'

// Site-wide settings, page copy, jobs and certifications live in content/ as
// YAML files. The CMS at /admin edits them; this module reads them at build time.

const CONTENT_DIR = path.join(process.cwd(), 'content')
// gray-matter's own YAML parser, so the site needs no extra package.
const parseYaml = (matter as unknown as { engines: { yaml: { parse: (input: string) => unknown } } }).engines.yaml.parse

function readYaml(file: string): Record<string, unknown> {
  const data = parseYaml(fs.readFileSync(path.join(CONTENT_DIR, file), 'utf8'))
  if (!data || typeof data !== 'object') throw new Error(`content/${file} is empty`)
  return data as Record<string, unknown>
}

function readFolder(folder: string): Array<{ slug: string; data: Record<string, unknown> }> {
  return fs
    .readdirSync(path.join(CONTENT_DIR, folder))
    .filter((file) => /\.ya?ml$/.test(file))
    .map((file) => ({ slug: file.replace(/\.ya?ml$/, ''), data: readYaml(`${folder}/${file}`) }))
}

function text(data: Record<string, unknown>, key: string, file: string): string {
  const value = data[key]
  if (typeof value === 'number') return String(value)
  if (typeof value !== 'string' || value.trim() === '') {
    throw new Error(`content/${file}: "${key}" is required`)
  }
  return value.trim()
}

function optional(data: Record<string, unknown>, key: string): string | undefined {
  const value = data[key]
  if (typeof value === 'number') return String(value)
  return typeof value === 'string' && value.trim() !== '' ? value.trim() : undefined
}

function list(data: Record<string, unknown>, key: string): Array<Record<string, unknown>> {
  const value = data[key]
  return Array.isArray(value) ? value.filter((item) => item && typeof item === 'object') : []
}

function strings(data: Record<string, unknown>, key: string): string[] {
  const value = data[key]
  return Array.isArray(value)
    ? value.filter((item): item is string => typeof item === 'string' && item.trim() !== '').map((item) => item.trim())
    : []
}

// A date field as YYYY-MM-DD, whether YAML read it as a date or a string.
export function dateString(value: unknown): string | undefined {
  if (value instanceof Date && !Number.isNaN(value.getTime())) return value.toISOString().slice(0, 10)
  if (typeof value === 'string' && /^\d{4}-\d{2}-\d{2}/.test(value)) return value.slice(0, 10)
  return undefined
}

export type Site = {
  name: string
  tagline: string
  description: string
  searchSummary: string
  avatar: string
  links: SiteLink[]
  knowsAbout: string[] // topics for search engines, from "knows_about"
  sameAs: string[] // other profiles for search engines, from "same_as"
  updated?: string
}

// The icons a link can use. Each needs an icon in the code, so adding a new
// kind means adding it here, in SiteLinks.tsx and in public/admin/config.yml.
export const LINK_ICONS = ['github', 'linkedin', 'substack', 'x', 'instagram', 'email', 'website'] as const
export type LinkIcon = (typeof LINK_ICONS)[number]

export type SiteLink = {
  label: string
  url: string // as written in the editor
  href: string // the link itself: an email address becomes mailto:
  icon: LinkIcon
}

function siteLink(item: Record<string, unknown>, file: string): SiteLink {
  const label = text(item, 'label', file)
  const url = text(item, 'url', file)
  const icon = LINK_ICONS.find((name) => name === item.icon) ?? (url.includes('@') ? 'email' : 'website')
  const isEmail = icon === 'email' || url.startsWith('mailto:')
  return { label, url, icon, href: isEmail && !url.startsWith('mailto:') ? `mailto:${url}` : url }
}

export function getSite(): Site {
  const file = 'site.yml'
  const data = readYaml(file)
  return {
    name: text(data, 'name', file),
    tagline: text(data, 'tagline', file),
    description: text(data, 'description', file),
    searchSummary: optional(data, 'searchSummary') ?? text(data, 'description', file),
    avatar: text(data, 'avatar', file),
    links: list(data, 'links').map((item, i) => siteLink(item, `${file} link ${i + 1}`)),
    knowsAbout: strings(data, 'knows_about'),
    sameAs: strings(data, 'same_as'),
    updated: dateString(data.updated),
  }
}

export type Testimonial = {
  quote: string
  author: string
  title?: string
  url?: string
  photo?: string
  color: Color
}

export type HomePage = {
  menuLabel: string
  heading: string
  intro: string
  heroImage?: string
  heroImageAlt: string
  testimonials: Testimonial[]
  sections: Array<{ heading: string; body: string }>
  recentWorkTitle: string
  recentWorkButton: string
  certificationsTitle: string
  certificationsButton: string
  updated?: string
}

export function getHomePage(): HomePage {
  const file = 'pages/home.yml'
  const data = readYaml(file)
  return {
    menuLabel: optional(data, 'menuLabel') ?? 'Home',
    heading: text(data, 'heading', file),
    intro: optional(data, 'intro') ?? '',
    heroImage: optional(data, 'heroImage'),
    heroImageAlt: optional(data, 'heroImageAlt') ?? '',
    testimonials: list(data, 'testimonials').map((item, i) => ({
      quote: text(item, 'quote', `${file} testimonial ${i + 1}`),
      author: text(item, 'author', `${file} testimonial ${i + 1}`),
      title: optional(item, 'title'),
      url: optional(item, 'url'),
      photo: optional(item, 'photo'),
      color: toColor(item.color, 'indigo'),
    })),
    sections: list(data, 'sections').map((item, i) => ({
      heading: text(item, 'heading', `${file} section ${i + 1}`),
      body: optional(item, 'body') ?? '',
    })),
    recentWorkTitle: optional(data, 'recentWorkTitle') ?? 'Recent Work',
    recentWorkButton: optional(data, 'recentWorkButton') ?? 'View All Experience',
    certificationsTitle: optional(data, 'certificationsTitle') ?? 'Certifications',
    certificationsButton: optional(data, 'certificationsButton') ?? 'View All Certifications',
    updated: dateString(data.updated),
  }
}

// Page addresses. Each page's address is set in the editor; the old ones keep
// working as redirects. These names are taken by other parts of the site.
const RESERVED_ADDRESSES = ['admin', 'images', 'articles', '_next', 'og-image', 'robots', 'sitemap', '404', 'index']

// A page address as a lowercase word or words joined by hyphens, like "work"
// or "personal-projects". A leading or trailing slash is ignored.
export function cleanAddress(value: string, file: string): string {
  const address = value.trim().replace(/^\/+|\/+$/g, '').toLowerCase()
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(address)) {
    throw new Error(`content/${file}: the address "${value}" should be lowercase letters, numbers and hyphens, like "personal-projects"`)
  }
  if (RESERVED_ADDRESSES.includes(address)) {
    throw new Error(`content/${file}: the address "${address}" is already used by another part of the site`)
  }
  return address
}

function pageAddress(data: Record<string, unknown>, fallback: string, file: string): string {
  const value = optional(data, 'address')
  return value ? cleanAddress(value, file) : fallback
}

// Earlier addresses that should send visitors to the current one. The page's
// original address is always included once it has been changed.
function oldAddresses(data: Record<string, unknown>, original: string, file: string): string[] {
  const current = pageAddress(data, original, file)
  const listed = strings(data, 'oldAddresses').map((value) => cleanAddress(value, file))
  return [...new Set([original, ...listed])].filter((address) => address !== current)
}

export type ExperiencePage = {
  menuLabel: string
  address: string
  oldAddresses: string[]
  title: string
  intro: string
  description: string
  certificationsTitle: string
  updated?: string
}

export function getExperiencePage(): ExperiencePage {
  const file = 'pages/experience.yml'
  const data = readYaml(file)
  const intro = optional(data, 'intro') ?? ''
  return {
    menuLabel: optional(data, 'menuLabel') ?? text(data, 'title', file),
    address: pageAddress(data, 'experience', file),
    oldAddresses: oldAddresses(data, 'experience', file),
    title: text(data, 'title', file),
    intro,
    description: optional(data, 'description') ?? intro,
    certificationsTitle: optional(data, 'certificationsTitle') ?? 'Certifications',
    updated: dateString(data.updated),
  }
}

export type ProjectsPage = {
  menuLabel: string
  address: string
  oldAddresses: string[]
  title: string
  intro: string
  description: string
  writingTitle: string
  writingIntro: string
  allFilterLabel: string
  writingFilterLabel: string
  writingMoreLabel: string
  updated?: string
}

export function getProjectsPage(): ProjectsPage {
  const file = 'pages/projects.yml'
  const data = readYaml(file)
  const intro = optional(data, 'intro') ?? ''
  return {
    menuLabel: optional(data, 'menuLabel') ?? text(data, 'title', file),
    address: pageAddress(data, 'projects', file),
    oldAddresses: oldAddresses(data, 'projects', file),
    title: text(data, 'title', file),
    intro,
    description: optional(data, 'description') ?? intro,
    writingTitle: optional(data, 'writingTitle') ?? '',
    writingIntro: optional(data, 'writingIntro') ?? '',
    allFilterLabel: optional(data, 'allFilterLabel') ?? 'All',
    writingFilterLabel: optional(data, 'writingFilterLabel') ?? 'Writing',
    writingMoreLabel: optional(data, 'writingMoreLabel') ?? 'Show more',
    updated: dateString(data.updated),
  }
}

export type Job = {
  slug: string
  company: string
  title: string
  url?: string
  location: string
  start: string
  end: string
  logo?: string
  showOnHome: boolean
  highlights: string[]
  published?: string
  updated?: string
}

// Newest first: by start year, then by end year with "Present" last of all.
export function getJobs(): Job[] {
  const endRank = (end: string) => (/^\d+$/.test(end) ? Number(end) : Infinity)
  return readFolder('jobs')
    .map(({ slug, data }) => {
      const file = `jobs/${slug}.yml`
      return {
        slug,
        company: text(data, 'company', file),
        title: text(data, 'title', file),
        url: optional(data, 'url'),
        location: optional(data, 'location') ?? '',
        start: text(data, 'start', file),
        end: optional(data, 'end') ?? 'Present',
        logo: optional(data, 'logo'),
        showOnHome: data.showOnHome === true,
        highlights: strings(data, 'highlights'),
        published: dateString(data.published),
        updated: dateString(data.updated),
      }
    })
    .sort(
      (a, b) =>
        Number(b.start) - Number(a.start) ||
        endRank(b.end) - endRank(a.end) ||
        a.company.localeCompare(b.company),
    )
}

export type Certification = {
  slug: string
  name: string
  issuer: string
  year: string
  url?: string
  logo?: string
  showOnHome: boolean
  position: number
  published?: string
  updated?: string
}

// Newest year first; within a year, by the position number (lowest first).
export function getCertifications(): Certification[] {
  return readFolder('certifications')
    .map(({ slug, data }) => {
      const file = `certifications/${slug}.yml`
      const position = Number(data.position)
      return {
        slug,
        name: text(data, 'name', file),
        issuer: text(data, 'issuer', file),
        year: text(data, 'year', file),
        url: optional(data, 'url'),
        logo: optional(data, 'logo'),
        showOnHome: data.showOnHome === true,
        position: Number.isFinite(position) ? position : 999,
        published: dateString(data.published),
        updated: dateString(data.updated),
      }
    })
    .sort((a, b) => Number(b.year) - Number(a.year) || a.position - b.position || a.name.localeCompare(b.name))
}

export type NavItem = { href: string; label: string }

// Where the Experience and Projects pages are, from each page's "Address".
export type Paths = { experience: string; projects: string }

export function getPaths(): Paths {
  const experience = getExperiencePage().address
  const projects = getProjectsPage().address
  if (experience === projects) {
    throw new Error(`content/pages: the Experience and Projects pages both use the address "${experience}"`)
  }
  return { experience: `/${experience}`, projects: `/${projects}` }
}

// The menu at the top and bottom of every page. The labels are each page's
// "Menu label" and the addresses each page's "Address".
export function getNavigation(): NavItem[] {
  const paths = getPaths()
  return [
    { href: '/', label: getHomePage().menuLabel },
    { href: paths.experience, label: getExperiencePage().menuLabel },
    { href: paths.projects, label: getProjectsPage().menuLabel },
  ]
}

// Tags and badges for projects, from content/lists.yml.
export type BadgeStyle = {
  id: string
  label: string // on project cards
  pageLabel: string // on the project's own page
  color: Color
  upcoming: boolean // cards with this badge go in the row above the main grid
}

export type Lists = { tags: string[]; badges: BadgeStyle[] }

let listsCache: Lists | null = null

export function getLists(): Lists {
  if (!listsCache) {
    const file = 'lists.yml'
    const data = readYaml(file)
    const tags = [...new Set(list(data, 'tags').map((item, i) => text(item, 'name', `${file} tag ${i + 1}`)))]
    const badges = list(data, 'badges').map((item, i) => {
      const where = `${file} badge ${i + 1}`
      const label = text(item, 'label', where)
      return {
        id: optional(item, 'id') ?? label,
        label,
        pageLabel: optional(item, 'pageLabel') ?? label,
        color: toColor(item.color, 'indigo'),
        upcoming: item.upcoming === true,
      }
    })
    listsCache = { tags, badges }
  }
  return listsCache
}

// Articles in the Writing list on the Projects page, newest first. An article
// with a body has its own page at /articles/<file name>; one without links out.
export type Article = {
  slug: string
  title: string
  link?: string // where the article was published, if anywhere
  href: string // where the Writing list sends visitors
  description: string
  date: string // YYYY-MM-DD
  image?: string
  body: string // Markdown; empty for articles that only link out
  seoTitle?: string
  seoDescription?: string
  canonicalUrl?: string
  hideFromSearch: boolean
  published?: string
  updated?: string
}

export function articleHref(slug: string): string {
  return `/articles/${slug}`
}

export function getArticles(): Article[] {
  return readFolder('articles')
    .filter(({ data }) => data.hidden !== true)
    .map(({ slug, data }) => {
      const file = `articles/${slug}.yml`
      const date = dateString(data.date)
      if (!date) throw new Error(`content/${file}: "date" should look like 2026-07-14`)
      const body = optional(data, 'body') ?? ''
      // Without a body there is no page here, so the link is required.
      const link = body ? optional(data, 'link') : text(data, 'link', file)
      return {
        slug,
        title: text(data, 'title', file),
        link,
        href: body ? articleHref(slug) : link!,
        description: optional(data, 'description') ?? '',
        date,
        image: optional(data, 'image'),
        body,
        seoTitle: optional(data, 'seo_title'),
        seoDescription: optional(data, 'seo_description'),
        canonicalUrl: optional(data, 'canonical_url'),
        hideFromSearch: data.hide_from_search === true,
        published: dateString(data.published),
        updated: dateString(data.updated),
      }
    })
    .sort((a, b) => b.date.localeCompare(a.date) || a.title.localeCompare(b.title))
}

// Articles that have their own page on this site.
export function getArticlePages(): Article[] {
  return getArticles().filter((article) => article.body !== '')
}
