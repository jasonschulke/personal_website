import { type MetadataRoute } from 'next'
import {
  getCertifications,
  getExperiencePage,
  getHomePage,
  getArticles,
  getJobs,
  getPaths,
  getProjectsPage,
  getSite,
} from '@/lib/content'
import { getAllProjects, projectHref } from '@/lib/projects'

export const dynamic = 'force-static'

const baseUrl = 'https://jasonschulke.com'

// The newest of the given YYYY-MM-DD dates, or the build date if none is set.
function latest(...dates: Array<string | undefined>): Date {
  const known = dates.filter((date): date is string => Boolean(date)).sort()
  return known.length > 0 ? new Date(known[known.length - 1]) : new Date()
}

// Every project entry with a page, Markdown or code, is in the sitemap, dated
// by its "Last updated" field.
export default function sitemap(): MetadataRoute.Sitemap {
  const siteUpdated = getSite().updated
  const jobs = getJobs()
  const certifications = getCertifications()
  const projects = getAllProjects().filter((project) => project.page !== 'none')
  const paths = getPaths()

  return [
    {
      url: baseUrl,
      lastModified: latest(
        siteUpdated,
        getHomePage().updated,
        ...jobs.filter((job) => job.showOnHome).map((job) => job.updated),
        ...certifications.filter((c) => c.showOnHome).map((c) => c.updated),
      ),
      changeFrequency: 'monthly',
      priority: 1,
    },
    {
      url: `${baseUrl}${paths.experience}`,
      lastModified: latest(
        siteUpdated,
        getExperiencePage().updated,
        ...jobs.map((job) => job.updated),
        ...certifications.map((c) => c.updated),
      ),
      changeFrequency: 'monthly',
      priority: 0.8,
    },
    {
      url: `${baseUrl}${paths.projects}`,
      lastModified: latest(
        siteUpdated,
        getProjectsPage().updated,
        ...projects.map((p) => p.updated),
        ...getArticles().map((a) => a.updated),
      ),
      changeFrequency: 'monthly',
      priority: 0.8,
    },
    ...projects
      .sort((a, b) => a.slug.localeCompare(b.slug))
      .map((project) => ({
        url: `${baseUrl}${projectHref(project)}`,
        lastModified: latest(project.updated),
        changeFrequency: 'monthly' as const,
        priority: 0.7,
      })),
  ]
}
