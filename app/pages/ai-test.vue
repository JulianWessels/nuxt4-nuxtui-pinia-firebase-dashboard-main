<script setup lang="ts">
import { z } from 'zod'
import { availableTools } from '~/utils/ai-tools'

definePageMeta({
  title: 'AI Test'
})

const toast = useToast()
const selectedTab = ref('chat')

// Simple Chat
const { chat, chatStream, loading: chatLoading, error: chatError } = useAI()
const chatMessage = ref('')
const chatResponse = ref('')
const useStreaming = ref(true)

async function sendChat() {
  if (!chatMessage.value.trim()) return

  chatResponse.value = ''

  try {
    if (useStreaming.value) {
      // Streaming mode
      await chatStream(chatMessage.value, (chunk) => {
        chatResponse.value += chunk
      })

      toast.add({
        title: 'Success',
        description: 'Streaming completed',
        color: 'success'
      })
    } else {
      // Non-streaming mode
      const response = await chat(chatMessage.value)
      chatResponse.value = response.response

      toast.add({
        title: 'Success',
        description: 'Chat response received',
        color: 'success'
      })
    }
  } catch {
    toast.add({
      title: 'Error',
      description: chatError.value || 'Chat failed',
      color: 'error'
    })
  }
}

// Structured Output
const {
  getStructuredOutput,
  loading: structuredLoading,
  error: structuredError
} = useAITools()
const structuredMessage = ref('')
const structuredResponse = ref<Record<string, unknown> | null>(null)

const PersonSchema = z.object({
  name: z.string().describe('Full name of the person'),
  age: z.number().describe('Age in years'),
  email: z.string().email().describe('Email address'),
  occupation: z.string().optional().describe('Job or profession')
})

async function extractStructured() {
  if (!structuredMessage.value.trim()) return

  try {
    const result = await getStructuredOutput(
      structuredMessage.value,
      PersonSchema
    )
    structuredResponse.value = result
    toast.add({
      title: 'Success',
      description: 'Structured data extracted',
      color: 'success'
    })
  } catch {
    toast.add({
      title: 'Error',
      description: structuredError.value || 'Extraction failed',
      color: 'error'
    })
  }
}

// Function Calling
const {
  chatWithTools,
  loading: toolsLoading,
  error: toolsError
} = useAITools()
const toolsMessage = ref('')
const toolsResponse = ref<Record<string, unknown> | null>(null)
const selectedTools = ref<string[]>(['weather'])

async function callWithTools() {
  if (!toolsMessage.value.trim()) return
  if (selectedTools.value.length === 0) {
    toast.add({
      title: 'Error',
      description: 'Bitte wähle mindestens ein Tool aus',
      color: 'error'
    })
    return
  }

  try {
    // Map selected tool IDs to actual tool names for server
    const toolNameMap: Record<string, string> = {
      weather: 'get_current_weather',
      calendar: 'create_calendar_event',
      database: 'search_database'
    }

    const toolNames = selectedTools.value
      .map(id => toolNameMap[id])
      .filter(Boolean)

    const result = await chatWithTools(toolsMessage.value, toolNames)
    toolsResponse.value = result
    toast.add({
      title: 'Success',
      description: 'Tools executed successfully',
      color: 'success'
    })
  } catch {
    toast.add({
      title: 'Error',
      description: toolsError.value || 'Tool execution failed',
      color: 'error'
    })
  }
}
</script>

