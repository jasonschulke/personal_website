// The colors the editor offers. Tailwind only includes classes it can find
// written out in full in the code, so every class for every color is listed
// here. Adding a color means adding a row to each map below and to the
// color options in public/admin/config.yml.

export const COLORS = ['red', 'orange', 'amber', 'yellow', 'lime', 'green', 'emerald', 'teal', 'cyan', 'sky', 'blue', 'indigo', 'violet', 'purple', 'fuchsia', 'pink', 'rose'] as const
export type Color = (typeof COLORS)[number]

export function toColor(value: unknown, fallback: Color): Color {
  return COLORS.find((color) => color === value) ?? fallback
}

// Links, bullets, table headings and tags on a project page.
export const accentClasses: Record<Color, { link: string; bullet: string; th: string; pill: string }> = {
  red: {
    link: 'text-red-600 hover:text-red-500 dark:text-red-400 dark:hover:text-red-300',
    bullet: 'text-red-500',
    th: 'text-red-600 dark:text-red-400',
    pill: 'bg-red-500/10 text-red-600 dark:text-red-400',
  },
  orange: {
    link: 'text-orange-700 hover:text-orange-600 dark:text-orange-400 dark:hover:text-orange-300',
    bullet: 'text-orange-600',
    th: 'text-orange-700 dark:text-orange-400',
    pill: 'bg-orange-700/10 text-orange-700 dark:text-orange-400',
  },
  amber: {
    link: 'text-amber-700 hover:text-amber-600 dark:text-amber-400 dark:hover:text-amber-300',
    bullet: 'text-amber-600',
    th: 'text-amber-700 dark:text-amber-400',
    pill: 'bg-amber-700/10 text-amber-700 dark:text-amber-400',
  },
  yellow: {
    link: 'text-yellow-700 hover:text-yellow-600 dark:text-yellow-400 dark:hover:text-yellow-300',
    bullet: 'text-yellow-600',
    th: 'text-yellow-700 dark:text-yellow-400',
    pill: 'bg-yellow-700/10 text-yellow-700 dark:text-yellow-400',
  },
  lime: {
    link: 'text-lime-700 hover:text-lime-600 dark:text-lime-400 dark:hover:text-lime-300',
    bullet: 'text-lime-600',
    th: 'text-lime-700 dark:text-lime-400',
    pill: 'bg-lime-700/10 text-lime-700 dark:text-lime-400',
  },
  green: {
    link: 'text-green-700 hover:text-green-600 dark:text-green-400 dark:hover:text-green-300',
    bullet: 'text-green-600',
    th: 'text-green-700 dark:text-green-400',
    pill: 'bg-green-700/10 text-green-700 dark:text-green-400',
  },
  emerald: {
    link: 'text-emerald-700 hover:text-emerald-600 dark:text-emerald-400 dark:hover:text-emerald-300',
    bullet: 'text-emerald-600',
    th: 'text-emerald-700 dark:text-emerald-400',
    pill: 'bg-emerald-700/10 text-emerald-700 dark:text-emerald-400',
  },
  teal: {
    link: 'text-teal-700 hover:text-teal-600 dark:text-teal-400 dark:hover:text-teal-300',
    bullet: 'text-teal-600',
    th: 'text-teal-700 dark:text-teal-400',
    pill: 'bg-teal-700/10 text-teal-700 dark:text-teal-400',
  },
  cyan: {
    link: 'text-cyan-700 hover:text-cyan-600 dark:text-cyan-400 dark:hover:text-cyan-300',
    bullet: 'text-cyan-600',
    th: 'text-cyan-700 dark:text-cyan-400',
    pill: 'bg-cyan-700/10 text-cyan-700 dark:text-cyan-400',
  },
  sky: {
    link: 'text-sky-700 hover:text-sky-600 dark:text-sky-400 dark:hover:text-sky-300',
    bullet: 'text-sky-600',
    th: 'text-sky-700 dark:text-sky-400',
    pill: 'bg-sky-700/10 text-sky-700 dark:text-sky-400',
  },
  blue: {
    link: 'text-blue-600 hover:text-blue-500 dark:text-blue-400 dark:hover:text-blue-300',
    bullet: 'text-blue-500',
    th: 'text-blue-600 dark:text-blue-400',
    pill: 'bg-blue-500/10 text-blue-600 dark:text-blue-400',
  },
  indigo: {
    link: 'text-indigo-600 hover:text-indigo-500 dark:text-indigo-400 dark:hover:text-indigo-300',
    bullet: 'text-indigo-500',
    th: 'text-indigo-600 dark:text-indigo-400',
    pill: 'bg-indigo-500/10 text-indigo-600 dark:text-indigo-400',
  },
  violet: {
    link: 'text-violet-600 hover:text-violet-500 dark:text-violet-400 dark:hover:text-violet-300',
    bullet: 'text-violet-500',
    th: 'text-violet-600 dark:text-violet-400',
    pill: 'bg-violet-500/10 text-violet-600 dark:text-violet-400',
  },
  purple: {
    link: 'text-purple-600 hover:text-purple-500 dark:text-purple-400 dark:hover:text-purple-300',
    bullet: 'text-purple-500',
    th: 'text-purple-600 dark:text-purple-400',
    pill: 'bg-purple-500/10 text-purple-600 dark:text-purple-400',
  },
  fuchsia: {
    link: 'text-fuchsia-600 hover:text-fuchsia-500 dark:text-fuchsia-400 dark:hover:text-fuchsia-300',
    bullet: 'text-fuchsia-500',
    th: 'text-fuchsia-600 dark:text-fuchsia-400',
    pill: 'bg-fuchsia-500/10 text-fuchsia-600 dark:text-fuchsia-400',
  },
  pink: {
    link: 'text-pink-600 hover:text-pink-500 dark:text-pink-400 dark:hover:text-pink-300',
    bullet: 'text-pink-500',
    th: 'text-pink-600 dark:text-pink-400',
    pill: 'bg-pink-500/10 text-pink-600 dark:text-pink-400',
  },
  rose: {
    link: 'text-rose-600 hover:text-rose-500 dark:text-rose-400 dark:hover:text-rose-300',
    bullet: 'text-rose-500',
    th: 'text-rose-600 dark:text-rose-400',
    pill: 'bg-rose-500/10 text-rose-600 dark:text-rose-400',
  },
}

