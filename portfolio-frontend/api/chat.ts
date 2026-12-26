import { loadAskConfig } from './_ask/config.js'
import { isOriginAllowed, jsonResponse, optionsResponse } from './_ask/http.js'
import { createAskStreamResponse } from './_ask/llm.js'

export const maxDuration = 60

interface ChatRequestBody {
  question?: unknown
}

export async function POST(request: Request): Promise<Response> {
  const config = loadAskConfig()
  if (!isOriginAllowed(request, config)) {
    return new Response(null, { status: 403, headers: { Vary: 'Origin' } })
  }

  let body: ChatRequestBody
  try {
    body = (await request.json()) as ChatRequestBody
  } catch {
    return jsonResponse(request, config, { error: 'Invalid JSON request body.' }, 400)
  }

  const question = typeof body?.question === 'string' ? body.question.trim() : ''
  if (!question) {
    return jsonResponse(request, config, { error: 'Question must not be empty.' }, 400)
  }
  if (question.length > 1000) {
    return jsonResponse(request, config, { error: 'Question exceeds maximum length.' }, 400)
  }

  try {
    return await createAskStreamResponse(request, config, question)
  } catch {
    return jsonResponse(request, config, { error: 'Ask service temporarily unavailable.' }, 502)
  }
}

export function OPTIONS(request: Request): Response {
  const config = loadAskConfig()
  return optionsResponse(request, config)
}
