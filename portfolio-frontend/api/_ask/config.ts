export interface AskConfig {
  apiKey: string
  chatCompletionsUrl: string
  model: string
  githubOwner: string
  githubToken: string
  blogUrl: string
  allowedOrigins: readonly string[]
}

const DEFAULT_ALLOWED_ORIGINS = [
  'https://tmakerchima.cn',
  'https://www.tmakerchima.cn',
  'https://portfolio-frontend-rosy-phi.vercel.app',
  'http://localhost:5173',
  'http://localhost:4173',
]

function cleanEnv(raw: string | undefined): string {
  return raw ? raw.replace(/^\uFEFF/, '').trim() : ''
}

function normalizeChatCompletionsUrl(rawBase: string): string {
  const base = rawBase.replace(/\/+$/, '')
  if (base.endsWith('/chat/completions')) return base
  if (base.endsWith('/v1')) return `${base}/chat/completions`
  return `${base}/v1/chat/completions`
}

export function loadAskConfig(): AskConfig {
  const llmKey = cleanEnv(process.env.LLM_API_KEY)
  const deepseekKey = cleanEnv(process.env.DEEPSEEK_API_KEY)
  const dashscopeKey = cleanEnv(process.env.DASHSCOPE_API_KEY)
  const apiKey = llmKey || deepseekKey || dashscopeKey

  const explicitBase = cleanEnv(process.env.LLM_BASE_URL)
  const useDashscopeDefault = !explicitBase && !llmKey && !deepseekKey && Boolean(dashscopeKey)
  const rawBase =
    explicitBase ||
    (useDashscopeDefault
      ? 'https://dashscope.aliyuncs.com/compatible-mode/v1'
      : 'https://api.deepseek.com/v1')

  const explicitModel = cleanEnv(process.env.LLM_MODEL)
  const model =
    explicitModel ||
    (rawBase.toLowerCase().includes('dashscope') ? 'qwen-plus' : 'deepseek-chat')

  const customOrigins = cleanEnv(process.env.ASK_CORS_ALLOWED_ORIGINS)
    .split(',')
    .map((origin) => origin.trim())
    .filter((origin) => origin.length > 0 && origin !== '*')

  const allowedOrigins = customOrigins.length > 0 ? customOrigins : DEFAULT_ALLOWED_ORIGINS

  return {
    apiKey,
    chatCompletionsUrl: normalizeChatCompletionsUrl(rawBase),
    model,
    githubOwner: cleanEnv(process.env.GITHUB_OWNER) || 'Tmakerchima',
    githubToken: cleanEnv(process.env.GITHUB_TOKEN),
    blogUrl: cleanEnv(process.env.PORTFOLIO_BLOG_URL) || 'https://tmakerchima.github.io/',
    allowedOrigins,
  }
}
