import Link from 'next/link'

import {
  GitHubIcon,
  GlobeIcon,
  InstagramIcon,
  LinkedInIcon,
  MailIcon,
  SubstackIcon,
  XIcon,
} from '@/components/SocialIcons'
import { type LinkIcon, type SiteLink } from '@/lib/content'

// The links under the home page intro, from "Links" in Site settings at /admin.
// Each kind of icon has its own color; Tailwind needs every class written out.
const styles: Record<LinkIcon, { Icon: typeof GitHubIcon; link: string; icon: string }> = {
  github: {
    Icon: GitHubIcon,
    link: 'hover:text-zinc-900 dark:hover:text-zinc-100',
    icon: 'fill-zinc-800 dark:fill-zinc-300',
  },
  linkedin: {
    Icon: LinkedInIcon,
    link: 'hover:text-[#0A66C2] dark:hover:text-[#0A66C2]',
    icon: 'fill-[#0A66C2]',
  },
  substack: {
    Icon: SubstackIcon,
    link: 'hover:text-[#FF6719] dark:hover:text-[#FF6719]',
    icon: 'fill-[#FF6719]',
  },
  x: {
    Icon: XIcon,
    link: 'hover:text-zinc-900 dark:hover:text-zinc-100',
    icon: 'fill-zinc-800 dark:fill-zinc-300',
  },
  instagram: {
    Icon: InstagramIcon,
    link: 'hover:text-[#E4405F] dark:hover:text-[#E4405F]',
    icon: 'fill-[#E4405F]',
  },
  email: {
    Icon: MailIcon,
    link: 'hover:text-indigo-500 dark:hover:text-indigo-400',
    icon: 'fill-indigo-500',
  },
  website: {
    Icon: GlobeIcon,
    link: 'hover:text-indigo-500 dark:hover:text-indigo-400',
    icon: 'fill-indigo-500',
  },
}

export function SiteLinks({ links }: { links: SiteLink[] }) {
  if (links.length === 0) return null
  return (
    <div className="mt-8 flex flex-wrap gap-x-6 gap-y-3">
      {links.map((link) => {
        const { Icon, link: linkClass, icon } = styles[link.icon]
        return (
          <Link
            key={`${link.icon}-${link.href}`}
            href={link.href}
            className={`group flex items-center gap-2 text-sm font-medium text-zinc-600 transition ${linkClass} dark:text-zinc-400`}
          >
            <Icon className={`h-5 w-5 flex-none ${icon}`} />
            {link.label}
          </Link>
        )
      })}
    </div>
  )
}
