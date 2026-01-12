import type { AITool } from '~/composables/useAITools'

export const sendNotificationTool: AITool = {
  name: 'send_notification',
  description: 'Send a push notification or email to a user',
  parameters: {
    type: 'object',
    properties: {
      userId: {
        type: 'string',
        description: 'The ID of the user to notify'
      },
      message: {
        type: 'string',
        description: 'The notification message content'
      },
      type: {
        type: 'string',
        enum: ['push', 'email', 'sms'],
        description: 'The type of notification to send'
      },
      priority: {
        type: 'string',
        enum: ['low', 'normal', 'high', 'urgent'],
        description: 'The priority level of the notification'
      }
    },
    required: ['userId', 'message']
  },
  execute: async (args) => {
    const {
      userId,
      message: _message,
      type = 'push',
      priority = 'normal'
    } = args

    try {
      // Hier würdest du deine Notification-Logik implementieren
      // z.B. Firebase Cloud Messaging, SendGrid, Twilio, etc.

      // Beispiel mit Firebase Messaging:
      // const { $messaging } = useNuxtApp()
      // await send($messaging, {
      //   token: userToken,
      //   notification: { title: 'Notification', body: message }
      // })

      return {
        success: true,
        userId,
        messageId: `msg_${Date.now()}`,
        type,
        priority,
        sentAt: new Date().toISOString()
      }
    } catch (error) {
      return {
        success: false,
        error:
          error instanceof Error
            ? error.message
            : 'Failed to send notification',
        userId
      }
    }
  }
}

export const sendEmailTool: AITool = {
  name: 'send_email',
  description: 'Send an email to a recipient',
  parameters: {
    type: 'object',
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
        description: 'Email body content (can be HTML)'
      },
      cc: {
        type: 'string',
        description: 'CC recipients (comma-separated emails)'
      }
    },
    required: ['to', 'subject', 'body']
  },
  execute: async (args) => {
    const { to, subject, body: _body, cc: _cc } = args

    try {
      // Email-Service Integration
      // z.B. SendGrid, Resend, NodeMailer, etc.

      return {
        success: true,
        to,
        subject,
        messageId: `email_${Date.now()}`,
        sentAt: new Date().toISOString()
      }
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to send email',
        to
      }
    }
  }
}