<template>
  <UDashboardPanel id="ai-test">
    <template #header>
      <UDashboardNavbar title="AI Funktionen Testen">
        <template #leading>
          <UDashboardSidebarCollapse />
        </template>
      </UDashboardNavbar>
    </template>

    <template #body>
      <UDashboardPanelContent class="p-6">
        <div class="w-full space-y-6">
          <!-- Tab Navigation -->
          <div
            class="flex gap-2 border-b border-gray-200 dark:border-gray-800 pb-2"
          >
            <UButton
              :variant="selectedTab === 'chat' ? 'solid' : 'ghost'"
              @click="selectedTab = 'chat'"
            >
              Simple Chat
            </UButton>
            <UButton
              :variant="selectedTab === 'structured' ? 'solid' : 'ghost'"
              @click="selectedTab = 'structured'"
            >
              Structured Output
            </UButton>
            <UButton
              :variant="selectedTab === 'tools' ? 'solid' : 'ghost'"
              @click="selectedTab = 'tools'"
            >
              Function Calling
            </UButton>
          </div>

          <!-- Simple Chat Tab -->
          <div v-if="selectedTab === 'chat'">
            <UCard>
              <template #header>
                <h3 class="text-lg font-semibold">
                  Simple Chat
                </h3>
              </template>

              <div class="space-y-4">
                <div class="flex items-center gap-2 mb-4">
                  <UToggle v-model="useStreaming" />
                  <span class="text-sm text-gray-600 dark:text-gray-400">
                    Streaming {{ useStreaming ? "aktiviert" : "deaktiviert" }}
                  </span>
                </div>

                <UTextarea
                  v-model="chatMessage"
                  class="w-full"
                  placeholder="z.B. Erkläre mir Nuxt.js in 2 Sätzen"
                  :rows="3"
                />

                <div class="flex gap-2 flex-wrap">
                  <UButton
                    :loading="chatLoading"
                    :disabled="!chatMessage.trim()"
                    @click="sendChat"
                  >
                    Nachricht senden
                  </UButton>

                  <UButton
                    variant="soft"
                    color="primary"
                    size="sm"
                    @click="
                      chatMessage = 'Erkläre mir Nuxt.js in 2 Sätzen';
                      sendChat();
                    "
                  >
                    Beispiel: Nuxt.js
                  </UButton>

                  <UButton
                    variant="soft"
                    color="primary"
                    size="sm"
                    @click="
                      chatMessage
                        = 'Was ist der Unterschied zwischen Vue 2 und Vue 3?';
                      sendChat();
                    "
                  >
                    Beispiel: Vue 2 vs 3
                  </UButton>

                  <UButton
                    variant="soft"
                    color="primary"
                    size="sm"
                    @click="
                      chatMessage
                        = 'Schreibe ein kurzes Gedicht über TypeScript';
                      sendChat();
                    "
                  >
                    Beispiel: Gedicht
                  </UButton>
                </div>

                <div v-if="chatResponse" class="space-y-2">
                  <p class="text-sm font-medium">
                    Antwort:
                  </p>
                  <UCard>
                    <p class="whitespace-pre-wrap">
                      {{ chatResponse }}
                    </p>
                  </UCard>
                </div>

                <UAlert v-if="chatError" color="error" :title="chatError" />
              </div>
            </UCard>
          </div>

          <!-- Structured Output Tab -->
          <div v-if="selectedTab === 'structured'">
            <UCard>
              <template #header>
                <h3 class="text-lg font-semibold">
                  Structured Output (Zod)
                </h3>
              </template>

              <div class="space-y-4">
                <UAlert
                  color="info"
                  title="Person Schema"
                  description="Extrahiert: Name, Alter, Email, Beruf"
                />

                <UTextarea
                  v-model="structuredMessage"
                  class="w-full"
                  placeholder="z.B. John Doe ist 30 Jahre alt und arbeitet als Software Developer. Seine Email ist john@example.com"
                  :rows="4"
                />

                <div class="flex gap-2 flex-wrap">
                  <UButton
                    :loading="structuredLoading"
                    :disabled="!structuredMessage.trim()"
                    @click="extractStructured"
                  >
                    Daten extrahieren
                  </UButton>

                  <UButton
                    variant="soft"
                    color="primary"
                    size="sm"
                    @click="
                      structuredMessage
                        = 'John Doe ist 30 Jahre alt und arbeitet als Software Developer. Seine Email ist john@example.com';
                      extractStructured();
                    "
                  >
                    Beispiel: John Doe
                  </UButton>

                  <UButton
                    variant="soft"
                    color="primary"
                    size="sm"
                    @click="
                      structuredMessage
                        = 'Sarah Miller, 28 Jahre, UX Designer, Kontakt: sarah.miller@design-studio.com';
                      extractStructured();
                    "
                  >
                    Beispiel: Sarah Miller
                  </UButton>

                  <UButton
                    variant="soft"
                    color="primary"
                    size="sm"
                    @click="
                      structuredMessage
                        = 'Mike Schmidt ist 35 und seine Email lautet mike.s@techcorp.de. Er arbeitet als Product Manager.';
                      extractStructured();
                    "
                  >
                    Beispiel: Mike Schmidt
                  </UButton>
                </div>

                <div v-if="structuredResponse" class="space-y-4">
                  <div>
                    <p class="text-sm font-medium mb-2">
                      Extrahierte Daten:
                    </p>
                    <UCard>
                      <dl class="space-y-2">
                        <div class="flex justify-between">
                          <dt class="font-medium">
                            Name:
                          </dt>
                          <dd>{{ structuredResponse.name }}</dd>
                        </div>
                        <div class="flex justify-between">
                          <dt class="font-medium">
                            Alter:
                          </dt>
                          <dd>{{ structuredResponse.age }}</dd>
                        </div>
                        <div class="flex justify-between">
                          <dt class="font-medium">
                            Email:
                          </dt>
                          <dd>{{ structuredResponse.email }}</dd>
                        </div>
                        <div
                          v-if="structuredResponse.occupation"
                          class="flex justify-between"
                        >
                          <dt class="font-medium">
                            Beruf:
                          </dt>
                          <dd>{{ structuredResponse.occupation }}</dd>
                        </div>
                      </dl>
                    </UCard>
                  </div>

                  <div>
                    <p class="text-sm font-medium mb-2">
                      Raw JSON
                    </p>
                    <UCard>
                      <pre class="text-xs overflow-auto">{{
                        JSON.stringify(structuredResponse, null, 2)
                      }}</pre>
                    </UCard>
                  </div>
                </div>

                <UAlert
                  v-if="structuredError"
                  color="error"
                  :title="structuredError"
                />
              </div>
            </UCard>
          </div>

          <!-- Function Calling Tab -->
          <div v-if="selectedTab === 'tools'">
            <UCard>
              <template #header>
                <h3 class="text-lg font-semibold">
                  Function Calling
                </h3>
              </template>

              <div class="space-y-4">
                <UAlert
                  color="primary"
                  icon="i-lucide-wrench"
                  title="Function Calling"
                  description="Wähle Tools aus, die die KI verwenden kann"
                />

                <div>
                  <p class="text-sm font-medium mb-3">
                    Verfügbare Tools:
                  </p>
                  <div class="grid grid-cols-1 md:grid-cols-3 gap-3">
                    <UCard
                      v-for="toolItem in availableTools"
                      :key="toolItem.id"
                      :ui="{
                        body: 'p-3'
                      }"
                    >
                      <label class="flex items-center gap-2 cursor-pointer">
                        <UCheckbox
                          v-model="selectedTools"
                          :value="toolItem.id"
                        />
                        <UIcon :name="toolItem.icon" class="size-5" />
                        <span class="text-sm font-medium">{{
                          toolItem.label
                        }}</span>
                      </label>
                      <p
                        class="text-xs text-gray-500 dark:text-gray-400 mt-1 ml-7"
                      >
                        {{ toolItem.tool.description }}
                      </p>
                    </UCard>
                  </div>
                </div>

                <UTextarea
                  v-model="toolsMessage"
                  class="w-full"
                  placeholder="z.B. What is the weather like in Berlin?"
                  :rows="3"
                />

                <div class="flex gap-2 flex-wrap">
                  <UButton
                    :loading="toolsLoading"
                    :disabled="
                      !toolsMessage.trim() || selectedTools.length === 0
                    "
                    @click="callWithTools"
                  >
                    Mit Tools ausführen
                  </UButton>

                  <UButton
                    variant="soft"
                    color="primary"
                    size="sm"
                    @click="
                      selectedTools = ['weather'];
                      toolsMessage = 'How is the weather in Berlin today?';
                      callWithTools();
                    "
                  >
                    🌤️ Weather: Berlin
                  </UButton>

                  <UButton
                    variant="soft"
                    color="primary"
                    size="sm"
                    @click="
                      selectedTools = ['calendar'];
                      toolsMessage
                        = 'Create a meeting tomorrow at 10am titled Team Standup';
                      callWithTools();
                    "
                  >
                    📅 Calendar: Meeting
                  </UButton>

                  <UButton
                    variant="soft"
                    color="primary"
                    size="sm"
                    @click="
                      selectedTools = ['database'];
                      toolsMessage = 'Search for users in the database';
                      callWithTools();
                    "
                  >
                    🗄️ Database: Search
                  </UButton>

                  <UButton
                    variant="soft"
                    color="primary"
                    size="sm"
                    @click="
                      selectedTools = ['weather', 'calendar'];
                      toolsMessage
                        = 'Check the weather in Tokyo and create a meeting for next Monday if it will be sunny';
                      callWithTools();
                    "
                  >
                    🔀 Multi-Tool
                  </UButton>
                </div>

                <div v-if="toolsResponse" class="space-y-4">
                  <UCard v-if="toolsResponse.response">
                    <template #header>
                      <p class="text-sm font-medium">
                        Antwort
                      </p>
                    </template>
                    <p class="whitespace-pre-wrap">
                      {{ toolsResponse.response }}
                    </p>
                  </UCard>

                  <UCard>
                    <template #header>
                      <p class="text-sm font-medium">
                        Raw Response
                      </p>
                    </template>
                    <pre class="text-xs overflow-auto max-h-96">{{
                      JSON.stringify(toolsResponse, null, 2)
                    }}</pre>
                  </UCard>
                </div>

                <UAlert v-if="toolsError" color="error" :title="toolsError" />
              </div>
            </UCard>
          </div>
        </div>
      </UDashboardPanelContent>
    </template>
  </UDashboardPanel>
</template>
