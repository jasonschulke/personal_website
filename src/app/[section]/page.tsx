import { type Metadata } from 'next'

import { Redirect, redirectMetadata } from '@/components/Redirect'
import { getExperiencePage, getPaths, getProjectsPage } from '@/lib/content'
import { ExperienceView, experienceMetadata } from '@/views/ExperienceView'
import { ProjectsView, projectsMetadata } from '@/views/ProjectsView'

// The Experience and Projects pages. Their addresses are set in the editor
// (each page's "Address"), so this one route serves both, plus a redirect at
// each address they used to have.

export const dynamicParams = false

type Target = { kind: 'experience' } | { kind: 'projects' } | { kind: 'redirect'; to: string }

function targets(): Map<string, Target> {
  const paths = getPaths()
  const map = new Map<string, Target>()
  map.set(paths.experience.slice(1), { kind: 'experience' })
  map.set(paths.projects.slice(1), { kind: 'projects' })
  for (const old of getExperiencePage().oldAddresses) {
    if (!map.has(old)) map.set(old, { kind: 'redirect', to: paths.experience })
  }
  for (const old of getProjectsPage().oldAddresses) {
    if (!map.has(old)) map.set(old, { kind: 'redirect', to: paths.projects })
  }
  return map
}

export function generateStaticParams() {
  return [...targets().keys()].map((section) => ({ section }))
}

type Props = { params: Promise<{ section: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const target = targets().get((await params).section)
  if (target?.kind === 'experience') return experienceMetadata()
  if (target?.kind === 'projects') return projectsMetadata()
  if (target?.kind === 'redirect') return redirectMetadata(target.to)
  return {}
}

export default async function SectionPage({ params }: Props) {
  const target = targets().get((await params).section)
  if (target?.kind === 'experience') return <ExperienceView />
  if (target?.kind === 'projects') return <ProjectsView />
  if (target?.kind === 'redirect') return <Redirect to={target.to} />
  return null
}
