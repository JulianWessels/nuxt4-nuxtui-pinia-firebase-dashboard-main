<script setup lang="ts">
import * as z from 'zod'
import type { FormSubmitEvent } from '@nuxt/ui'
import type { KanbanStatus } from '~/types'

const props = defineProps<{
  open: boolean
  status?: KanbanStatus
}>()

const emit = defineEmits(['update:open', 'create'])

const isOpen = computed({
  get: () => props.open,
  set: value => emit('update:open', value)
})

const schema = z.object({
  title: z.string().min(2, 'Too short'),
  description: z.string().optional(),
  status: z.enum(['todo', 'in_progress', 'review', 'done']),
  priority: z.enum(['low', 'medium', 'high'])
})

type Schema = z.output<typeof schema>

const state = reactive<Partial<Schema>>({
  title: undefined,
  description: undefined,
  status: props.status || 'todo',
  priority: 'medium'
})

const toast = useToast()

async function onSubmit(event: FormSubmitEvent<Schema>) {
  emit('create', event.data)
  toast.add({
    title: 'Success',
    description: `Task "${event.data.title}" created`,
    color: 'success'
  })
  isOpen.value = false

  // Reset state
  state.title = undefined
  state.description = undefined
  state.status = props.status || 'todo'
  state.priority = 'medium'
}

watch(
  () => props.status,
  (newStatus) => {
    if (newStatus) {
      state.status = newStatus
    }
  }
)
</script>

<template>
  <UModal
    v-model:open="isOpen"
    title="New Task"
    description="Add a new task to the board"
  >
    <template #body>
      <UForm
        :schema="schema"
        :state="state"
        class="space-y-4"
        @submit="onSubmit"
      >
        <UFormField label="Title" name="title" required>
          <UInput
            v-model="state.title"
            class="w-full"
            placeholder="Task title"
            autofocus
          />
        </UFormField>

        <UFormField label="Description" name="description">
          <UTextarea
            v-model="state.description"
            class="w-full"
            placeholder="Task description"
          />
        </UFormField>

        <div class="flex gap-4">
          <UFormField label="Status" name="status" class="flex-1">
            <USelect
              v-model="state.status"
              :items="[
                { label: 'To Do', value: 'todo' },
                { label: 'In Progress', value: 'in_progress' },
                { label: 'Review', value: 'review' },
                { label: 'Done', value: 'done' }
              ]"
              class="w-full"
            />
          </UFormField>

          <UFormField label="Priority" name="priority" class="flex-1">
            <USelect
              v-model="state.priority"
              :items="[
                { label: 'Low', value: 'low' },
                { label: 'Medium', value: 'medium' },
                { label: 'High', value: 'high' }
              ]"
              class="w-full"
            />
          </UFormField>
        </div>

        <div class="flex justify-end gap-2 pt-2">
          <UButton
            label="Cancel"
            color="neutral"
            variant="subtle"
            @click="isOpen = false"
          />
          <UButton
            label="Create"
            color="primary"
            variant="solid"
            type="submit"
          />
        </div>
      </UForm>
    </template>
  </UModal>
</template>
