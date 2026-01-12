import OpenAI from 'openai'

export default defineEventHandler(async (event) => {
  const config = useRuntimeConfig()
  const body = await readBody(event)

  const {
    message,
    model = 'google/gemini-3-flash-preview',
    stream = false
  } = body

  if (!message) {
    throw createError({
      statusCode: 400,
      message: 'Message is required'
    })
  }

  try {
    const openai = new OpenAI({
      baseURL: 'https://openrouter.ai/api/v1',
      apiKey: config.openrouterApiKey
    })

    // Streaming response
    if (stream) {
      const streamResponse = await openai.chat.completions.create({
        model,
        messages: [
          {
            role: 'user',
            content: message
          }
        ],
        stream: true
      })

      // Set headers for Server-Sent Events
      setResponseHeaders(event, {
        'Content-Type': 'text/event-stream',
        'Cache-Control': 'no-cache',
        'Connection': 'keep-alive'
      })

      // Create readable stream
      const stream = new ReadableStream({
        async start(controller) {
          try {
            for await (const chunk of streamResponse) {
              const content = chunk.choices[0]?.delta?.content || ''
              if (content) {
                const data = `data: ${JSON.stringify({ content })}\n\n`
                controller.enqueue(new TextEncoder().encode(data))
              }
            }
            controller.enqueue(new TextEncoder().encode('data: [DONE]\n\n'))
            controller.close()
          } catch (error) {
            controller.error(error)
          }
        }
      })

      return sendStream(event, stream)
    }

    // Non-streaming response (legacy)
    const completion = await openai.chat.completions.create({
      model,
      messages: [
        {
          role: 'user',
          content: message
        }
      ]
    })

    return {
      success: true,
      response: completion.choices[0]?.message?.content || '',
      model,
      usage: completion.usage
    }
  } catch (error: unknown) {
    console.error('OpenRouter API Error:', error)
    throw createError({
      statusCode: 500,
      message:
        error instanceof Error
          ? error.message
          : 'Failed to communicate with AI'
    })
  }
})
