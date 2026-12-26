import type { AskConfig } from './config.js'

export interface OpenAiToolDefinition {
  type: 'function'
  function: {
    name: string
    description: string
    parameters: Record<string, unknown>
  }
}

export const OPENAI_TOOLS: readonly OpenAiToolDefinition[] = [
  {
    type: 'function',
    function: {
      name: 'getRecentGitHubProjects',
      description:
        '查询马驰（GitHub 用户 Tmakerchima）本人最近更新的公开 GitHub 仓库，返回仓库名、简介、语言、Star、最近推送日期、在线地址和仓库链接。用户问马驰最近做了/完成了哪些项目、GitHub 上有什么作品、某个仓库最近是否更新时调用。',
      parameters: {
        type: 'object',
        properties: {
          limit: {
            type: 'integer',
            description: '返回的仓库数量，1～10，默认 5',
          },
        },
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'getLatestBlogPosts',
      description:
        '获取马驰个人博客（tmakerchima.github.io）最新发布的文章列表，包括标题、链接和发表日期。用户问马驰的博客、文章、最近写了什么时调用。',
      parameters: {
        type: 'object',
        properties: {},
      },
    },
  },
]

interface GitHubRepo {
  name?: string
  description?: string | null
  language?: string | null
  stargazers_count?: number
  pushed_at?: string | null
  homepage?: string | null
  html_url?: string
  fork?: boolean
  archived?: boolean
}

const CACHE_TTL_MS = 10 * 60 * 1000
let repoCache: { fetchedAt: number; repos: GitHubRepo[] } | null = null
let blogCache: { fetchedAt: number; summary: string } | null = null

function formatTaipeiDate(iso: string | Date): string {
  const date = typeof iso === 'string' ? new Date(iso) : iso
  if (Number.isNaN(date.getTime())) return ''
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Taipei',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(date)
}

function decodeHtmlEntities(input: string): string {
  return input
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&#(\d+);/g, (_, code) => String.fromCharCode(Number(code)))
    .replace(/<[^>]+>/g, '')
    .trim()
}

async function fetchRecentGitHubProjects(config: AskConfig, limitRaw?: number): Promise<string> {
  const limit =
    typeof limitRaw === 'number' && Number.isFinite(limitRaw)
      ? Math.max(1, Math.min(10, Math.trunc(limitRaw)))
      : 5
  const now = Date.now()

  let repos: GitHubRepo[] | null =
    repoCache && now - repoCache.fetchedAt < CACHE_TTL_MS ? repoCache.repos : null

  if (!repos) {
    const url = `https://api.github.com/users/${encodeURIComponent(config.githubOwner)}/repos?type=owner&sort=pushed&direction=desc&per_page=30`
    const headers: Record<string, string> = {
      Accept: 'application/vnd.github+json',
      'X-GitHub-Api-Version': '2022-11-28',
      'User-Agent': 'portfolio-ask-api',
    }
    if (config.githubToken) {
      headers.Authorization = `Bearer ${config.githubToken}`
    }

    try {
      const response = await fetch(url, {
        method: 'GET',
        headers,
        signal: AbortSignal.timeout(8_000),
      })

      if (!response.ok) {
        if (repoCache) {
          repos = repoCache.repos
        } else {
          const reason =
            response.status === 401
              ? 'GitHub token 无效或已过期'
              : response.status === 403 || response.status === 429
                ? 'GitHub API 额度受限'
                : `GitHub 返回 HTTP ${response.status}`
          return `暂时无法从 GitHub 获取实时仓库列表（${reason}）。`
        }
      } else {
        const parsed = (await response.json()) as unknown
        if (!Array.isArray(parsed)) {
          return '暂时无法从 GitHub 获取实时仓库列表（返回格式异常）。'
        }
        repos = parsed as GitHubRepo[]
        repoCache = { fetchedAt: now, repos }
      }
    } catch {
      if (repoCache) {
        repos = repoCache.repos
      } else {
        return '暂时无法从 GitHub 获取实时仓库列表（网络异常）。'
      }
    }
  }

  const visible = repos
    .filter((repo) => !repo.fork && !repo.archived)
    .filter((repo) => (repo.name ?? '').toLowerCase() !== config.githubOwner.toLowerCase())
    .slice(0, limit)

  if (visible.length === 0) {
    return `GitHub 上暂时没有查到 ${config.githubOwner} 的公开仓库。`
  }

  const lines = [
    `GitHub 实时数据（${config.githubOwner}，按最近推送排序，查询日期 ${formatTaipeiDate(new Date())}）：`,
  ]
  for (const repo of visible) {
    const name = repo.name ?? 'unknown'
    const desc = repo.description?.trim()
    const facts: string[] = []
    if (repo.language?.trim()) facts.push(repo.language.trim())
    facts.push(`★${repo.stargazers_count ?? 0}`)
    if (repo.pushed_at) {
      const pushed = formatTaipeiDate(repo.pushed_at)
      if (pushed) facts.push(`最近推送 ${pushed}`)
    }
    const homepage = repo.homepage?.trim()
    const homepageText = homepage && homepage.startsWith('http') ? ` 在线：${homepage}` : ''
    const repoUrl = repo.html_url ? ` 仓库：${repo.html_url}` : ''
    lines.push(`- ${name}${desc ? `：${desc}` : ''}（${facts.join(' · ')}）${homepageText}${repoUrl}`)
  }

  return lines.join('\n')
}

async function fetchLatestBlogPosts(config: AskConfig): Promise<string> {
  const now = Date.now()
  if (blogCache && now - blogCache.fetchedAt < CACHE_TTL_MS) {
    return blogCache.summary
  }

  try {
    const response = await fetch(config.blogUrl, {
      method: 'GET',
      headers: { 'User-Agent': 'portfolio-ask-api' },
      signal: AbortSignal.timeout(8_000),
    })
    if (!response.ok) {
      return `暂时无法获取博客文章列表（HTTP ${response.status}）。`
    }
    const html = await response.text()
    const baseUrl = config.blogUrl.replace(/\/+$/, '')
    const articles = html.match(/<article\b[^>]*class="[^"]*\bpost\b[^"]*"[\s\S]*?<\/article>/gi) ?? []

    const entries: string[] = []
    for (const article of articles.slice(0, 5)) {
      const linkMatch =
        /<a\b[^>]*href="([^"]+)"[^>]*class="[^"]*post-title-link[^"]*"[^>]*>([\s\S]*?)<\/a>/i.exec(
          article,
        ) ||
        /<a\b[^>]*class="[^"]*post-title-link[^"]*"[^>]*href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/i.exec(
          article,
        )
      if (!linkMatch) continue

      const href = linkMatch[1].trim()
      const title = decodeHtmlEntities(linkMatch[2])
      const timeMatch = /<time\b[^>]*>([\s\S]*?)<\/time>/i.exec(article)
      const date = timeMatch ? decodeHtmlEntities(timeMatch[1]) : '未知日期'
      const fullUrl = href.startsWith('http') ? href : `${baseUrl}${href.startsWith('/') ? '' : '/'}${href}`
      entries.push(`- ${title}（${date}）：${fullUrl}`)
    }

    if (entries.length === 0) {
      return '未能获取到博客文章列表。'
    }

    const summary = `马驰博客最新文章：\n${entries.join('\n')}`
    blogCache = { fetchedAt: now, summary }
    return summary
  } catch {
    return '暂时无法获取博客文章列表。'
  }
}

export async function executeTool(
  name: string,
  rawArgs: string,
  config: AskConfig,
  invokedTools: string[],
): Promise<string> {
  const marker = `function-calling:${name}`
  if (!invokedTools.includes(marker)) {
    invokedTools.push(marker)
  }

  let args: Record<string, unknown> = {}
  if (rawArgs.trim()) {
    try {
      const parsed = JSON.parse(rawArgs) as unknown
      if (parsed && typeof parsed === 'object') {
        args = parsed as Record<string, unknown>
      }
    } catch {
      args = {}
    }
  }

  switch (name) {
    case 'getRecentGitHubProjects':
      return fetchRecentGitHubProjects(
        config,
        typeof args.limit === 'number' ? args.limit : undefined,
      )
    case 'getLatestBlogPosts':
      return fetchLatestBlogPosts(config)
    default:
      return `未知工具：${name}`
  }
}
