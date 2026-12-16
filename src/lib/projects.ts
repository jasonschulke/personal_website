import fs from 'node:fs'
import path from 'node:path'
import matter from 'gray-matter'

// Project entries live in content/projects/<slug>.md. The CMS at /admin edits
// these files; this module reads them for the projects page, the project
// pages, and the sitemap.

export const PROJECT_TAGS = ['Apps', 'Tools', 'Hardware'] as const
export type ProjectTag = (typeof PROJECT_TAGS)[number]
export type Accent = 'indigo' | 'amber' | 'orange'
export type Badge = 'soon' | 'pilot'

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
  month: string // "November 2026"
  tag?: ProjectTag
  badge?: Badge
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
  const tag = PROJECT_TAGS.find((t) => t === data.tag)
  const badge = data.badge === 'soon' || data.badge === 'pilot' ? data.badge : undefined
  const accent: Accent = data.accent === 'amber' || data.accent === 'orange' ? data.accent : 'indigo'
  const page: PageKind = data.page === 'custom' || data.page === 'none' ? data.page : 'markdown'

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
    month: `${MONTHS[month - 1]} ${year}`,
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
  }
  return cached
}

export function getProject(slug: string): Project | undefined {
  return getAllProjects().find((project) => project.slug === slug)
}

export function projectHref(project: Project): string | undefined {
  return project.page === 'none' ? undefined : `/projects/${project.slug}`
}

// Link-preview image: a JPG made for sharing if there is one, since some apps
// don't show WebP previews; otherwise the site's default.
export function shareImage(project: Project): string | undefined {
  const candidate = `/images/og/${project.slug}.jpg`
  return fs.existsSync(path.join(process.cwd(), 'public', candidate)) ? candidate : undefined
}
