import Link from 'next/link'

import { type Certification } from '@/lib/content'

export function CertificateIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className="h-6 w-6"
    >
      <path
        d="M9 12.75 11.25 15 15 9.75M21 12c0 1.268-.63 2.39-1.593 3.068a3.745 3.745 0 0 1-1.043 3.296 3.745 3.745 0 0 1-3.296 1.043A3.745 3.745 0 0 1 12 21c-1.268 0-2.39-.63-3.068-1.593a3.746 3.746 0 0 1-3.296-1.043 3.745 3.745 0 0 1-1.043-3.296A3.745 3.745 0 0 1 3 12c0-1.268.63-2.39 1.593-3.068a3.745 3.745 0 0 1 1.043-3.296 3.746 3.746 0 0 1 3.296-1.043A3.746 3.746 0 0 1 12 3c1.268 0 2.39.63 3.068 1.593a3.746 3.746 0 0 1 3.296 1.043 3.746 3.746 0 0 1 1.043 3.296A3.745 3.745 0 0 1 21 12Z"
        className="fill-zinc-100 stroke-zinc-400 dark:fill-zinc-100/10 dark:stroke-zinc-500"
      />
    </svg>
  )
}

function CertificationInner({ certification }: { certification: Certification }) {
  return (
    <>
      <div className="relative mt-1 flex h-10 w-10 flex-none items-center justify-center">
        {certification.logo && (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={certification.logo}
            alt={certification.issuer}
            className="h-7 w-7 object-contain transition group-hover:scale-105"
          />
        )}
      </div>
      <dl className="flex flex-auto flex-wrap gap-x-2">
        <dt className="sr-only">Certification</dt>
        <dd className="w-full flex-none text-sm font-medium text-zinc-900 group-hover:text-indigo-500 dark:text-zinc-100 dark:group-hover:text-indigo-400">
          {certification.name}
        </dd>
        <dt className="sr-only">Issuer</dt>
        <dd className="text-xs text-zinc-500 dark:text-zinc-400">{certification.issuer}</dd>
        <dt className="sr-only">Year</dt>
        <dd className="ml-auto text-xs text-zinc-400 dark:text-zinc-500">{certification.year}</dd>
      </dl>
    </>
  )
}

export function CertificationList({ certifications }: { certifications: Certification[] }) {
  return (
    <ol className="mt-4 space-y-4">
      {certifications.map((certification) => (
        <li key={certification.slug}>
          {certification.url ? (
            <Link
              href={certification.url}
              target="_blank"
              rel="noopener noreferrer"
              className="group flex gap-4"
            >
              <CertificationInner certification={certification} />
            </Link>
          ) : (
            <div className="group flex gap-4">
              <CertificationInner certification={certification} />
            </div>
          )}
        </li>
      ))}
    </ol>
  )
}
