import { Fragment, type ReactNode } from 'react'
import Link from 'next/link'
import { lexer, type Token, type Tokens } from 'marked'

// Renders short Markdown page copy from content/: paragraphs, *italic*,
// **bold**, `code` and [links](/path). Links to other sites open in a new tab.
// Raw HTML is shown as plain text, never run.

const linkClass =
  'font-medium text-indigo-500 hover:text-indigo-600 dark:text-indigo-400 dark:hover:text-indigo-300'

function decode(value: string) {
  return value
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&amp;/g, '&')
}

function isExternal(href: string) {
  return /^(https?:)?\/\//.test(href)
}

function inline(tokens: Token[] | undefined): ReactNode {
  return (tokens ?? []).map((token, i) => <Fragment key={i}>{inlineToken(token)}</Fragment>)
}

function inlineToken(token: Token): ReactNode {
  switch (token.type) {
    case 'strong':
      return <strong>{inline((token as Tokens.Strong).tokens)}</strong>
    case 'em':
      return <em>{inline((token as Tokens.Em).tokens)}</em>
    case 'del':
      return <del>{inline((token as Tokens.Del).tokens)}</del>
    case 'codespan':
      return <code>{decode((token as Tokens.Codespan).text)}</code>
    case 'br':
      return <br />
    case 'link': {
      const t = token as Tokens.Link
      return isExternal(t.href) ? (
        <Link href={t.href} target="_blank" rel="noopener noreferrer" className={linkClass}>
          {inline(t.tokens)}
        </Link>
      ) : (
        <Link href={t.href} className={linkClass}>
          {inline(t.tokens)}
        </Link>
      )
    }
    case 'text': {
      const t = token as Tokens.Text
      return t.tokens ? inline(t.tokens) : decode(t.text)
    }
    default:
      return 'text' in token ? decode(String(token.text)) : decode(token.raw)
  }
}

function paragraphs(markdown: string): Token[][] {
  return lexer(markdown)
    .filter((token) => token.type !== 'space')
    .map((token) => ('tokens' in token && token.tokens ? token.tokens : [token]))
}

// Each paragraph becomes a <p> with the given class.
export function RichText({ markdown, className }: { markdown: string; className?: string }) {
  return (
    <>
      {paragraphs(markdown).map((tokens, i) => (
        <p key={i} className={className}>
          {inline(tokens)}
        </p>
      ))}
    </>
  )
}
