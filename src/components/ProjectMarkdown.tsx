import { Fragment, type ReactNode } from 'react'
import { lexer, type Token, type Tokens } from 'marked'
import { imageSize } from '@/lib/imageSize'
import { type Accent } from '@/lib/projects'

// Turns a project entry's Markdown into the same building blocks the hand-built
// project pages used. A few conventions keep the Markdown plain:
// - "## Heading" starts a section.
// - A list under "Tech Stack" becomes tag pills; under "What I Learned" or
//   "What I'm Learning" it becomes check marks.
// - A list where every item starts with **bold:** becomes a settings panel.
// - ![alt](/images/x.webp "Caption") becomes a captioned screenshot. Add
//   #medium, #phone or #natural to the image path to size it.
// - A code block becomes a bordered diagram box.
// - Under "Links", a paragraph of only links becomes buttons.
// Raw HTML is shown as plain text, never run.

const accents = {
  indigo: {
    link: 'text-indigo-600 hover:text-indigo-500 dark:text-indigo-400 dark:hover:text-indigo-300',
    bullet: 'text-indigo-500',
    th: 'text-indigo-600 dark:text-indigo-400',
    pill: 'bg-indigo-500/10 text-indigo-600 dark:text-indigo-400',
  },
  amber: {
    link: 'text-amber-700 hover:text-amber-600 dark:text-amber-400 dark:hover:text-amber-300',
    bullet: 'text-amber-600',
    th: 'text-amber-700 dark:text-amber-400',
    pill: 'bg-amber-700/10 text-amber-700 dark:text-amber-400',
  },
  orange: {
    link: 'text-orange-700 hover:text-orange-600 dark:text-orange-400 dark:hover:text-orange-300',
    bullet: 'text-orange-600',
    th: 'text-orange-700 dark:text-orange-400',
    pill: 'bg-orange-700/10 text-orange-700 dark:text-orange-400',
  },
} satisfies Record<Accent, Record<string, string>>

const screenshotSizes = {
  wide: 'mx-auto w-full rounded-2xl',
  natural: 'mx-auto rounded-2xl',
  medium: 'mx-auto w-full max-w-md rounded-2xl',
  phone: 'mx-auto w-full max-w-xs rounded-2xl',
}

const paragraphClass = 'text-base leading-7 text-zinc-600 dark:text-zinc-400'

type Ctx = { accent: Accent; section: string }

function isExternal(href: string) {
  return /^https?:\/\//.test(href)
}

function Img({
  href,
  alt,
  className,
  priority,
  fixedSize,
}: {
  href: string
  alt: string
  className: string
  priority?: boolean
  fixedSize?: boolean
}) {
  const [src, size] = href.split('#')
  const dims = imageSize(src)
  // eslint-disable-next-line @next/next/no-img-element
  return (
    <img
      src={src}
      alt={alt}
      width={dims?.width}
      height={dims?.height}
      className={`${className}${size === 'natural' || fixedSize ? '' : ' h-auto'}`}
      loading={priority ? 'eager' : 'lazy'}
      decoding="async"
    />
  )
}

export function ProjectImage({
  src,
  alt,
  className,
  priority,
}: {
  src: string
  alt: string
  className?: string
  priority?: boolean
}) {
  return className ? (
    <Img href={src} alt={alt} className={className} priority={priority} fixedSize />
  ) : (
    <Img href={src} alt={alt} className="w-full rounded-2xl" priority={priority} />
  )
}

function inline(tokens: Token[] | undefined, ctx: Ctx): ReactNode {
  if (!tokens) return null
  return tokens.map((token, i) => <Fragment key={i}>{inlineToken(token, ctx)}</Fragment>)
}

