import type { AskConfig } from './config.js'
import { INTERVIEW_SYSTEM_PROMPT } from './data/system-prompt.js'
import { corsHeaders, formatSseEvent } from './http.js'
import {
  freshnessNote,
  retrieveContext,
  summarizeSources,
  todayInTaipei,
  type KnowledgeChunk,
} from './retrieval.js'
import { executeTool, OPENAI_TOOLS } from './tools.js'

const SOURCES_MARKER = '@@SOURCES@@'
const TOOLS_MARKER = '@@TOOLS@@'
const MAX_TOOL_ROUNDS = 3

interface ChatMessage {
  role: 'system' | 'user' | 'assistant' | 'tool'
  content: string | null
  reasoning_content?: string
  tool_calls?: Array<{
    id: string
    type: 'function'
    function: {
      name: string
      arguments: string
    }
  }>
  tool_call_id?: string
}

interface StreamDeltaToolCall {
  index?: number
  id?: string
  function?: {
    name?: string
    arguments?: string
  }
}

interface StreamChunkPayload {
  choices?: Array<{
    delta?: {
      content?: string | null
      reasoning_content?: string | null
      tool_calls?: StreamDeltaToolCall[]
    }
    finish_reason?: string | null
  }>
}

function escapeAttr(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
}

function formatContext(chunks: readonly KnowledgeChunk[]): string {
  if (chunks.length === 0) return '未检索到与问题相关的静态资料。'
  return chunks
    .map((chunk) => {
      const source = escapeAttr(chunk.metadata.source || 'unknown')
      const section = escapeAttr(chunk.metadata.section || 'unknown')
      const freshness = escapeAttr(freshnessNote(chunk))
      return `<document source="${source}" section="${section}" freshness="${freshness}">\n${chunk.text}\n</document>`
    })
    .join('\n')
}

function buildGroundedUserPrompt(question: string, chunks: readonly KnowledgeChunk[]): string {
  return `请回答下面的问题。

当前日期（Asia/Taipei）：${todayInTaipei()}

回答约束：
- 只回答问题直接涉及的内容，不做完整简历复述，也不要扩展到未询问的经历。
- 默认使用 2～4 句话；需要列举时最多 3 点。只有用户明确要求“详细”或“全部”时才适当展开。
- 静态事实与趋势判断只能来自下面的检索上下文；如果上下文不足，直接说明资料中没有，不要推测。
- github-trend.md 是带有效期的趋势快照。回答“最近趋势”时，必须逐字复制 document 的 freshness 元数据，禁止从记忆推断或编造其他年月；若资料标记为过期，不得把它表述成“最近/当前”，应明确说明快照日期。
- GitHub、博客等实时信息按系统规则调用工具；检索上下文只提供可追溯的静态背景和带日期快照。

<retrieved_context>
${formatContext(chunks)}
</retrieved_context>

用户问题：${question}`
}