// Badges on project cards and pages.
export const badgeClasses: Record<Color, string> = {
  red: 'bg-red-500/10 text-red-600 dark:text-red-400',
  orange: 'bg-orange-500/10 text-orange-600 dark:text-orange-400',
  amber: 'bg-amber-500/10 text-amber-600 dark:text-amber-400',
  yellow: 'bg-yellow-500/10 text-yellow-600 dark:text-yellow-400',
  lime: 'bg-lime-500/10 text-lime-600 dark:text-lime-400',
  green: 'bg-green-500/10 text-green-600 dark:text-green-400',
  emerald: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400',
  teal: 'bg-teal-500/10 text-teal-600 dark:text-teal-400',
  cyan: 'bg-cyan-500/10 text-cyan-600 dark:text-cyan-400',
  sky: 'bg-sky-500/10 text-sky-600 dark:text-sky-400',
  blue: 'bg-blue-500/10 text-blue-600 dark:text-blue-400',
  indigo: 'bg-indigo-500/10 text-indigo-600 dark:text-indigo-400',
  violet: 'bg-violet-500/10 text-violet-600 dark:text-violet-400',
  purple: 'bg-purple-500/10 text-purple-600 dark:text-purple-400',
  fuchsia: 'bg-fuchsia-500/10 text-fuchsia-600 dark:text-fuchsia-400',
  pink: 'bg-pink-500/10 text-pink-600 dark:text-pink-400',
  rose: 'bg-rose-500/10 text-rose-600 dark:text-rose-400',
}

// Testimonial slide backgrounds on the home page.
export const slideClasses: Record<Color, string> = {
  red: 'bg-gradient-to-br from-red-50 to-orange-50 dark:from-red-950/50 dark:to-orange-950/50',
  orange: 'bg-gradient-to-br from-orange-50 to-amber-50 dark:from-orange-950/50 dark:to-amber-950/50',
  amber: 'bg-gradient-to-br from-amber-50 to-yellow-50 dark:from-amber-950/50 dark:to-yellow-950/50',
  yellow: 'bg-gradient-to-br from-yellow-50 to-lime-50 dark:from-yellow-950/50 dark:to-lime-950/50',
  lime: 'bg-gradient-to-br from-lime-50 to-green-50 dark:from-lime-950/50 dark:to-green-950/50',
  green: 'bg-gradient-to-br from-green-50 to-emerald-50 dark:from-green-950/50 dark:to-emerald-950/50',
  emerald: 'bg-gradient-to-br from-emerald-50 to-teal-50 dark:from-emerald-950/50 dark:to-teal-950/50',
  teal: 'bg-gradient-to-br from-teal-50 to-cyan-50 dark:from-teal-950/50 dark:to-cyan-950/50',
  cyan: 'bg-gradient-to-br from-cyan-50 to-sky-50 dark:from-cyan-950/50 dark:to-sky-950/50',
  sky: 'bg-gradient-to-br from-sky-50 to-blue-50 dark:from-sky-950/50 dark:to-blue-950/50',
  blue: 'bg-gradient-to-br from-blue-50 to-indigo-50 dark:from-blue-950/50 dark:to-indigo-950/50',
  indigo: 'bg-gradient-to-br from-indigo-50 to-purple-50 dark:from-indigo-950/50 dark:to-purple-950/50',
  violet: 'bg-gradient-to-br from-violet-50 to-purple-50 dark:from-violet-950/50 dark:to-purple-950/50',
  purple: 'bg-gradient-to-br from-purple-50 to-fuchsia-50 dark:from-purple-950/50 dark:to-fuchsia-950/50',
  fuchsia: 'bg-gradient-to-br from-fuchsia-50 to-pink-50 dark:from-fuchsia-950/50 dark:to-pink-950/50',
  pink: 'bg-gradient-to-br from-pink-50 to-rose-50 dark:from-pink-950/50 dark:to-rose-950/50',
  rose: 'bg-gradient-to-br from-rose-50 to-orange-50 dark:from-rose-950/50 dark:to-orange-950/50',
}
