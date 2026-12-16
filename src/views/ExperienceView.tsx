import { type Metadata } from 'next'

import { CertificateIcon, CertificationList } from '@/components/Certifications'
import { SimpleLayout } from '@/components/SimpleLayout'
import { WorkHistory, type WorkRole } from '@/components/WorkHistory'
import { getCertifications, getExperiencePage, getJobs } from '@/lib/content'
import { pageMetadata } from '@/lib/metadata'

// The page copy is in content/pages/experience.yml, each job in content/jobs
// and each certification in content/certifications. Edit them at /admin.
const page = getExperiencePage()
const certifications = getCertifications()
const workHistory: WorkRole[] = getJobs().map((job) => ({
  title: job.title,
  company: job.company,
  companyUrl: job.url,
  location: job.location,
  period: `${job.start} - ${job.end}`,
  highlights: job.highlights,
  logo: job.logo,
}))

export function experienceMetadata(): Metadata {
  return pageMetadata({ title: page.title, description: page.description })
}


export function ExperienceView() {
  return (
    <SimpleLayout
      title={page.title}
      intro={page.intro}
    >
      <div className="grid gap-12 lg:grid-cols-[1fr_400px] lg:gap-16">
        {/* Work History - Left Column */}
        <div>
          <WorkHistory roles={workHistory} />
        </div>

        {/* Certifications - Right Sidebar */}
        <div className="lg:self-start">
          <div className="rounded-2xl border border-zinc-100 bg-zinc-50 p-6 dark:border-zinc-700/40 dark:bg-zinc-800/50">
            <h2 className="flex items-center gap-4 text-sm font-semibold text-zinc-900 dark:text-zinc-100">
              <div className="flex h-10 w-10 flex-none items-center justify-center rounded-full bg-white dark:bg-zinc-800">
                <CertificateIcon />
              </div>
              <span>{page.certificationsTitle}</span>
            </h2>
            <div className="mt-4 border-t border-zinc-200 dark:border-zinc-700" />
            <CertificationList certifications={certifications} />
          </div>
        </div>
      </div>
    </SimpleLayout>
  )
}
