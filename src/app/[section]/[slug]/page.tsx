import { type Metadata } from 'next'

import { Redirect, redirectMetadata } from '@/components/Redirect'
import { getPaths, getProjectsPage } from '@/lib/content'
import { getAllProjects, projectHref, type Project } from '@/lib/projects'
import { ProjectView, projectMetadata } from '@/views/ProjectView'

// Each project with a Markdown page, at <Projects page address>/<project address>.
// Old addresses, of the Projects page or of a project, redirect to the current one.
// Projects whose page is code have their own folder next to this one.

export const dynamicParams = false

// Folders next to this route; their addresses belong to them.
const CODE_PAGES = ['zapier-or-make']

type Target = { kind: 'page'; project: Project } | { kind: 'redirect'; to: string }

function targets(): Map<string, Target> {
  const projectsPath = getPaths().projects.slice(1)
  const sections = [projectsPath, ...getProjectsPage().oldAddresses.filter((s) => s !== projectsPath)]
  const map = new Map<string, Target>()
  const key = (section: string, slug: string) => `${section}/${slug}`
  const projects = getAllProjects().filter((project) => project.page !== 'none')

  for (const project of projects) {
    if (project.page === 'markdown') map.set(key(projectsPath, project.address), { kind: 'page', project })
  }
  for (const project of projects) {
    const to = projectHref(project)!
    for (const section of sections) {
      for (const address of [project.address, ...project.oldAddresses]) {
        if (CODE_PAGES.includes(address)) continue
        const k = key(section, address)
        if (!map.has(k)) map.set(k, { kind: 'redirect', to })
      }
    }
  }
  return map
}

export function generateStaticParams() {
  return [...targets().keys()].map((k) => {
    const [section, slug] = k.split('/')
    return { section, slug }
  })
}

type Props = { params: Promise<{ section: string; slug: string }> }

async function find(params: Props['params']) {
  const { section, slug } = await params
  return targets().get(`${section}/${slug}`)
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const target = await find(params)
  if (target?.kind === 'page') return projectMetadata(target.project)
  if (target?.kind === 'redirect') return redirectMetadata(target.to)
  return {}
}

export default async function ProjectPage({ params }: Props) {
  const target = await find(params)
  if (target?.kind === 'page') return <ProjectView project={target.project} />
  if (target?.kind === 'redirect') return <Redirect to={target.to} />
  return null
}
