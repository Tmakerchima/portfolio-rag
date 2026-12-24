/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_API_BASE?: string
  readonly VITE_ENTERPRISE_RAG_LIVE_URL?: string
  readonly VITE_TRACEFORK_URL?: string
  readonly VITE_TRACEFORK_REPO?: string
  readonly VITE_TRACEFORK_DESC?: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}