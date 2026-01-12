import OpenAI from 'openai'
import type { ChatCompletionTool } from 'openai/resources/chat/completions'
import { getToolsByNames } from '../../tools'

export default defineEventHandler(async (event) => {
  const config = useRuntimeConfig()
  const body = await readBody(event)

  const {
    message,
    toolNames,
    model = 'google/gemini-3-flash-preview',
    maxIterations = 5
  } = body

  if (!message || !toolNames || !Array.isArray(toolNames)) {
    throw createError({
      statusCode: 400,
      message: 'Message and toolNames array are required'
    })
  }

  try {
    // Get server-side tool implementations
    const tools = getToolsByNames(toolNames)

    if (tools.length === 0) {
      throw createError({
        statusCode: 400,
        message: 'No valid tools found for the provided names'
      })
    }

    const openai = new OpenAI({
      baseURL: 'https://openrouter.ai/api/v1',
      apiKey: config.openrouterApiKey
    })

    const messages: OpenAI.Chat.ChatCompletionMessageParam[] = [
      {
        role: 'user',
        content: message
      }
    ]

    const formattedTools: ChatCompletionTool[] = tools.map(tool => ({
      type: 'function',
      function: {
        name: tool.name,
        description: tool.description,
        parameters: tool.parameters
      }
    }))

    let iterations = 0
    const toolCalls: Array<{
      name: string
      arguments: unknown
      result?: unknown
    }> = []

    while (iterations < maxIterations) {
      iterations++

      const completion = await openai.chat.completions.create({
        model,
        messages,
        tools: formattedTools,
        tool_choice: 'auto'
      })

      const choice = completion.choices[0]
      const responseMessage = choice.message

      messages.push(responseMessage)

      // Check if the model wants to call a function
      if (responseMessage.tool_calls && responseMessage.tool_calls.length > 0) {
        for (const toolCall of responseMessage.tool_calls) {
          const functionName = toolCall.function.name
          const functionArgs = JSON.parse(toolCall.function.arguments)

          // Find and execute the tool SERVER-SIDE
          const tool = tools.find(t => t.name === functionName)

          if (tool) {
            try {
              const result = await tool.execute(functionArgs)

              // Record the tool call with result
              toolCalls.push({
                name: functionName,
                arguments: functionArgs,
                result
              })

              // Add tool result to messages
              messages.push({
                role: 'tool',
                tool_call_id: toolCall.id,
                content: JSON.stringify(result)
              })
            } catch (toolError: unknown) {
              // Handle tool execution error
              const errorMessage
                = toolError instanceof Error
                  ? toolError.message
                  : 'Tool execution failed'

              messages.push({
                role: 'tool',
                tool_call_id: toolCall.id,
                content: JSON.stringify({
                  error: errorMessage,
                  success: false
                })
              })
            }
          } else {
            // Tool not found
            messages.push({
              role: 'tool',
              tool_call_id: toolCall.id,
              content: JSON.stringify({
                error: `Tool ${functionName} not found`,
                success: false
              })
            })
          }
        }

        // Continue to next iteration to get final response
        continue
      }

      // If no tool calls, we have the final response
      if (choice.finish_reason === 'stop') {
        return {
          success: true,
          status: 'completed',
          response: responseMessage.content,
          toolCalls,
          model,
          usage: completion.usage,
          iterations
        }
      }
    }

    // Max iterations reached
    return {
      success: false,
      status: 'max_iterations',
      message: 'Maximum iterations reached',
      toolCalls,
      iterations
    }
  } catch (error: unknown) {
    console.error('OpenRouter Function Calling Error:', error)
    throw createError({
      statusCode: 500,
      message:
        error instanceof Error
          ? error.message
          : 'Failed to execute function calling'
    })
  }
})
