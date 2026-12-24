/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_API_BASE?: string
  readonly VITE_ENTERPRISE_RAG_LIVE_URL?: string
  readonly VITE_TRACKFORK_URL?: string
  readonly VITE_TRACKFORK_DESC?: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
