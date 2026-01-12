import type { AITool } from '~/composables/useAITools'

export const createEventTool: AITool = {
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

    try {
      // Hier würdest du Google Calendar API, Outlook API, etc. integrieren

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
    } catch (error) {
      return {
        success: false,
        error:
          error instanceof Error ? error.message : 'Failed to create event'
      }
    }
  }
}
