import fs from 'node:fs'
import path from 'node:path'
import matter from 'gray-matter'
import { type Color, toColor } from '@/lib/colors'
import { cleanAddress, getLists, getPaths, type BadgeStyle } from '@/lib/content'

// Project entries live in content/projects/<slug>.md. The CMS at /admin edits
// these files; this module reads them for the projects page, the project
// pages, and the sitemap.

// Tags and badges are lists in content/lists.yml, edited at /admin under
// "Pages and site settings". A tag or badge that isn't in the list is ignored.
export type Accent = Color

// markdown: the page is built from the entry's body.
// custom: the page is code in src/app/projects/<slug>/ and only the card comes from here.
// none: a card with no page behind it.
export type PageKind = 'markdown' | 'custom' | 'none'

export type Project = {
  slug: string
  name: string
  title: string
  description: string
  summary: string
  date: string // YYYY-MM-DD; only the month is shown
  published?: string // YYYY-MM-DD the entry first went on the site; not shown
  updated?: string // YYYY-MM-DD of the last edit; used in the sitemap, not shown
  hidden: boolean // kept off the site while true
  hideFromSearch: boolean // on the site, but search engines are asked not to list it
  month: string // "November 2026"
  address: string // the last part of the page's URL; the file name unless changed
  oldAddresses: string[] // earlier addresses that redirect to this one
  tag?: string
  badge?: BadgeStyle
  cover?: string
  icon?: string
  intro: string
  hero?: string
  heroAlt?: string
  embed?: string
  accent: Accent
  page: PageKind
  body: string
}

const CONTENT_DIR = path.join(process.cwd(), 'content/projects')
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']

function toDateString(value: unknown, file: string): string {
  if (value instanceof Date) return value.toISOString().slice(0, 10)
  if (typeof value === 'string' && /^\d{4}-\d{2}-\d{2}/.test(value)) return value.slice(0, 10)
  throw new Error(`${file}: "date" should look like 2026-11-01, got ${JSON.stringify(value)}`)
}

function optionalDate(value: unknown): string | undefined {
  if (value instanceof Date && !Number.isNaN(value.getTime())) return value.toISOString().slice(0, 10)
  if (typeof value === 'string' && /^\d{4}-\d{2}-\d{2}/.test(value)) return value.slice(0, 10)
  return undefined
}

function optional(value: unknown): string | undefined {
  return typeof value === 'string' && value.trim() !== '' ? value.trim() : undefined
}

function readProject(file: string): Project {
  const slug = file.replace(/\.md$/, '')
  const { data, content } = matter(fs.readFileSync(path.join(CONTENT_DIR, file), 'utf8'))
  const name = optional(data.name)
  if (!name) throw new Error(`content/projects/${file}: "name" is required`)
  const date = toDateString(data.date, `content/projects/${file}`)
  const [year, month] = date.split('-').map(Number)
  const description = optional(data.description) ?? optional(data.summary) ?? ''
  const lists = getLists()
  const tag = lists.tags.find((t) => t === data.tag)
  const badge = lists.badges.find((b) => b.id === data.badge)
  const accent: Accent = toColor(data.accent, 'indigo')
  const page: PageKind = data.page === 'custom' || data.page === 'none' ? data.page : 'markdown'
  // A page that is code lives in a folder named after the file, so its address can't change.
  const where = `projects/${file}`
  const address = page !== 'custom' && optional(data.address) ? cleanAddress(optional(data.address)!, where) : slug
  const listed = Array.isArray(data.oldAddresses)
    ? data.oldAddresses.filter((v): v is string => typeof v === 'string' && v.trim() !== '').map((v) => cleanAddress(v, where))
    : []
  const oldAddresses = [...new Set([slug, ...listed])].filter((a) => a !== address)

  return {
    slug,
    name,
    title: optional(data.title) ?? name,
    description,
    summary: optional(data.summary) ?? description,
    date,
    published: optionalDate(data.published),
    updated: optionalDate(data.updated),
    hidden: data.hidden === true,
    hideFromSearch: data.hide_from_search === true,
    month: `${MONTHS[month - 1]} ${year}`,
    address,
    oldAddresses,
    tag,
    badge,
    cover: optional(data.cover),
    icon: optional(data.icon),
    intro: optional(data.intro) ?? description,
    hero: optional(data.hero),
    heroAlt: optional(data.heroAlt),
    embed: optional(data.embed),
    accent,
    page,
    body: content.trim(),
  }
}

let cached: Project[] | null = null

// Newest first. Entries with the same date keep alphabetical order.
// Entries marked hidden are left out everywhere: the list, their pages and the sitemap.
export function getAllProjects(): Project[] {
  if (!cached) {
    cached = fs
      .readdirSync(CONTENT_DIR)
      .filter((file) => file.endsWith('.md'))
      .sort()
      .map(readProject)
      .filter((project) => !project.hidden)
      .sort((a, b) => b.date.localeCompare(a.date))
    const taken = new Map<string, string>()
    for (const project of cached) {
      for (const address of [project.address, ...project.oldAddresses]) {
        const other = taken.get(address)
        if (other && other !== project.slug) {
          throw new Error(`content/projects: "${project.slug}" and "${other}" both use the address "${address}"`)
        }
        taken.set(address, project.slug)
      }
    }
  }
  return cached
}

export function getProject(slug: string): Project | undefined {
  return getAllProjects().find((project) => project.slug === slug)
}

export function getProjectByAddress(address: string): Project | undefined {
  return getAllProjects().find((project) => project.address === address)
}

export function projectHref(project: Project): string | undefined {
  return project.page === 'none' ? undefined : `${getPaths().projects}/${project.address}`
}

// Link-preview image: a JPG made for sharing if there is one, since some apps
// don't show WebP previews; otherwise the site's default.
export function shareImage(project: Project): string | undefined {
  const candidate = `/images/og/${project.slug}.jpg`
  return fs.existsSync(path.join(process.cwd(), 'public', candidate)) ? candidate : undefined
}
