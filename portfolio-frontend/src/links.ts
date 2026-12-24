// All outbound links of the homepage live here, so URLs can be changed in one place.

/**
 * TraceFork URL fallback — used only when `VITE_TRACEFORK_URL` is not set at build time.
 * Paste the real TraceFork URL here (or set VITE_TRACEFORK_URL). While empty, the TraceFork card is hidden.
 */
export const TRACEFORK_FALLBACK_URL = ''

const env = import.meta.env

export const links = {
  github: 'https://github.com/Tmakerchima',
  email: 'mailto:709851837@qq.com',
  blog: 'https://tmakerchima.github.io',
  enterpriseRagLive:
    env.VITE_ENTERPRISE_RAG_LIVE_URL?.trim() || 'https://enterprise-rag-frontend-seven.vercel.app',
  enterpriseRagRepo: 'https://github.com/Tmakerchima/EnterpriseRAG',
  traceFork: env.VITE_TRACEFORK_URL?.trim() || TRACEFORK_FALLBACK_URL,
  /** Optional TraceFork repository; adds a "GitHub" link to the card when set. */
  traceForkRepo: env.VITE_TRACEFORK_REPO?.trim() || '',
} as const

/** One-line TraceFork description (`VITE_TRACEFORK_DESC` overrides the default copy). */
export const traceForkDescription =
  env.VITE_TRACEFORK_DESC?.trim() ||
  'Git 式时间旅行调试器：分叉重跑多 Agent 工作流任意步骤，上游复用缓存 0\u00a0Token；纯 PostgreSQL 持久化执行引擎。'