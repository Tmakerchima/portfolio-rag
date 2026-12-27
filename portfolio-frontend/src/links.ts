// All outbound links of the homepage live here, so URLs can be changed in one place.

export const CONTACT_EMAIL = 'tamkerchima@gmail.com'

export const WORKFLOW_AGENT_DEFAULT_URL = 'https://workflow.tmakerchima.cn'
export const WORKFLOW_AGENT_DEFAULT_REPO =
  'https://github.com/Tmakerchima/enterprise-workflow-agent'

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
  email: `mailto:${CONTACT_EMAIL}`,
  blog: 'https://tmakerchima.github.io',
  workflowAgentLive: normalizeUrl(env.VITE_WORKFLOW_AGENT_URL, WORKFLOW_AGENT_DEFAULT_URL),
  workflowAgentRepo: normalizeUrl(env.VITE_WORKFLOW_AGENT_REPO, WORKFLOW_AGENT_DEFAULT_REPO),
  knowledgeAgent: normalizeUrl(env.VITE_KNOWLEDGE_URL, KNOWLEDGE_AGENT_DEFAULT_URL),
  knowledgeAgentRepo: normalizeUrl(env.VITE_KNOWLEDGE_REPO, KNOWLEDGE_AGENT_DEFAULT_REPO),
} as const

/** One-line Enterprise Workflow Agent description (`VITE_WORKFLOW_AGENT_DESC` overrides the default copy). */
export const workflowAgentDescription =
  env.VITE_WORKFLOW_AGENT_DESC?.replace(/^\uFEFF/, '').trim() ||
  '面向财税等企业流程的多步骤 AI Agent 平台：17 状态显式工作流引擎、10 类业务工具与文件解析校验，内置 4 类不可绕过人工审批门控、幂等与崩溃恢复，8/8 评测通过，提供在线演示。'

/** One-line Enterprise Knowledge Agent description (`VITE_KNOWLEDGE_DESC` overrides the default copy). */
export const knowledgeAgentDescription =
  env.VITE_KNOWLEDGE_DESC?.replace(/^\uFEFF/, '').trim() ||
  '多租户企业知识库 AI Agent：RBAC 密级隔离、PDF/DOCX/MD 异步分块与 pgvector Hybrid RAG（RRF 融合）；内置 10 状态显式状态机与人工审批门控，18/18 评估零幻觉、零越权泄漏，提供在线演示。'
