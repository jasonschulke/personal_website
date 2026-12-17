import { type Metadata } from 'next'
import { Container } from '@/components/Container'
import { ProjectBody, ProjectImage, ProjectIntro } from '@/components/ProjectMarkdown'
import { pageMetadata } from '@/lib/metadata'
import { badgeClasses } from '@/lib/colors'
import { shareImage, type Project } from '@/lib/projects'

// A project's own page, built from the Markdown below its fields in
// content/projects. The route is app/[section]/[slug].

export function projectMetadata(project: Project): Metadata {
  const image = shareImage(project)
  return pageMetadata({
    title: project.title,
    description: project.description,
    image: image ? { url: image, width: 1200, height: 630, alt: project.name } : undefined,
    noindex: project.hideFromSearch,
  })
}

export function ProjectView({ project }: { project: Project }) {
  const badge = project.badge

  return (
    <Container className="mt-9 sm:mt-16">
      <header className="max-w-2xl">
        {project.icon && <ProjectImage src={project.icon} alt={`${project.name}'s app icon`} className="h-20 w-20" priority />}
        <div className={`flex items-center gap-4${project.icon ? ' mt-6' : ''}`}>
          <h1 className="text-4xl font-bold tracking-tight text-zinc-800 sm:text-5xl dark:text-zinc-100">
            {project.name}
          </h1>
          {badge && (
            <span className={`rounded-full px-3 py-1 text-sm font-medium ${badgeClasses[badge.color]}`}>{badge.pageLabel}</span>
          )}
        </div>
        <ProjectIntro markdown={project.intro} accent={project.accent} />
        <p className="mt-3 text-sm font-medium text-zinc-500 dark:text-zinc-400">{project.month}</p>
      </header>

      {project.embed && (
        // Full width on phones, so embedded apps get the whole screen width.
        <div className="-mx-4 mt-12 sm:mx-0">
          <iframe
            src={project.embed}
            className="w-full border-y border-zinc-200 sm:border dark:border-zinc-700"
            style={{ height: '85vh', minHeight: '600px' }}
            title={project.name}
          />
        </div>
      )}

      {project.hero && (
        <div className="mt-12">
          <ProjectImage src={project.hero} alt={project.heroAlt ?? project.name} priority />
        </div>
      )}

      {project.body && <ProjectBody markdown={project.body} accent={project.accent} />}
    </Container>
  )
}
