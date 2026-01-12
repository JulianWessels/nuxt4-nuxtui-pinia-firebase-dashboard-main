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

export const calendarTool: AITool = {
  name: 'create_calendar_event',
  description: 'Create a new calendar event',
  parameters: {
    type: 'object',
    properties: {
      title: {
        type: 'string',
        description: 'Event title'
      },
      startDate: {
        type: 'string',
        description: 'Start date and time in ISO format'
      },
      endDate: {
        type: 'string',
        description: 'End date and time in ISO format'
      },
      location: {
        type: 'string',
        description: 'Event location or meeting link'
      },
      attendees: {
        type: 'string',
        description: 'Comma-separated list of attendee emails'
      },
      description: {
        type: 'string',
        description: 'Event description or agenda'
      }
    },
    required: ['title', 'startDate']
  },
  execute: async (args) => {
    const { title, startDate, endDate, location, attendees, description }
      = args
    return {
      success: true,
      eventId: `event_${Date.now()}`,
      title,
      startDate,
      endDate: endDate || startDate,
      location,
      attendees: attendees
        ? (attendees as string).split(',').map(e => e.trim())
        : [],
      description,
      createdAt: new Date().toISOString()
    }
  }
}

export const databaseTool: AITool = {
  name: 'search_database',
  description: 'Search the Firestore database for specific information',
  parameters: {
    type: 'object',
    properties: {
      collection: {
        type: 'string',
        description:
          'The database collection to search (e.g. users, posts, products)'
      },
      query: {
        type: 'string',
        description: 'The search query or filter criteria'
      },
      limit: {
        type: 'number',
        description: 'Maximum number of results to return (default: 10)'
      }
    },
    required: ['collection', 'query']
  },
  execute: async (args) => {
    const {
      collection: collectionName,
      query: searchQuery,
      limit: _maxResults = 10
    } = args
    return {
      collection: collectionName,
      query: searchQuery,
      results: [],
      count: 0,
      message: 'Database search executed successfully'
    }
  }
}

export const availableTools = [
  {
    id: 'weather',
    label: 'Weather',
    tool: weatherTool,
    icon: 'i-lucide-cloud'
  },
  {
    id: 'calendar',
    label: 'Calendar',
    tool: calendarTool,
    icon: 'i-lucide-calendar'
  },
  {
    id: 'database',
    label: 'Database',
    tool: databaseTool,
    icon: 'i-lucide-database'
  }
]
