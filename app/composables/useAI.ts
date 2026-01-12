export function useAI() {
  const loading = ref(false)
  const error = ref<string | null>(null)

  const chat = async (message: string, model?: string) => {
    loading.value = true
    error.value = null

    try {
      const response = await $fetch('/api/ai/chat', {
        method: 'POST',
        body: {
          message,
          model
        }
      })

      return response
    } catch (err: unknown) {
      const errorMessage
        = err instanceof Error ? err.message : 'Failed to get response'
      error.value = errorMessage
      throw err
    } finally {
      loading.value = false
    }
  }

  const chatStream = async (
    message: string,
    onChunk: (content: string) => void,
    model?: string
  ) => {
    loading.value = true
    error.value = null

    try {
      const response = await fetch('/api/ai/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          message,
          model,
          stream: true
        })
      })

      if (!response.ok) {
        throw new Error('Failed to get streaming response')
      }

      const reader = response.body?.getReader()
      const decoder = new TextDecoder()

      if (!reader) {
        throw new Error('No reader available')
      }

      let fullResponse = ''

      while (true) {
        const { done, value } = await reader.read()

        if (done) break

        const chunk = decoder.decode(value, { stream: true })
        const lines = chunk.split('\n')

        for (const line of lines) {
          if (line.startsWith('data: ')) {
            const data = line.slice(6)

            if (data === '[DONE]') {
              continue
            }

            try {
              const parsed = JSON.parse(data)
              if (parsed.content) {
                fullResponse += parsed.content
                onChunk(parsed.content)
              }
            } catch {
              // Ignore parse errors
            }
          }
        }
      }

      return {
        success: true,
        response: fullResponse,
        model
      }
    } catch (err: unknown) {
      const errorMessage
        = err instanceof Error ? err.message : 'Failed to get streaming response'
      error.value = errorMessage
      throw err
    } finally {
      loading.value = false
    }
  }

  return {
    chat,
    chatStream,
    loading,
    error
  }
}
