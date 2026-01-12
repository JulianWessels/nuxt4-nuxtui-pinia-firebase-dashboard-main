import type { AITool } from '~/composables/useAITools'

export const weatherTool: AITool = {
  name: 'get_current_weather',
  description: 'Get the current weather in a given location',
  parameters: {
    type: 'object',
    properties: {
      location: {
        type: 'string',
        description: 'The city and state, e.g. San Francisco, CA'
      },
      unit: {
        type: 'string',
        enum: ['celsius', 'fahrenheit'],
        description: 'The temperature unit'
      }
    },
    required: ['location']
  },
  execute: async (args) => {
    const { location, unit = 'celsius' } = args

    // Hier würdest du eine echte Wetter-API aufrufen
    // Beispiel: const response = await $fetch('https://api.weather.com/...')

    return {
      location,
      temperature: 22,
      unit,
      condition: 'sunny',
      humidity: 65,
      wind_speed: 10
    }
  }
}
