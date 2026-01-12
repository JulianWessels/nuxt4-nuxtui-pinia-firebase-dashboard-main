# AI Integration - Verwendungsbeispiele

## 1. Einfacher Chat

```typescript
const { chat, loading, error } = useAI();

const response = await chat("Erkläre mir Nuxt.js in 2 Sätzen");
console.log(response.response);
```

## 2. Structured Output mit Zod

### Beispiel: Person extrahieren

```typescript
import { z } from "zod";

const PersonSchema = z.object({
  name: z.string().describe("The person's full name"),
  age: z.number().describe("The person's age in years"),
  email: z.string().email().describe("Email address"),
  occupation: z.string().optional().describe("Job or profession"),
});

const { getStructuredOutput } = useAITools();

const person = await getStructuredOutput(
  "John Doe is a 30 year old software developer. His email is john@example.com",
  PersonSchema
);

console.log(person);
// { name: 'John Doe', age: 30, email: 'john@example.com', occupation: 'software developer' }
```

### Beispiel: Event Details

```typescript
const EventSchema = z.object({
  title: z.string().describe("Event title"),
  date: z.string().describe("Event date in ISO format"),
  location: z.string().describe("Event location"),
  attendees: z.array(z.string()).describe("List of attendee names"),
  isVirtual: z.boolean().describe("Whether the event is virtual"),
});

const event = await getStructuredOutput(
  "We have a team meeting on 2024-03-15 at the office in Berlin. John, Sarah and Mike will attend.",
  EventSchema
);
```

### Beispiel: Task Parsing

```typescript
const TaskSchema = z.object({
  title: z.string().describe("Task title"),
  description: z.string().describe("Detailed task description"),
  priority: z
    .enum(["low", "medium", "high", "urgent"])
    .describe("Priority level"),
  dueDate: z.string().optional().describe("Due date in ISO format"),
  tags: z.array(z.string()).optional().describe("Task tags"),
});

const task = await getStructuredOutput(
  "URGENT: Fix the login bug by tomorrow. This is blocking the release.",
  TaskSchema
);
```

## 3. Function Calling mit Tools

### Beispiel: Wetter-Tool

```typescript
import type { AITool } from "~/composables/useAITools";

const weatherTool: AITool = {
  name: "get_current_weather",
  description: "Get the current weather in a location",
  parameters: {
    type: "object",
    properties: {
      location: {
        type: "string",
        description: "The city and state, e.g. San Francisco, CA",
      },
      unit: {
        type: "string",
        enum: ["celsius", "fahrenheit"],
        description: "Temperature unit",
      },
    },
    required: ["location"],
  },
  execute: async (args) => {
    // Hier würde die echte Wetter-API aufgerufen
    const { location, unit = "celsius" } = args;
    return {
      temperature: 22,
      condition: "sunny",
      location,
      unit,
    };
  },
};

const { chatWithTools } = useAITools();

const response = await chatWithTools("What is the weather like in Berlin?", [
  weatherTool,
]);

console.log(response);
// Die KI erkennt, dass sie das Weather-Tool aufrufen muss
// und führt es automatisch aus
```

### Beispiel: Datenbank-Such-Tool

```typescript
const searchTool: AITool = {
  name: "search_database",
  description: "Search the Firestore database",
  parameters: {
    type: "object",
    properties: {
      collection: {
        type: "string",
        description: "Collection name (users, posts, etc.)",
      },
      query: {
        type: "string",
        description: "Search query",
      },
      limit: {
        type: "number",
        description: "Max results to return",
      },
    },
    required: ["collection", "query"],
  },
  execute: async (args) => {
    const { collection, query, limit = 10 } = args;
    const { $firestore } = useNuxtApp();

    // Firestore Query
    const snapshot = await getDocs(
      query(
        collection($firestore, collection as string),
        limit(limit as number)
      )
    );

    return snapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    }));
  },
};

const response = await chatWithTools("Find all active users", [searchTool]);
```

### Beispiel: Mehrere Tools kombinieren

```typescript
const tools: AITool[] = [
  weatherTool,
  searchTool,
  {
    name: "send_notification",
    description: "Send a push notification",
    parameters: {
      type: "object",
      properties: {
        userId: { type: "string", description: "User ID" },
        message: { type: "string", description: "Notification message" },
      },
      required: ["userId", "message"],
    },
    execute: async (args) => {
      // Notification Logic
      return { success: true, messageId: "123" };
    },
  },
];

const response = await chatWithTools(
  "Send a weather notification to all users in Berlin",
  tools
);

// Die KI kann mehrere Tools kombinieren:
// 1. Weather Tool aufrufen für Berlin
// 2. Search Tool für User in Berlin
// 3. Notification Tool für jeden User
```

## 4. Vue Component Beispiel

```vue
<script setup lang="ts">
import { z } from "zod";

const { getStructuredOutput, loading, error } = useAITools();

const UserSchema = z.object({
  name: z.string(),
  email: z.string().email(),
  role: z.enum(["admin", "user", "guest"]),
});

const extractedData = ref();
const userInput = ref("");

async function extractUserInfo() {
  try {
    const result = await getStructuredOutput(userInput.value, UserSchema);
    extractedData.value = result;
  } catch (err) {
    console.error("Error:", err);
  }
}
</script>

<template>
  <div>
    <UTextarea v-model="userInput" placeholder="Enter user information..." />

    <UButton :loading="loading" @click="extractUserInfo">
      Extract Information
    </UButton>

    <div v-if="extractedData">
      <h3>Extracted Data:</h3>
      <pre>{{ extractedData }}</pre>
    </div>

    <UAlert v-if="error" color="error">
      {{ error }}
    </UAlert>
  </div>
</template>
```

## Verfügbare Modelle

Standard: `meta-llama/llama-3.1-8b-instruct:free` (kostenlos)

Andere OpenRouter Modelle:

- `anthropic/claude-3-sonnet`
- `openai/gpt-4-turbo`
- `google/gemini-pro`
- `meta-llama/llama-3-70b-instruct`

Modell als Parameter übergeben:

```typescript
await chat("Hello", "anthropic/claude-3-sonnet");
```
