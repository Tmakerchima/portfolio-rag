/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_API_BASE?: string
  readonly VITE_ENTERPRISE_RAG_LIVE_URL?: string
  readonly VITE_KNOWLEDGE_URL?: string
  readonly VITE_KNOWLEDGE_REPO?: string
  readonly VITE_KNOWLEDGE_DESC?: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
