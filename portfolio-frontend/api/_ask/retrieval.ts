import { ABOUT_MAC_MD } from './data/about-mac.js'
import { GITHUB_TREND_MD } from './data/github-trend.js'

export interface ChunkMetadata {
  source: string
  title: string
  section: string
  subsection: string
  category: string
  topic: string
  project: string
  keywords: string
  chunk_index: number
  chunk_part: number
  chunk_id: string
  document_type?: string
  snapshot_date?: string
  expires_at?: string
  analysis_date?: string
  analysis_expires_at?: string
  hybrid_score?: number
}

export interface KnowledgeChunk {
  id: string
  text: string
  metadata: ChunkMetadata
  score: number
}

export interface KnowledgeSource {
  source: string
  section: string
  snapshotDate: string
  expiresAt: string
  stale: boolean
}

const HEADING_RE = /^(#{1,3})\s+(.+?)\s*$/
const FRONT_MATTER_RE = /^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/
const LATIN_TOKEN_RE = /[a-z0-9+#.]{2,}/g
const HAN_RUN_RE = /\p{Script=Han}{2,}/gu
const STOP_TERMS = new Set([
  '什么',
  '哪些',
  '怎么',
  '如何',
  '一下',
  '介绍',
  '相关',
  '经验',
  '可以',
  '是否',
  '这个',
  '那个',
])

const MAX_CHUNK_CHARS = 1800
const DEFAULT_TOP_K = 4
const DEFAULT_MAX_CONTEXT_CHARS = 4800
const INTENT_MATCH_BOOST = 0.3
const BM25_K1 = 1.2
const BM25_B = 0.75

interface RawSection {
  section: string
  subsection: string
  text: string
}

function parseFrontMatter(markdown: string): { meta: Record<string, string>; body: string } {
  const match = FRONT_MATTER_RE.exec(markdown)
  if (!match) return { meta: {}, body: markdown }

  const meta: Record<string, string> = {}
  for (const line of match[1].split(/\r?\n/)) {
    const sep = line.indexOf(':')
    if (sep <= 0) continue
    const key = line.slice(0, sep).trim()
    const val = line.slice(sep + 1).trim()
    if (key && val) meta[key] = val
  }
  return { meta, body: markdown.slice(match[0].length) }
}

function categoryOf(section: string): string {
  if (section.includes('趋势') || section.includes('热门仓库') || section.includes('Trend')) {
    return 'trends'
  }
  if (section.includes('基本信息')) return 'basic'
  if (section.includes('教育')) return 'education'
  if (section.includes('职业生涯') || section.includes('工作经历')) return 'career'
  if (section.includes('项目')) return 'projects'
  if (section.includes('技术栈') || section.includes('能力')) return 'skills'
  if (section.includes('职业定位') || section.includes('核心定位')) return 'positioning'
  if (section.includes('职业目标')) return 'goals'
  if (section.includes('兴趣')) return 'interests'
  if (section.includes('理念') || section.includes('性格') || section.includes('风格')) {
    return 'personality'
  }
  return 'general'
}

function splitLongText(text: string): string[] {
  const normalized = text.trim()
  if (!normalized) return []
  if (normalized.length <= MAX_CHUNK_CHARS) return [normalized]

  const result: string[] = []
  let current = ''
  for (const paragraph of normalized.split(/\r?\n\s*\r?\n/)) {
    const trimmed = paragraph.trim()
    if (!trimmed) continue
    if (current && current.length + trimmed.length + 2 > MAX_CHUNK_CHARS) {
      result.push(current.trim())
      current = ''
    }
    if (trimmed.length > MAX_CHUNK_CHARS) {
      if (current) {
        result.push(current.trim())
        current = ''
      }
      for (let start = 0; start < trimmed.length; start += MAX_CHUNK_CHARS) {
        result.push(trimmed.slice(start, start + MAX_CHUNK_CHARS))
      }
    } else {
      current = current ? `${current}\n\n${trimmed}` : trimmed
    }
  }
  if (current) result.push(current.trim())
  return result
}

function flushSection(
  sections: RawSection[],
  section: string,
  subsection: string,
  lines: string[],
): void {
  const text = lines.join('\n').trim()
  const substantive = text
    .replace(/^#{1,3}\s+.+$/gm, '')
    .replace(/^---+$/gm, '')
    .trim()
  if (substantive) {
    sections.push({ section, subsection, text })
  }
  lines.length = 0
}

function splitMarkdown(source: string, markdown: string): KnowledgeChunk[] {
  const { meta: frontMatter, body } = parseFrontMatter(markdown)
  const sections: RawSection[] = []
  let title = source
  let section = '概览'
  let subsection = ''
  const currentLines: string[] = []

  for (const line of body.split(/\r?\n/)) {
    const match = HEADING_RE.exec(line)
    if (!match) {
      currentLines.push(line)
      continue
    }

    const level = match[1].length
    const heading = match[2].trim()
    if (level === 1) {
      title = heading
      continue
    }

    flushSection(sections, section, subsection, currentLines)
    if (level === 2) {
      section = heading
      subsection = ''
    } else {
      subsection = heading
    }
    currentLines.push(line)
  }
  flushSection(sections, section, subsection, currentLines)

  const chunks: KnowledgeChunk[] = []
  let index = 0
  for (const item of sections) {
    const pieces = splitLongText(item.text)
    for (let part = 0; part < pieces.length; part++) {
      const isTrend = frontMatter.document_type === 'github_trend'
      const category = isTrend ? 'trends' : categoryOf(item.section)
      const topic = item.subsection || item.section
      const snapshotDate =
        isTrend && !item.section.includes('自动快照') && frontMatter.analysis_date
          ? frontMatter.analysis_date
          : frontMatter.snapshot_date
      const expiresAt =
        isTrend && !item.section.includes('自动快照') && frontMatter.analysis_expires_at
          ? frontMatter.analysis_expires_at
          : frontMatter.expires_at

      const chunkId = `${source}:${index}`
      chunks.push({
        id: chunkId,
        text: pieces[part].trim(),
        score: 0,
        metadata: {
          ...frontMatter,
          source,
          title,
          section: item.section,
          subsection: item.subsection,
          category,
          topic,
          project: category === 'projects' ? item.subsection : '',
          keywords: `${category},${item.section},${topic}`,
          chunk_index: index,
          chunk_part: part,
          chunk_id: chunkId,
          ...(snapshotDate ? { snapshot_date: snapshotDate } : {}),
          ...(expiresAt ? { expires_at: expiresAt } : {}),
        },
      })
      index++
    }
  }
  return chunks
}

const CORPUS: readonly KnowledgeChunk[] = [
  ...splitMarkdown('about-mac.md', ABOUT_MAC_MD),
  ...splitMarkdown('github-trend.md', GITHUB_TREND_MD),
]

function termFrequencies(text: string): Map<string, number> {
  const normalized = (text || '').toLowerCase()
  const freqs = new Map<string, number>()

  for (const match of normalized.matchAll(LATIN_TOKEN_RE)) {
    const term = match[0]
    freqs.set(term, (freqs.get(term) ?? 0) + 1)
  }

  for (const match of normalized.matchAll(HAN_RUN_RE)) {
    const run = match[0]
    for (let i = 0; i < run.length - 1; i++) {
      const term = run.slice(i, i + 2)
      if (!STOP_TERMS.has(term)) {
        freqs.set(term, (freqs.get(term) ?? 0) + 1)
      }
    }
  }

  return freqs
}

function searchableText(chunk: KnowledgeChunk): string {
  const m = chunk.metadata
  return `${chunk.text} ${m.section} ${m.topic} ${m.keywords}`
}

function bm25Scores(query: string, docs: readonly KnowledgeChunk[]): Map<string, number> {
  const queryTerms = new Set(termFrequencies(query).keys())
  if (queryTerms.size === 0 || docs.length === 0) return new Map()

  const docTermMaps = docs.map((doc) => termFrequencies(searchableText(doc)))
  const docFreq = new Map<string, number>()
  let totalLen = 0

  for (const freqs of docTermMaps) {
    for (const [term, count] of freqs) {
      totalLen += count
      if (queryTerms.has(term)) {
        docFreq.set(term, (docFreq.get(term) ?? 0) + 1)
      }
    }
  }

  const avgLen = Math.max(1, totalLen / docs.length)
  const raw = new Map<string, number>()
  let maxScore = 0

  for (let i = 0; i < docs.length; i++) {
    const freqs = docTermMaps[i]
    let docLen = 0
    for (const count of freqs.values()) docLen += count

    let score = 0
    for (const term of queryTerms) {
      const tf = freqs.get(term) ?? 0
      if (tf === 0) continue
      const df = docFreq.get(term) ?? 0
      const idf = Math.log(1 + (docs.length - df + 0.5) / (df + 0.5))
      const denom = tf + BM25_K1 * (1 - BM25_B + (BM25_B * docLen) / avgLen)
      score += (idf * tf * (BM25_K1 + 1)) / denom
    }

    raw.set(docs[i].metadata.chunk_id, score)
    if (score > maxScore) maxScore = score
  }

  if (maxScore === 0) return new Map()
  const normalized = new Map<string, number>()
  for (const [id, score] of raw) {
    normalized.set(id, score / maxScore)
  }
  return normalized
}

function containsAny(text: string, values: readonly string[]): boolean {
  return values.some((value) => text.includes(value))
}

interface IntentProfile {
  categories: Set<string>
  normalizedQuestion: string
}

function buildIntentProfile(question: string): IntentProfile {
  const normalized = (question || '').toLowerCase()
  if (
    containsAny(normalized, ['github trend', 'github trending', 'github趋势', '开源趋势', '热门仓库']) ||
    (normalized.includes('github') && containsAny(normalized, ['趋势', '热门', '火爆', '值得关注'])) ||
    (containsAny(normalized, ['插件', 'plugin', 'skill']) &&
      containsAny(normalized, ['趋势', '热门', '生态', '分发']))
  ) {
    return { categories: new Set(['trends']), normalizedQuestion: normalized }
  }
  if (containsAny(normalized, ['工作', '经历', '公司', '道富', '乐歌', '云融'])) {
    return { categories: new Set(['career']), normalizedQuestion: normalized }
  }
  if (containsAny(normalized, ['教育', '学校', '学历', '大学', '专业', '毕业'])) {
    return { categories: new Set(['education']), normalizedQuestion: normalized }
  }
  if (
    containsAny(normalized, [
      '项目',
      '作品',
      '做过',
      '开发过',
      'workflow',
      'knowledge',
      'localagent',
      'trendcopy',
      'fundlens',
      'rag',
      'agent',
    ])
  ) {
    return { categories: new Set(['projects']), normalizedQuestion: normalized }
  }
  if (containsAny(normalized, ['技术栈', '技术', '能力', '熟悉', 'java', 'spring', 'python', '架构'])) {
    return { categories: new Set(['skills', 'projects', 'career']), normalizedQuestion: normalized }
  }
  if (containsAny(normalized, ['联系', '邮箱', '电话', 'github', '博客'])) {
    return { categories: new Set(['basic']), normalizedQuestion: normalized }
  }
  if (containsAny(normalized, ['兴趣', '性格', '爱好', '理念', '风格'])) {
    return { categories: new Set(['interests', 'personality']), normalizedQuestion: normalized }
  }
  if (containsAny(normalized, ['定位', '求职', '目标', '岗位'])) {
    return { categories: new Set(['positioning', 'goals']), normalizedQuestion: normalized }
  }
  return { categories: new Set(), normalizedQuestion: normalized }
}

function metadataScore(intent: IntentProfile, chunk: KnowledgeChunk): number {
  const { category, section } = chunk.metadata
  const topic = chunk.metadata.topic.toLowerCase()
  const project = chunk.metadata.project.toLowerCase()

  if (
    intent.categories.has('trends') &&
    containsAny(intent.normalizedQuestion, ['最近', '最新', '本周', '当前', '现在'])
  ) {
    return section.includes('自动快照') ? 1.0 : 0.65
  }

  for (const token of [
    'workflow',
    'knowledge',
    'localagent',
    'trendcopy',
    'fundlens',
    'portfolio',
    'databricks',
    'hadoop',
    'openviking',
    'spring vibe bench',
    'life adventure',
    'enterpriserag',
  ]) {
    if (intent.normalizedQuestion.includes(token)) {
      return topic.includes(token) || project.includes(token) ? 1.0 : 0.1
    }
  }

  return intent.categories.has(category) ? 0.8 : 0.0
}

export function todayInTaipei(): string {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Taipei',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(new Date())
}

function isStale(expiresAt: string | undefined): boolean {
  if (!expiresAt) return false
  if (!/^\d{4}-\d{2}-\d{2}$/.test(expiresAt)) return true
  return todayInTaipei() > expiresAt
}

export function freshnessNote(chunk: KnowledgeChunk): string {
  const snapshotDate = chunk.metadata.snapshot_date?.trim() ?? ''
  const expiresAt = chunk.metadata.expires_at?.trim() ?? ''
  if (!snapshotDate && !expiresAt) return ''
  if (isStale(expiresAt)) {
    return `快照日期 ${snapshotDate}，已于 ${expiresAt} 过期；不得作为当前事实，实时问题必须调用工具或明确说明无法核验。`
  }
  return `快照日期 ${snapshotDate}，有效期至 ${expiresAt}。`
}

export function summarizeSources(chunks: readonly KnowledgeChunk[]): KnowledgeSource[] {
  const seen = new Map<string, KnowledgeSource>()
  for (const chunk of chunks) {
    const source = chunk.metadata.source || 'unknown'
    const section = chunk.metadata.section || ''
    const snapshotDate = chunk.metadata.snapshot_date?.trim() ?? ''
    const expiresAt = chunk.metadata.expires_at?.trim() ?? ''
    const key = `${source}\u0000${section}`
    if (!seen.has(key)) {
      seen.set(key, {
        source,
        section,
        snapshotDate,
        expiresAt,
        stale: isStale(expiresAt),
      })
    }
  }
  return Array.from(seen.values())
}

export function retrieveContext(question: string): KnowledgeChunk[] {
  const intent = buildIntentProfile(question)
  const comprehensive = containsAny(intent.normalizedQuestion, [
    '全部',
    '所有',
    '完整',
    '详细',
    '全面',
    '总览',
    '一览',
  ])
  const topK = comprehensive ? Math.max(DEFAULT_TOP_K, 8) : DEFAULT_TOP_K
  const maxChars = comprehensive ? Math.max(DEFAULT_MAX_CONTEXT_CHARS, 10_000) : DEFAULT_MAX_CONTEXT_CHARS

  const bm25 = bm25Scores(question, CORPUS)
  const candidates: Array<{ chunk: KnowledgeChunk; score: number }> = []

  for (const chunk of CORPUS) {
    const bScore = bm25.get(chunk.metadata.chunk_id) ?? 0
    const mScore = metadataScore(intent, chunk)
    if (bScore <= 0 && mScore < 0.75) continue
    const boost = mScore >= 0.75 ? INTENT_MATCH_BOOST : 0
    const finalScore = bScore * 0.45 + mScore * 0.55 + boost
    if (finalScore > 0.05) {
      candidates.push({ chunk, score: Math.round(finalScore * 10_000) / 10_000 })
    }
  }

  candidates.sort((a, b) => b.score - a.score)

  const selected: KnowledgeChunk[] = []
  const seenTopics = new Set<string>()
  let usedChars = 0

  for (const candidate of candidates) {
    if (selected.length >= topK) break
    const topic = candidate.chunk.metadata.topic
    if (topic && seenTopics.has(topic)) continue
    if (topic) seenTopics.add(topic)

    const remaining = maxChars - usedChars
    if (remaining <= 0) break
    const text =
      candidate.chunk.text.length > remaining
        ? candidate.chunk.text.slice(0, remaining)
        : candidate.chunk.text

    selected.push({
      ...candidate.chunk,
      text,
      score: candidate.score,
      metadata: {
        ...candidate.chunk.metadata,
        hybrid_score: candidate.score,
      },
    })
    usedChars += text.length
  }

  return selected
}