function inlineToken(token: Token, ctx: Ctx): ReactNode {
  switch (token.type) {
    case 'text': {
      const t = token as Tokens.Text
      return t.tokens ? inline(t.tokens, ctx) : decode(t.text)
    }
    case 'escape':
      return decode((token as Tokens.Escape).text)
    case 'strong':
      return (
        <strong className="text-zinc-900 dark:text-zinc-100">{inline((token as Tokens.Strong).tokens, ctx)}</strong>
      )
    case 'em':
      return <em>{inline((token as Tokens.Em).tokens, ctx)}</em>
    case 'del':
      return <del>{inline((token as Tokens.Del).tokens, ctx)}</del>
    case 'codespan':
      return (
        <code className="rounded bg-zinc-200 px-1.5 py-0.5 font-mono text-sm dark:bg-zinc-700">
          {decode((token as Tokens.Codespan).text)}
        </code>
      )
    case 'br':
      return <br />
    case 'link': {
      const t = token as Tokens.Link
      return (
        <a
          href={t.href}
          className={accents[ctx.accent].link}
          {...(isExternal(t.href) || t.href.endsWith('.html') ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
        >
          {inline(t.tokens, ctx)}
        </a>
      )
    }
    case 'image': {
      const t = token as Tokens.Image
      return <Img href={t.href} alt={t.text} className="inline rounded" />
    }
    default:
      return 'raw' in token ? decode(String(token.raw)) : null
  }
}

// marked escapes &, <, > and quotes in text; React escapes again, so undo it.
function decode(text: string) {
  return text
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&amp;/g, '&')
}

function soleImage(token: Token): Tokens.Image | null {
  if (token.type !== 'paragraph') return null
  const parts = (token as Tokens.Paragraph).tokens.filter((t) => !(t.type === 'text' && t.raw.trim() === ''))
  return parts.length === 1 && parts[0].type === 'image' ? (parts[0] as Tokens.Image) : null
}

function onlyLinks(token: Tokens.Paragraph) {
  return token.tokens.every((t) => t.type === 'link' || (t.type === 'text' && t.raw.trim() === ''))
}

function listItemContent(item: Tokens.ListItem, ctx: Ctx): ReactNode {
  return item.tokens.map((t, i) => {
    if (t.type === 'text') return <Fragment key={i}>{inlineToken(t, ctx)}</Fragment>
    if (t.type === 'paragraph') return <Fragment key={i}>{inline((t as Tokens.Paragraph).tokens, ctx)}</Fragment>
    return <Fragment key={i}>{block(t, ctx, null)}</Fragment>
  })
}

function itemInlineTokens(item: Tokens.ListItem): Token[] {
  const first = item.tokens[0]
  if (!first) return []
  return (first as Tokens.Text | Tokens.Paragraph).tokens ?? []
}

function isSettingsList(list: Tokens.List) {
  return list.items.every((item) => {
    const first = itemInlineTokens(item)[0]
    return first?.type === 'strong' && /:\s*$/.test((first as Tokens.Strong).text)
  })
}

function block(token: Token, ctx: Ctx, prev: Token | null): ReactNode {
  const afterImage = prev ? soleImage(prev) !== null || prev.type === 'code' : false
  switch (token.type) {
    case 'space':
    case 'hr':
      return null
    case 'heading': {
      const t = token as Tokens.Heading
      return (
        <h3 className="mt-8 text-lg font-semibold text-zinc-900 dark:text-zinc-100">{inline(t.tokens, ctx)}</h3>
      )
    }
    case 'paragraph': {
      const t = token as Tokens.Paragraph
      const image = soleImage(t)
      if (image) {
        const [, size] = image.href.split('#')
        const sizeClass = screenshotSizes[(size as keyof typeof screenshotSizes) ?? 'wide'] ?? screenshotSizes.wide
        if (image.title) {
          return (
            <figure className="mt-8">
              <Img href={image.href} alt={image.text} className={sizeClass} />
              <figcaption className="mt-3 text-center text-sm text-zinc-500 dark:text-zinc-500">
                {decode(image.title)}
              </figcaption>
            </figure>
          )
        }
        return (
          <div className="mt-12">
            <Img href={image.href} alt={image.text} className={sizeClass} />
          </div>
        )
      }
      if (ctx.section === 'Links' && onlyLinks(t)) {
        return (
          <div className="mt-6 flex flex-wrap gap-4">
            {t.tokens
              .filter((l): l is Tokens.Link => l.type === 'link')
              .map((l, i) => (
                <a
                  key={i}
                  href={l.href}
                  className="rounded-lg bg-zinc-900 px-4 py-2 text-sm font-medium text-white hover:bg-zinc-700 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-300"
                  {...(isExternal(l.href) ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                >
                  {inline(l.tokens, ctx)}
                </a>
              ))}
          </div>
        )
      }
      return <p className={`${afterImage ? 'mt-8' : 'mt-4'} ${paragraphClass}`}>{inline(t.tokens, ctx)}</p>
    }
    case 'blockquote': {
      const t = token as Tokens.Blockquote
      return (
        <div className="mt-4 text-sm leading-6 text-zinc-500 dark:text-zinc-400">
          {t.tokens.map((child, i) =>
            child.type === 'paragraph' ? (
              <p key={i} className={i > 0 ? 'mt-2' : undefined}>
                {inline((child as Tokens.Paragraph).tokens, ctx)}
              </p>
            ) : (
              <Fragment key={i}>{block(child, ctx, null)}</Fragment>
            ),
          )}
        </div>
      )
    }
    case 'code': {
      const t = token as Tokens.Code
      // A code block with a language (```yaml) is shown as code; without one it's a diagram box.
      if (t.lang) {
        return (
          <pre className="mt-6 overflow-x-auto rounded-2xl bg-zinc-900 p-6 text-sm leading-6 text-zinc-100 dark:bg-zinc-800">
            <code className="font-mono">{t.text}</code>
          </pre>
        )
      }
      return (
        <div className="mt-6 rounded-2xl border border-zinc-200 p-6 dark:border-zinc-700">
          <code className="block whitespace-pre-wrap text-sm text-zinc-600 dark:text-zinc-400">{t.text}</code>
        </div>
      )
    }
    case 'list': {
      const t = token as Tokens.List
      if (ctx.section === 'Tech Stack') {
        return (
          <div className="mt-6 flex flex-wrap gap-3">
            {t.items.map((item, i) => (
              <span key={i} className={`rounded-lg px-3 py-1.5 text-sm font-medium ${accents[ctx.accent].pill}`}>
                {listItemContent(item, ctx)}
              </span>
            ))}
          </div>
        )
      }
      if (/^What I('|’)?(m Learning| Learned)/.test(ctx.section)) {
        return (
          <ul className="mt-6">
            {t.items.map((item, i) => (
              <li
                key={i}
                className="relative border-b border-zinc-100 py-3 pl-6 text-zinc-600 dark:border-zinc-800 dark:text-zinc-400"
              >
                <span className="absolute left-0 text-indigo-500">&#10003;</span>
                {listItemContent(item, ctx)}
              </li>
            ))}
          </ul>
        )
      }
      if (!t.ordered && isSettingsList(t)) {
        return (
          <div className="mt-6 rounded-2xl bg-zinc-100 p-6 dark:bg-zinc-800">
            <ul className="space-y-2 text-sm text-zinc-600 dark:text-zinc-400">
              {t.items.map((item, i) => {
                const [label, ...rest] = itemInlineTokens(item)
                return (
                  <li key={i} className="flex justify-between gap-4">
                    <span className="font-medium text-zinc-900 dark:text-zinc-100">
                      {inline((label as Tokens.Strong).tokens, ctx)}
                    </span>
                    <span className="text-right">{inline(trimStart(rest), ctx)}</span>
                  </li>
                )
              })}
            </ul>
          </div>
        )
      }
      if (t.ordered) {
        return (
          <ol className={`mt-4 list-decimal space-y-2 pl-6 ${paragraphClass}`}>
            {t.items.map((item, i) => (
              <li key={i}>{listItemContent(item, ctx)}</li>
            ))}
          </ol>
        )
      }
      return (
        <ul className={`mt-6 space-y-3 ${paragraphClass}`}>
          {t.items.map((item, i) => (
            <li key={i} className="flex gap-3">
              <span className={accents[ctx.accent].bullet}>•</span>
              <span>{listItemContent(item, ctx)}</span>
            </li>
          ))}
        </ul>
      )
    }
    case 'table': {
      const t = token as Tokens.Table
      return (
        <div className="mt-6 overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-zinc-200 dark:border-zinc-700">
                {t.header.map((cell, i) => (
                  <th
                    key={i}
                    className={`py-3 ${i < t.header.length - 1 ? 'pr-4 ' : ''}text-left text-xs font-semibold uppercase tracking-wide ${accents[ctx.accent].th}`}
                  >
                    {inline(cell.tokens, ctx)}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {t.rows.map((row, r) => (
                <tr key={r} className="border-b border-zinc-200 dark:border-zinc-700">
                  {row.map((cell, i) =>
                    i === 0 ? (
                      <td key={i} className="whitespace-nowrap py-3 pr-4 font-medium text-zinc-900 dark:text-zinc-100">
                        {inline(cell.tokens, ctx)}
                      </td>
                    ) : (
                      <td key={i} className={`py-3 ${i < row.length - 1 ? 'pr-4 ' : ''}text-zinc-600 dark:text-zinc-400`}>
                        {inline(cell.tokens, ctx)}
                      </td>
                    ),
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )
    }
    case 'html':
      return <p className={`mt-4 ${paragraphClass}`}>{(token as Tokens.HTML).text}</p>
    default:
      return null
  }
}

function trimStart(tokens: Token[]): Token[] {
  if (tokens[0]?.type === 'text') {
    const first = tokens[0] as Tokens.Text
    return [{ ...first, text: first.text.replace(/^\s+/, ''), tokens: undefined } as Tokens.Text, ...tokens.slice(1)]
  }
  return tokens
}

function blocks(tokens: Token[], ctx: Ctx) {
  const meaningful = tokens.filter((t) => t.type !== 'space')
  return meaningful.map((token, i) => <Fragment key={i}>{block(token, ctx, meaningful[i - 1] ?? null)}</Fragment>)
}

// The body of a project page: sections split at each "## Heading".
export function ProjectBody({ markdown, accent }: { markdown: string; accent: Accent }) {
  const tokens = lexer(markdown)
  const lead: Token[] = []
  const sections: { title: Tokens.Heading; tokens: Token[] }[] = []
  for (const token of tokens) {
    if (token.type === 'heading' && (token as Tokens.Heading).depth <= 2) {
      sections.push({ title: token as Tokens.Heading, tokens: [] })
    } else if (sections.length) {
      sections[sections.length - 1].tokens.push(token)
    } else {
      lead.push(token)
    }
  }

  return (
    <>
      {lead.length > 0 && <div>{blocks(lead, { accent, section: '' })}</div>}
      {sections.length > 0 && (
        <div className="mt-16">
          {sections.map((section, i) => {
            const ctx = { accent, section: decode(section.title.text) }
            return (
              <section key={i} className={i > 0 ? 'mt-12' : undefined}>
                <h2 className="text-2xl font-bold tracking-tight text-zinc-800 dark:text-zinc-100">
                  {inline(section.title.tokens, ctx)}
                </h2>
                {blocks(section.tokens, ctx)}
              </section>
            )
          })}
        </div>
      )}
    </>
  )
}

// The short text under a project's name. Paragraphs only.
export function ProjectIntro({ markdown, accent }: { markdown: string; accent: Accent }) {
  const tokens = lexer(markdown).filter((t) => t.type !== 'space')
  return (
    <>
      {tokens.map((token, i) => {
        if (token.type !== 'paragraph') return <Fragment key={i}>{block(token, { accent, section: '' }, null)}</Fragment>
        const t = token as Tokens.Paragraph
        const linksOnly = onlyLinks(t)
        return (
          <p
            key={i}
            className={
              i === 0
                ? 'mt-6 text-base text-zinc-600 dark:text-zinc-400'
                : linksOnly
                  ? 'mt-4 text-base'
                  : 'mt-4 text-base text-zinc-600 dark:text-zinc-400'
            }
          >
            {inline(t.tokens, { accent, section: '' })}
          </p>
        )
      })}
    </>
  )
}
