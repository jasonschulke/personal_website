import { type MetadataRoute } from 'next'
import { getAllProjects } from '@/lib/projects'

export const dynamic = 'force-static'

const baseUrl = 'https://jasonschulke.com'

// Every project entry with a page, Markdown or code, is in the sitemap.
function projectPaths() {
  return getAllProjects()
    .filter((project) => project.page !== 'none')
    .map((project) => `/projects/${project.slug}`)
    .sort()
}

export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date()

  return [
    { url: baseUrl, lastModified, changeFrequency: 'monthly', priority: 1 },
    { url: `${baseUrl}/experience`, lastModified, changeFrequency: 'monthly', priority: 0.8 },
    { url: `${baseUrl}/projects`, lastModified, changeFrequency: 'monthly', priority: 0.8 },
    ...projectPaths().map((projectPath) => ({
      url: `${baseUrl}${projectPath}`,
      lastModified,
      changeFrequency: 'monthly' as const,
      priority: 0.7,
    })),
  ]
}
