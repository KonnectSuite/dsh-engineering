/**
 * The authored electrical and CAD corpus, and the BM25-lite search over it.
 *
 * The corpus is this bundle's own words: the plugin's prose is GPL-3.0 and is
 * not copied. Each page is pinned to the plugin commit it was written against,
 * and `ecad_status`/`ecad_docs` say when the live plugin has moved past that
 * pin so a reader knows the page may be stale.
 *
 * @module dsh-engineering-electrical/docs
 */

import { readFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { EcadError } from './core/errors.ts'

/** One corpus page. */
export interface PageMeta {
  readonly name: string
  readonly title: string
  readonly file: string
  readonly summary: string
  readonly tags: readonly string[]
}

/** The corpus directory, resolved beside the module (src or lib). */
export const KNOWLEDGE_DIR = fileURLToPath(new URL('../knowledge/', import.meta.url))

/** Read the index once. */
let cachedIndex: PageMeta[] | undefined

/** The page index. */
export function pages(): PageMeta[] {
  if (cachedIndex !== undefined) return cachedIndex
  try {
    const index = JSON.parse(readFileSync(join(KNOWLEDGE_DIR, 'index.json'), 'utf8')) as { pages?: PageMeta[] }
    cachedIndex = index.pages ?? []
  } catch {
    cachedIndex = []
  }
  return cachedIndex
}

/** Read one page by name; names are matched case-insensitively. */
export function readPage(name: string): { meta: PageMeta; body: string } {
  const wanted = name.trim().toLowerCase()
  const meta = pages().find(page => page.name.toLowerCase() === wanted || page.file.toLowerCase() === wanted || page.file.replace(/\.md$/u, '').toLowerCase() === wanted)
  if (meta === undefined) {
    throw new EcadError(
      'PAGE_NOT_FOUND',
      `No corpus page is named "${name}".`,
      'Call ecad_docs with action "list" to see the pages, then read one by name.',
      pages().map(page => page.name),
    )
  }
  try {
    return { meta, body: readFileSync(join(KNOWLEDGE_DIR, meta.file), 'utf8') }
  } catch (error) {
    throw new EcadError('PAGE_UNREADABLE', `The page ${meta.file} could not be read: ${error instanceof Error ? error.message : String(error)}.`, 'Reinstall the bundle; the page shipped with it.')
  }
}

/** Words the search ignores. */
const STOP = new Set(['the', 'a', 'an', 'and', 'or', 'of', 'to', 'in', 'on', 'for', 'is', 'are', 'be', 'with', 'by', 'as', 'at', 'it', 'this', 'that', 'from', 'how', 'what', 'when', 'where'])

/** Tokenise a page or a query. */
function terms(text: string): string[] {
  return text
    .toLowerCase()
    .split(/[^a-z0-9]+/u)
    .filter(term => term.length > 1 && !STOP.has(term))
}

/** One scored hit. */
export interface SearchHit {
  readonly name: string
  readonly title: string
  readonly score: number
  readonly snippet: string
}

/** Search the corpus with a small BM25. */
export function search(query: string, limit = 5): SearchHit[] {
  const queryTerms = [...new Set(terms(query))]
  if (queryTerms.length === 0) return []
  const docs = pages().map(page => {
    let body = ''
    try {
      body = readFileSync(join(KNOWLEDGE_DIR, page.file), 'utf8')
    } catch {
      body = ''
    }
    const text = `${page.title} ${page.summary} ${page.tags.join(' ')} ${body}`
    const tokens = terms(text)
    return { page, body, tokens, counts: new Map<string, number>(tokens.map(token => [token, 0])) }
  })
  for (const doc of docs) for (const token of doc.tokens) doc.counts.set(token, (doc.counts.get(token) ?? 0) + 1)
  const average = docs.reduce((sum, doc) => sum + doc.tokens.length, 0) / Math.max(1, docs.length)
  const total = docs.length
  const hits: SearchHit[] = []
  for (const doc of docs) {
    let score = 0
    for (const term of queryTerms) {
      const frequency = doc.counts.get(term) ?? 0
      if (frequency === 0) continue
      const withTerm = docs.filter(entry => (entry.counts.get(term) ?? 0) > 0).length
      const idf = Math.log(1 + (total - withTerm + 0.5) / (withTerm + 0.5))
      const k1 = 1.5
      const b = 0.75
      score += idf * ((frequency * (k1 + 1)) / (frequency + k1 * (1 - b + (b * doc.tokens.length) / Math.max(1, average))))
    }
    if (score <= 0) continue
    hits.push({ name: doc.page.name, title: doc.page.title, score: Number(score.toFixed(3)), snippet: snippet(doc.body, queryTerms) })
  }
  return hits.sort((left, right) => right.score - left.score).slice(0, Math.max(1, Math.min(20, limit)))
}

/** The first window around a matched term. */
function snippet(body: string, queryTerms: readonly string[]): string {
  const lower = body.toLowerCase()
  for (const term of queryTerms) {
    const index = lower.indexOf(term)
    if (index < 0) continue
    const start = Math.max(0, index - 80)
    return `${start > 0 ? '…' : ''}${body.slice(start, index + 160).replace(/\s+/gu, ' ').trim()}…`
  }
  return body.slice(0, 160).replace(/\s+/gu, ' ').trim()
}

/** The names of every page, for the `list` action. */
export function pageList(): PageMeta[] {
  return pages().map(page => ({
    name: page.name,
    title: page.title,
    file: page.file,
    summary: page.summary,
    tags: page.tags,
  }))
}

/** Skip the index files that are not pages (prefixes, README). */
export function pageFiles(): string[] {
  try {
    return readdirSync(KNOWLEDGE_DIR).filter(name => name.endsWith('.md')).sort()
  } catch {
    return []
  }
}