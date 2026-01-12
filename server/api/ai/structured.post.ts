import OpenAI from 'openai'
import { z } from 'zod'

export default defineEventHandler(async (event) => {
  const config = useRuntimeConfig()
  const body = await readBody(event)

  const { message, schema, model = 'google/gemini-3-flash-preview' } = body

  if (!message || !schema) {
    throw createError({
      statusCode: 400,
      message: 'Message and schema are required'
    })
  }

  try {
    // Parse Zod schema from JSON
    const zodSchema = parseZodSchema(schema)

    const openai = new OpenAI({
      baseURL: 'https://openrouter.ai/api/v1',
      apiKey: config.openrouterApiKey
    })

    // Create schema description for the prompt
    const schemaDescription = Object.entries(schema)
      .map(([key, value]: [string, unknown]) => {
        const typedValue = value as { type: string, description?: string }
        return `- ${key} (${typedValue.type}): ${typedValue.description || ''}`
      })
      .join('\n')

    const completion = await openai.chat.completions.create({
      model,
      messages: [
        {
          role: 'system',
          content: `You are a helpful assistant that extracts structured data from user messages. Always respond with valid JSON matching this schema:\n${schemaDescription}`
        },
        {
          role: 'user',
          content: message
        }
      ],
      response_format: { type: 'json_object' }
    })

    // Parse and validate response
    const responseText = completion.choices[0]?.message?.content || '{}'
    const parsedData = JSON.parse(responseText)
    const validatedData = zodSchema.parse(parsedData)

    return {
      success: true,
      data: validatedData,
      model,
      usage: completion.usage
    }
  } catch (error: unknown) {
    console.error('OpenRouter Structured Output Error:', error)
    throw createError({
      statusCode: 500,
      message:
        error instanceof Error
          ? error.message
          : 'Failed to get structured output'
    })
  }
})

// Helper to dynamically parse Zod schema from JSON definition
function parseZodSchema(schemaDefinition: Record<string, unknown>) {
  const fields: Record<string, z.ZodTypeAny> = {}

  for (const [key, value] of Object.entries(schemaDefinition)) {
    if (typeof value === 'object' && value !== null) {
      const config = value as {
        type: string
        description?: string
        optional?: boolean
      }

      let zodType: z.ZodTypeAny

      switch (config.type) {
        case 'string':
          zodType = z.string()
          break
        case 'number':
          zodType = z.number()
          break
        case 'boolean':
          zodType = z.boolean()
          break
        case 'array':
          zodType = z.array(z.string())
          break
        default:
          zodType = z.string()
      }

      if (config.description) {
        zodType = zodType.describe(config.description)
      }

      if (config.optional) {
        zodType = zodType.optional()
      }

      fields[key] = zodType
    }
  }

  return z.object(fields)
}
