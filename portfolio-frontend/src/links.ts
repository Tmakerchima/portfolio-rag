// All outbound links of the homepage live here, so URLs can be changed in one place.

/**
 * TrackFork fallback URL — used only when `VITE_TRACKFORK_URL` is not set at build time.
 * TODO: replace with the real TrackFork URL once confirmed.
 */
export const TRACKFORK_FALLBACK_URL = 'https://github.com/Tmakerchima'

const env = import.meta.env

export const links = {
  github: 'https://github.com/Tmakerchima',
  email: 'mailto:709851837@qq.com',
  blog: 'https://tmakerchima.github.io',
  enterpriseRagLive:
    env.VITE_ENTERPRISE_RAG_LIVE_URL?.trim() || 'https://enterprise-rag-frontend-seven.vercel.app',
  enterpriseRagRepo: 'https://github.com/Tmakerchima/EnterpriseRAG',
  trackFork: env.VITE_TRACKFORK_URL?.trim() || TRACKFORK_FALLBACK_URL,
} as const