async function openUpstreamCompletion(
  config: AskConfig,
  messages: readonly ChatMessage[],
  allowTools: boolean,
): Promise<Response> {
  const payload: Record<string, unknown> = {
    model: config.model,
    messages,
    temperature: 0.2,
    max_tokens: 700,
    stream: true,
  }
  if (allowTools) {
    payload.tools = OPENAI_TOOLS
  }

  return fetch(config.chatCompletionsUrl, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${config.apiKey}`,
      'Content-Type': 'application/json',
      Accept: 'text/event-stream',
    },
    body: JSON.stringify(payload),
    signal: AbortSignal.timeout(45_000),
  })
}

interface ConsumedRound {
  content: string
  reasoningContent: string
  hadReasoningField: boolean
  toolCalls: Array<{
    id: string
    type: 'function'
    function: { name: string; arguments: string }
  }>
  finishReason: string | null
}

async function consumeCompletionStream(
  response: Response,
  onText: (chunk: string) => void,
): Promise<ConsumedRound> {
  if (!response.body) {
    throw new Error('Upstream stream body is empty')
  }

  const reader = response.body.getReader()
  const decoder = new TextDecoder()
  let buffer = ''
  let content = ''
  let reasoningContent = ''
  let hadReasoningField = false
  let finishReason: string | null = null

  const toolCallsByIndex = new Map<
    number,
    { id: string; type: 'function'; function: { name: string; arguments: string } }
  >()

  const handleEvent = (rawEvent: string) => {
    const data = rawEvent
      .split('\n')
      .filter((line) => line.startsWith('data:'))
      .map((line) => line.slice(5).trim())
      .join('\n')
      .trim()

    if (!data || data === '[DONE]') return

    let parsed: StreamChunkPayload
    try {
      parsed = JSON.parse(data) as StreamChunkPayload
    } catch {
      return
    }

    const choice = parsed.choices?.[0]
    if (!choice) return
    if (choice.finish_reason) finishReason = choice.finish_reason

    const delta = choice.delta
    if (!delta) return

    if (typeof delta.reasoning_content === 'string') {
      hadReasoningField = true
      reasoningContent += delta.reasoning_content
    }

    if (typeof delta.content === 'string' && delta.content.length > 0) {
      content += delta.content
      onText(delta.content)
    }

    if (Array.isArray(delta.tool_calls)) {
      for (const tc of delta.tool_calls) {
        const idx = typeof tc.index === 'number' ? tc.index : 0
        const existing = toolCallsByIndex.get(idx) ?? {
          id: tc.id || `call_${idx}`,
          type: 'function' as const,
          function: { name: '', arguments: '' },
        }
        if (tc.id) existing.id = tc.id
        if (tc.function?.name) existing.function.name += tc.function.name
        if (tc.function?.arguments) existing.function.arguments += tc.function.arguments
        toolCallsByIndex.set(idx, existing)
      }
    }
  }

  while (true) {
    const { done, value } = await reader.read()
    if (done) break

    buffer += decoder.decode(value, { stream: true }).replace(/\r\n/g, '\n')
    const events = buffer.split('\n\n')
    buffer = events.pop() ?? ''
    for (const ev of events) handleEvent(ev)
  }

  buffer += decoder.decode().replace(/\r\n/g, '\n')
  if (buffer.trim()) handleEvent(buffer)

  const toolCalls = Array.from(toolCallsByIndex.entries())
    .sort(([a], [b]) => a - b)
    .map(([, call]) => call)
    .filter((call) => call.function.name.length > 0)

  return { content, reasoningContent, hadReasoningField, toolCalls, finishReason }
}

export async function createAskStreamResponse(
  request: Request,
  config: AskConfig,
  question: string,
): Promise<Response> {
  if (!config.apiKey) {
    return new Response(
      JSON.stringify({ error: 'LLM API key is not configured on the server.' }),
      {
        status: 503,
        headers: {
          'Content-Type': 'application/json; charset=utf-8',
          ...corsHeaders(request, config),
        },
      },
    )
  }

  const retrieved = retrieveContext(question)
  const sources = summarizeSources(retrieved)
  const messages: ChatMessage[] = [
    { role: 'system', content: INTERVIEW_SYSTEM_PROMPT },
    { role: 'user', content: buildGroundedUserPrompt(question, retrieved) },
  ]

  // Open the first LLM round before committing HTTP 200 so auth/upstream errors return proper HTTP status.
  const firstResponse = await openUpstreamCompletion(config, messages, true)
  if (!firstResponse.ok) {
    return new Response(
      JSON.stringify({ error: `Upstream LLM returned HTTP ${firstResponse.status}` }),
      {
        status: 502,
        headers: {
          'Content-Type': 'application/json; charset=utf-8',
          ...corsHeaders(request, config),
        },
      },
    )
  }

  const encoder = new TextEncoder()
  const stream = new ReadableStream<Uint8Array>({
    async start(controller) {
      const invokedTools: string[] = []
      const emit = (payload: string) => {
        if (payload.length > 0) {
          controller.enqueue(encoder.encode(formatSseEvent(payload)))
        }
      }

      try {
        let currentResponse: Response = firstResponse
        for (let round = 0; round <= MAX_TOOL_ROUNDS; round++) {
          const result = await consumeCompletionStream(currentResponse, emit)

          if (result.toolCalls.length === 0 || round === MAX_TOOL_ROUNDS) {
            break
          }

          const assistantMessage: ChatMessage = {
            role: 'assistant',
            content: result.content || null,
            tool_calls: result.toolCalls,
            ...(result.hadReasoningField ? { reasoning_content: result.reasoningContent } : {}),
          }
          messages.push(assistantMessage)

          const toolResults = await Promise.all(
            result.toolCalls.map(async (call) => ({
              id: call.id,
              output: await executeTool(
                call.function.name,
                call.function.arguments,
                config,
                invokedTools,
              ),
            })),
          )

          for (const toolResult of toolResults) {
            messages.push({
              role: 'tool',
              tool_call_id: toolResult.id,
              content: toolResult.output,
            })
          }

          const nextResponse = await openUpstreamCompletion(
            config,
            messages,
            round + 1 < MAX_TOOL_ROUNDS,
          )
          if (!nextResponse.ok) {
            throw new Error(`Upstream LLM returned HTTP ${nextResponse.status}`)
          }
          currentResponse = nextResponse
        }

        emit(`${SOURCES_MARKER}${JSON.stringify(sources)}`)
        emit(`${TOOLS_MARKER}${JSON.stringify(invokedTools)}`)
        controller.close()
      } catch (err) {
        controller.error(err)
      }
    },
  })

  return new Response(stream, {
    status: 200,
    headers: {
      'Content-Type': 'text/event-stream; charset=utf-8',
      'Cache-Control': 'no-cache, no-transform',
      'X-Accel-Buffering': 'no',
      ...corsHeaders(request, config),
    },
  })
}
