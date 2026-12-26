import type { AskConfig } from './config.js'

export function isOriginAllowed(request: Request, config: AskConfig): boolean {
  const origin = request.headers.get('origin')
  if (!origin) return true

  try {
    const requestOrigin = new URL(request.url).origin
    if (origin === requestOrigin) return true
  } catch {
    // Fall through to explicit allowlist check.
  }

  return config.allowedOrigins.includes(origin)
}

export function corsHeaders(request: Request, config: AskConfig): Record<string, string> {
  const origin = request.headers.get('origin')
  const headers: Record<string, string> = {
    Vary: 'Origin',
  }

  if (origin && isOriginAllowed(request, config)) {
    headers['Access-Control-Allow-Origin'] = origin
    headers['Access-Control-Allow-Methods'] = 'GET, POST, OPTIONS, HEAD'
    headers['Access-Control-Allow-Headers'] = 'Content-Type, Accept'
    headers['Access-Control-Max-Age'] = '3600'
  }

  return headers
}

export function jsonResponse(
  request: Request,
  config: AskConfig,
  body: unknown,
  status = 200,
): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
      ...corsHeaders(request, config),
    },
  })
}

export function optionsResponse(request: Request, config: AskConfig): Response {
  if (!isOriginAllowed(request, config)) {
    return new Response(null, { status: 403, headers: { Vary: 'Origin' } })
  }
  return new Response(null, {
    status: 204,
    headers: corsHeaders(request, config),
  })
}

export function formatSseEvent(payload: string): string {
  const normalized = payload.replace(/\r\n/g, '\n')
  const lines = normalized.split('\n')
  return `${lines.map((line) => `data: ${line}`).join('\n')}\n\n`
}
