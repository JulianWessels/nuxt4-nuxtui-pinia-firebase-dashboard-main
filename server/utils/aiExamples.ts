import { z } from 'zod'

// Example Zod schemas for structured output
export const PersonSchema = z.object({
  name: z.string().describe('The person\'s full name'),
  age: z.number().describe('The person\'s age in years'),
  email: z.string().email().describe('The person\'s email address'),
  occupation: z.string().optional().describe('The person\'s job or profession')
})

export const EventSchema = z.object({
  title: z.string().describe('Event title'),
  date: z.string().describe('Event date in ISO format'),
  location: z.string().describe('Event location'),
  attendees: z.array(z.string()).describe('List of attendee names'),
  isVirtual: z.boolean().describe('Whether the event is virtual')
})

export const TaskSchema = z.object({
  title: z.string().describe('Task title'),
  description: z.string().describe('Detailed task description'),
  priority: z
    .enum(['low', 'medium', 'high', 'urgent'])
    .describe('Task priority level'),
  dueDate: z.string().optional().describe('Due date in ISO format'),
  tags: z.array(z.string()).optional().describe('Task tags')
})

// Example tools for function calling
export const exampleTools = [
  {
    name: 'get_current_weather',
    description: 'Get the current weather in a given location',
    parameters: {
      type: 'object' as const,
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
    }
  },
  {
    name: 'search_database',
    description: 'Search the database for specific information',
    parameters: {
      type: 'object' as const,
      properties: {
        query: {
          type: 'string',
          description: 'The search query'
        },
        collection: {
          type: 'string',
          description: 'The database collection to search'
        },
        limit: {
          type: 'number',
          description: 'Maximum number of results to return'
        }
      },
      required: ['query', 'collection']
    }
  },
  {
    name: 'send_email',
    description: 'Send an email to a recipient',
    parameters: {
      type: 'object' as const,
      properties: {
        to: {
          type: 'string',
          description: 'Email recipient address'
        },
        subject: {
          type: 'string',
          description: 'Email subject line'
        },
        body: {
          type: 'string',
          description: 'Email body content'
        }
      },
      required: ['to', 'subject', 'body']
    }
  }
]
