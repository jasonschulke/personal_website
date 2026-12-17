import { type Metadata } from 'next'
import Link from 'next/link'
import { Container } from '@/components/Container'
import { ProjectFilter } from '@/components/ProjectFilter'
import { ProjectImage } from '@/components/ProjectMarkdown'
import { RichText } from '@/components/RichText'
import { WritingList, type WritingItem } from '@/components/WritingList'
import { badgeClasses } from '@/lib/colors'
import { getArticles, getLists, getProjectsPage } from '@/lib/content'
import { pageMetadata } from '@/lib/metadata'
import { getAllProjects, projectHref, type Project } from '@/lib/projects'

// The page copy is in content/pages/projects.yml. Edit it at /admin.
const page = getProjectsPage()

export function projectsMetadata(): Metadata {
  return pageMetadata({ title: page.title, description: page.description })
}

// Projects come from content/projects, newest first. Edit them at /admin.
const projects = getAllProjects()

// Unreleased projects get their own row of compact cards above the main grid.
// Which badges put a card there is set in the badge list at /admin.
const upcomingProjects = projects.filter((project) => project.badge?.upcoming)
const releasedProjects = projects.filter((project) => !project.badge?.upcoming)
// Filter pills on the page follow the order of the tag list, and only for tags in use.
const tagsInUse = getLists().tags.filter((tag) => projects.some((project) => project.tag === tag))
// Articles, each in content/articles. One with a body links to its own page
// on this site; the rest link out to where they were published.
const articles: WritingItem[] = getArticles().map((article) => ({
  title: article.title,
  link: article.href,
  description: article.description,
  date: article.date,
  image: article.image,
}))

function ProjectBadge({ badge }: { badge: NonNullable<Project['badge']> }) {
  return (
    <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${badgeClasses[badge.color]}`}>
      {badge.label}
    </span>
  )
}

function ProjectCardInner({ project }: { project: Project }) {
  const date = project.month

  return (
    <>
      {project.cover ? (
        <div className="aspect-[16/9] overflow-hidden">
          <ProjectImage
            src={project.cover}
            alt={project.name}
            className="h-full w-full object-cover transition group-hover:scale-105"
          />
        </div>
      ) : (
        <div className="flex aspect-[16/9] items-center justify-center bg-zinc-200 dark:bg-zinc-700">
          <span className="text-4xl font-bold text-zinc-400 dark:text-zinc-500">
            {project.name[0]}
          </span>
        </div>
      )}
      <div className="flex flex-1 flex-col p-6">
        <div className="flex items-center gap-3">
          <h3 className="text-lg font-semibold text-zinc-900 dark:text-zinc-100">
            {project.name}
          </h3>
          {project.badge && <ProjectBadge badge={project.badge} />}
        </div>
        {date && (
          <p className="mt-1 text-xs font-medium text-zinc-500 dark:text-zinc-400">
            {[date, project.tag].filter(Boolean).join(' · ')}
          </p>
        )}
        {project.summary && (
          <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
            {project.summary}
          </p>
        )}
      </div>
    </>
  )
}

function ProjectCard({ project }: { project: Project }) {
  const baseClass =
    'group relative flex flex-col overflow-hidden rounded-2xl bg-zinc-100 transition dark:bg-zinc-800'

  const href = projectHref(project)
  if (href) {
    return (
      <Link
        href={href}
        className={`${baseClass} hover:bg-zinc-200 dark:hover:bg-zinc-700`}
      >
        <ProjectCardInner project={project} />
      </Link>
    )
  }

  return (
    <div className={baseClass}>
      <ProjectCardInner project={project} />
    </div>
  )
}

function UpcomingCardInner({ project }: { project: Project }) {
  const date = project.month

  return (
    <>
      {project.cover ? (
        <div className="aspect-[4/3] w-28 flex-none overflow-hidden rounded-xl sm:w-32">
          <ProjectImage
            src={project.cover}
            alt={project.name}
            className="h-full w-full object-cover transition group-hover:scale-105"
          />
        </div>
      ) : (
        <div className="flex aspect-[4/3] w-28 flex-none items-center justify-center rounded-xl bg-zinc-200 sm:w-32 dark:bg-zinc-700">
          <span className="text-2xl font-bold text-zinc-400 dark:text-zinc-500">
            {project.name[0]}
          </span>
        </div>
      )}
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-3">
          <h3 className="text-base font-semibold text-zinc-900 dark:text-zinc-100">
            {project.name}
          </h3>
          {project.badge && <ProjectBadge badge={project.badge} />}
        </div>
        {date && (
          <p className="mt-0.5 text-xs font-medium text-zinc-500 dark:text-zinc-400">
            {[date, project.tag].filter(Boolean).join(' · ')}
          </p>
        )}
        {project.summary && (
          <p className="mt-1 line-clamp-2 text-sm text-zinc-600 dark:text-zinc-400">
            {project.summary}
          </p>
        )}
      </div>
    </>
  )
}

function UpcomingCard({ project }: { project: Project }) {
  const baseClass =
    'group relative flex items-center gap-4 overflow-hidden rounded-2xl border border-dashed border-zinc-300 p-3 transition dark:border-zinc-700'

  const href = projectHref(project)
  if (href) {
    return (
      <Link
        href={href}
        className={`${baseClass} hover:bg-zinc-100 dark:hover:bg-zinc-800`}
      >
        <UpcomingCardInner project={project} />
      </Link>
    )
  }

  return (
    <div className={baseClass}>
      <UpcomingCardInner project={project} />
    </div>
  )
}

export function ProjectsView() {
  return (
    <Container className="mt-9 sm:mt-16">
      <header className="max-w-2xl">
        <h1 className="text-4xl font-bold tracking-tight text-zinc-800 sm:text-5xl dark:text-zinc-100">
          {page.title}
        </h1>
        <RichText markdown={page.intro} className="mt-6 text-base text-zinc-600 dark:text-zinc-400" />
      </header>

      <ProjectFilter
        allLabel={page.allFilterLabel}
        writingLabel={page.writingFilterLabel}
        tags={[...tagsInUse]}
        upcoming={upcomingProjects.map((project) => ({
          key: project.slug,
          tag: project.tag,
          node: <UpcomingCard project={project} />,
        }))}
        released={releasedProjects.map((project) => ({
          key: project.slug,
          tag: project.tag,
          node: <ProjectCard project={project} />,
        }))}
        writing={
          <>
            <h2 className="text-2xl font-bold tracking-tight text-zinc-800 dark:text-zinc-100">
              {page.writingTitle}
            </h2>
            <RichText
              markdown={page.writingIntro}
              className="mt-4 max-w-2xl text-base text-zinc-600 dark:text-zinc-400"
            />
            <WritingList articles={articles} moreLabel={page.writingMoreLabel} />
          </>
        }
      />
    </Container>
  )
}
