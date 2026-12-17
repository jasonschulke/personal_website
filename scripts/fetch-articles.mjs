/**
 * Adds new articles from the Substack RSS feed to content/articles, one file each.
 * Run with: node scripts/fetch-articles.mjs
 *
 * Articles already in content/articles (matched by link) are left as they are,
 * so edits made at /admin are kept. Commit the new files to publish them.
 */

import { existsSync, readdirSync, readFileSync, writeFileSync } from 'fs'
import { fileURLToPath } from 'url'
import { dirname, join } from 'path'

const __dirname = dirname(fileURLToPath(import.meta.url))
const OUTPUT_DIR = join(__dirname, '..', 'content', 'articles')
const FEED_URL = 'https://producteducation.substack.com/feed'

function extract(xml, tag) {
  const cdataRe = new RegExp(`<${tag}><!\\[CDATA\\[([\\s\\S]*?)\\]\\]></${tag}>`)
  const plainRe = new RegExp(`<${tag}>([\\s\\S]*?)</${tag}>`)
  const m = xml.match(cdataRe) || xml.match(plainRe)
  return m ? m[1].trim() : ''
}

function cleanDescription(html) {
  let text = html.replace(/<[^>]*>/g, '')
  text = text.replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&#x27;/g, "'")
    .replace(/&\u2019/g, '\u2019')
  if (text.length > 300) text = text.slice(0, 300).trim() + '...'
  return text
}

async function main() {
  console.log('Fetching Substack feed...')

  try {
    const response = await fetch(FEED_URL, {
      headers: { 'User-Agent': 'Mozilla/5.0 (compatible; personal-site-build/1.0)' },
    })

    if (!response.ok) {
      throw new Error(`Feed returned ${response.status}`)
    }

    const xml = await response.text()
    const itemMatches = xml.match(/<item>([\s\S]*?)<\/item>/g)

    if (!itemMatches || itemMatches.length === 0) {
      throw new Error('No items found in feed')
    }

    const articles = itemMatches.map((itemXml) => {
      const enclosureMatch = itemXml.match(/<enclosure[^>]*url="([^"]+)"/)
      const image = enclosureMatch
        ? enclosureMatch[1].replace(/&amp;/g, '&')
        : null

      return {
        title: extract(itemXml, 'title'),
        link: extract(itemXml, 'link'),
        description: cleanDescription(extract(itemXml, 'description')),
        pubDate: extract(itemXml, 'pubDate'),
        image,
      }
    })

    // Links already saved, read from each file's "link:" line.
    const known = new Set(
      readdirSync(OUTPUT_DIR)
        .filter((file) => file.endsWith('.yml'))
        .map((file) => readFileSync(join(OUTPUT_DIR, file), 'utf8').match(/^link: "?([^"\n]+)"?$/m)?.[1]),
    )
    const today = new Date().toISOString().slice(0, 10)
    let added = 0
    for (const article of articles) {
      if (known.has(article.link)) continue
      const slug = article.link.match(/\/p\/([^/?#]+)/)?.[1] ?? article.title.toLowerCase().replace(/[^a-z0-9]+/g, '-')
      const file = join(OUTPUT_DIR, `${slug}.yml`)
      if (existsSync(file)) continue
      // JSON strings are valid YAML, which keeps quotes and colons safe.
      const lines = [
        `title: ${JSON.stringify(article.title)}`,
        `link: ${JSON.stringify(article.link)}`,
        `description: ${JSON.stringify(article.description)}`,
        `date: ${new Date(article.pubDate).toISOString().slice(0, 10)}`,
        ...(article.image ? [`image: ${JSON.stringify(article.image)}`] : []),
        `published: ${today}`,
        `updated: ${today}`,
      ]
      writeFileSync(file, lines.join('\n') + '\n')
      added++
    }
    console.log(`Added ${added} new articles to content/articles`)
  } catch (error) {
    console.warn('Failed to fetch feed:', error.message)
    console.warn('Nothing was changed')
  }
}

main()
