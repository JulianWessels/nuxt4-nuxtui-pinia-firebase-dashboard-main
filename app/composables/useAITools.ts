import { z } from 'zod'

export interface AITool {
  name: string
  description: string
  parameters: {
    type: 'object'
    properties: Record<
      string,
      {
        type: string
        description: string
        enum?: string[]
      }
    >
    required: string[]
  }
  execute: (args: Record<string, unknown>) => Promise<unknown> | unknown
}

export const useAITools = () => {
  const loading = ref(false)
  const error = ref<string | null>(null)

  // Function calling with tools (server-side execution)
  const chatWithTools = async (
    message: string,
    toolNames: string[],
    model?: string
  ) => {
    loading.value = true
    error.value = null

    try {
      const response = await $fetch('/api/ai/tools', {
        method: 'POST',
        body: {
          message,
          toolNames,
          model
        }
      })

      return response
    } catch (err: unknown) {
      const errorMessage
        = err instanceof Error ? err.message : 'AI tools request failed'
      error.value = errorMessage
      throw new Error(errorMessage)
    } finally {
      loading.value = false
    }
  }

  // Structured output with Zod schema
  const getStructuredOutput = async <T extends z.ZodTypeAny>(
    message: string,
    schema: T,
    model?: string
  ): Promise<z.infer<T>> => {
    loading.value = true
    error.value = null

    try {
      // Convert Zod schema to JSON schema format
      const schemaDefinition = zodToJsonSchema(schema)

      const response = await $fetch('/api/ai/structured', {
        method: 'POST',
        body: {
          message,
          schema: schemaDefinition,
          model
        }
      })

      return response.data as z.infer<T>
    } catch (err: unknown) {
      const errorMessage
        = err instanceof Error ? err.message : 'Structured output failed'
      error.value = errorMessage
      throw new Error(errorMessage)
    } finally {
      loading.value = false
    }
  }

  return {
    chatWithTools,
    getStructuredOutput,
    loading,
    error
  }
}

// Helper to convert Zod schema to simplified JSON schema
function zodToJsonSchema(schema: z.ZodTypeAny): Record<string, unknown> {
  if (schema instanceof z.ZodObject) {
    const shape = schema.shape as Record<string, z.ZodTypeAny>
    const result: Record<string, unknown> = {}

    for (const [key, value] of Object.entries(shape)) {
      result[key] = getFieldSchema(value)
    }

    return result
  }

  return {}
}

// Helper to convert individual Zod field types to JSON schema
function getFieldSchema(field: z.ZodTypeAny): Record<string, unknown> {
  if (field instanceof z.ZodOptional) {
    return {
      ...getFieldSchema(field.unwrap()),
      optional: true
    }
  } else if (field instanceof z.ZodString) {
    return { type: 'string', description: field.description }
  } else if (field instanceof z.ZodNumber) {
    return { type: 'number', description: field.description }
  } else if (field instanceof z.ZodBoolean) {
    return { type: 'boolean', description: field.description }
  } else if (field instanceof z.ZodArray) {
    return { type: 'array', description: field.description }
  }

  return { type: 'string' }
}
