import { loadAskConfig } from '../_ask/config.js'
import { RECOMMENDATIONS } from '../_ask/data/recommendations.js'
import { corsHeaders, isOriginAllowed, jsonResponse, optionsResponse } from '../_ask/http.js'

export function GET(request: Request): Response {
  const config = loadAskConfig()
  if (!isOriginAllowed(request, config)) {
    return new Response(null, { status: 403, headers: { Vary: 'Origin' } })
  }
  return jsonResponse(request, config, RECOMMENDATIONS, 200)
}

export function HEAD(request: Request): Response {
  const config = loadAskConfig()
  if (!isOriginAllowed(request, config)) {
    return new Response(null, { status: 403, headers: { Vary: 'Origin' } })
  }
  return new Response(null, {
    status: 200,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      ...corsHeaders(request, config),
    },
  })
}

export function OPTIONS(request: Request): Response {
  const config = loadAskConfig()
  return optionsResponse(request, config)
}
