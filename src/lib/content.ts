import fs from 'node:fs'
import path from 'node:path'
import matter from 'gray-matter'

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
  email: string
  github?: string
  linkedin?: string
  substack?: string
  updated?: string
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
    email: text(data, 'email', file),
    github: optional(data, 'github'),
    linkedin: optional(data, 'linkedin'),
    substack: optional(data, 'substack'),
    updated: dateString(data.updated),
  }
}

export type Testimonial = {
  quote: string
  author: string
  title?: string
  url?: string
  photo?: string
  color: 'indigo' | 'rose'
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
      color: item.color === 'rose' ? 'rose' : 'indigo',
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

export type ExperiencePage = {
  menuLabel: string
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
    title: text(data, 'title', file),
    intro,
    description: optional(data, 'description') ?? intro,
    certificationsTitle: optional(data, 'certificationsTitle') ?? 'Certifications',
    updated: dateString(data.updated),
  }
}

export type ProjectsPage = {
  menuLabel: string
  title: string
  intro: string
  description: string
  writingTitle: string
  writingIntro: string
  allFilterLabel: string
  writingFilterLabel: string
  updated?: string
}

export function getProjectsPage(): ProjectsPage {
  const file = 'pages/projects.yml'
  const data = readYaml(file)
  const intro = optional(data, 'intro') ?? ''
  return {
    menuLabel: optional(data, 'menuLabel') ?? text(data, 'title', file),
    title: text(data, 'title', file),
    intro,
    description: optional(data, 'description') ?? intro,
    writingTitle: optional(data, 'writingTitle') ?? '',
    writingIntro: optional(data, 'writingIntro') ?? '',
    allFilterLabel: optional(data, 'allFilterLabel') ?? 'All',
    writingFilterLabel: optional(data, 'writingFilterLabel') ?? 'Writing',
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

// The menu at the top and bottom of every page. The labels are each page's
// "Menu label"; the addresses are fixed because each page is code.
export function getNavigation(): NavItem[] {
  return [
    { href: '/', label: getHomePage().menuLabel },
    { href: '/experience', label: getExperiencePage().menuLabel },
    { href: '/projects', label: getProjectsPage().menuLabel },
  ]
}
