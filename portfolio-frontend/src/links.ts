// All outbound links of the homepage live here, so URLs can be changed in one place.

/**
 * TrackFork URL fallback — used only when `VITE_TRACKFORK_URL` is not set at build time.
 * Paste the real TrackFork URL here (or set VITE_TRACKFORK_URL). While empty, the TrackFork card is hidden.
 */
export const TRACKFORK_FALLBACK_URL = ''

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

/** One-line TrackFork description (`VITE_TRACKFORK_DESC`), with a placeholder fallback. */
export const trackForkDescription = env.VITE_TRACKFORK_DESC?.trim() || 'TrackFork'