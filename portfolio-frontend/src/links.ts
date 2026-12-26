// All outbound links of the homepage live here, so URLs can be changed in one place.

export const KNOWLEDGE_AGENT_DEFAULT_URL = 'https://knowledge.tmakerchima.cn'
export const KNOWLEDGE_AGENT_DEFAULT_REPO =
  'https://github.com/Tmakerchima/enterprise-knowledge-agent'

function normalizeUrl(raw: string | undefined, fallback: string): string {
  const cleaned = raw?.replace(/^\uFEFF/, '').trim().replace(/\/+$/, '')
  return cleaned || fallback
}

const env = import.meta.env

export const links = {
  github: 'https://github.com/Tmakerchima',
  email: 'mailto:709851837@qq.com',
  blog: 'https://tmakerchima.github.io',
  enterpriseRagLive: normalizeUrl(
    env.VITE_ENTERPRISE_RAG_LIVE_URL,
    'https://enterprise-rag-frontend-seven.vercel.app',
  ),
  enterpriseRagRepo: 'https://github.com/Tmakerchima/EnterpriseRAG',
  knowledgeAgent: normalizeUrl(env.VITE_KNOWLEDGE_URL, KNOWLEDGE_AGENT_DEFAULT_URL),
  knowledgeAgentRepo: normalizeUrl(env.VITE_KNOWLEDGE_REPO, KNOWLEDGE_AGENT_DEFAULT_REPO),
} as const

/** One-line Enterprise Knowledge Agent description (`VITE_KNOWLEDGE_DESC` overrides the default copy). */
export const knowledgeAgentDescription =
  env.VITE_KNOWLEDGE_DESC?.replace(/^\uFEFF/, '').trim() ||
  '多租户企业知识库 AI Agent：RBAC 密级隔离、PDF/DOCX/MD 异步分块与 pgvector Hybrid RAG（RRF 融合）；内置 10 状态显式状态机与人工审批门控，18/18 评估零幻觉、零越权泄漏，提供在线演示。'
