import { weatherTool } from './weather'
import { searchDatabaseTool } from './database'
import { sendNotificationTool, sendEmailTool } from './notifications'
import { createEventTool } from './calendar'

// Export all tools from a central location
export {
  weatherTool,
  searchDatabaseTool,
  sendNotificationTool,
  sendEmailTool,
  createEventTool
}

// Helper function to get all tools as array
export const getAllTools = () => {
  return [
    weatherTool,
    searchDatabaseTool,
    sendNotificationTool,
    sendEmailTool,
    createEventTool
  ]
}

// Helper function to get specific tools by name
export const getToolsByNames = (names: string[]) => {
  const allTools = getAllTools()
  return allTools.filter(tool => names.includes(tool.name))
}

// Export types
export type { AITool } from '~/composables/useAITools'
