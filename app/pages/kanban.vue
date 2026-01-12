<script setup lang="ts">
import { VueDraggable } from 'vue-draggable-plus'
import type { KanbanTask, KanbanColumn, KanbanStatus } from '~/types'

const columns: KanbanColumn[] = [
  { id: 'todo', title: 'To Do' },
  { id: 'in_progress', title: 'In Progress' },
  { id: 'review', title: 'Review' },
  { id: 'done', title: 'Done' }
]

// State grouped by column for vue-draggable-plus
const columnTasks = ref<Record<KanbanStatus, KanbanTask[]>>({
  todo: [
    {
      id: 'TASK-1',
      title: 'Design System Update',
      description: 'Update color palette and typography components',
      status: 'todo',
      priority: 'high',
      dueDate: '2024-03-20'
    },
    {
      id: 'TASK-4',
      title: 'API Optimization',
      description: 'Optimize database queries for customers endpoint',
      status: 'todo',
      priority: 'low'
    }
  ],
  in_progress: [
    {
      id: 'TASK-2',
      title: 'Kanban Board Implementation',
      description: 'Create new dashboard page for project management',
      status: 'in_progress',
      priority: 'high',
      dueDate: '2024-03-15'
    }
  ],
  review: [],
  done: [
    {
      id: 'TASK-3',
      title: 'User Authentication',
      description: 'Fix login session timeout issue',
      status: 'done',
      priority: 'medium',
      dueDate: '2024-03-10'
    }
  ]
})

const q = ref('')

// Computed property to get total task count across all columns
const totalTaskCount = computed(() => {
  return Object.values(columnTasks.value).reduce(
    (acc, tasks) => acc + tasks.length,
    0
  )
})

// Helper to check if a task matches the search query
function matchesSearch(task: KanbanTask) {
  if (!q.value) return true
  const query = q.value.toLowerCase()
  return (
    task.title.toLowerCase().includes(query)
    || task.description?.toLowerCase().includes(query) === true
  )
}

const getPriorityColor = (priority?: string) => {
  switch (priority) {
    case 'high':
      return 'error'
    case 'medium':
      return 'warning'
    case 'low':
      return 'success'
    default:
      return 'neutral'
  }
}

// When a task is added to a new column via drag-and-drop, update its status
function onTaskAdded(_event: unknown, status: KanbanStatus) {
  // vue-draggable-plus mutates the array.
  // We need to find the task in the new array that has the wrong status and update it.
  const tasks = columnTasks.value[status]
  tasks.forEach((t) => {
    if (t.status !== status) {
      t.status = status
    }
  })
}

function updateTaskPriority(
  task: KanbanTask,
  newPriority: KanbanTask['priority']
) {
  task.priority = newPriority
}

// Priority sorting logic
const priorityOrder: Record<string, number> = { high: 0, medium: 1, low: 2 }

function sortTasks(tasks: KanbanTask[]) {
  return [...tasks].sort((a, b) => {
    const aPrio = a.priority ? priorityOrder[a.priority] ?? 3 : 3
    const bPrio = b.priority ? priorityOrder[b.priority] ?? 3 : 3
    return aPrio - bPrio
  })
}

// Watch for changes in columnTasks and sort them
watch(
  columnTasks,
  (newVal) => {
    Object.keys(newVal).forEach((status) => {
      const tasks = newVal[status as KanbanStatus]
      const sorted = sortTasks(tasks)

      // Only update if the order actually changed to avoid infinite loops
      const hasChanged = tasks.some((t, i) => t.id !== sorted[i]?.id)
      if (hasChanged) {
        columnTasks.value[status as KanbanStatus] = sorted
      }
    })
  },
  { deep: true, immediate: true }
)

const getContextMenuItems = (task: KanbanTask) => {
  return [
    [
      {
        label: 'Priority',
        type: 'label' as const
      },
      {
        label: 'High',
        color: 'error' as const,
        onSelect: () => updateTaskPriority(task, 'high')
      },
      {
        label: 'Medium',
        color: 'warning' as const,
        onSelect: () => updateTaskPriority(task, 'medium')
      },
      {
        label: 'Low',
        color: 'success' as const,
        onSelect: () => updateTaskPriority(task, 'low')
      }
    ]
  ]
}

// Add Modal
const isAddModalOpen = ref(false)
const selectedStatus = ref<KanbanStatus | undefined>(undefined)

function openAddModal(status?: KanbanStatus) {
  selectedStatus.value = status
  isAddModalOpen.value = true
}

function handleCreate(taskData: {
  title: string
  description?: string
  status: KanbanStatus
  priority: 'low' | 'medium' | 'high'
}) {
  const newTask: KanbanTask = {
    id: `TASK-${totalTaskCount.value + 1}`,
    title: taskData.title,
    description: taskData.description,
    status: taskData.status,
    priority: taskData.priority,
    dueDate: new Date().toISOString().split('T')[0]
  }

  // Add to the correct column array
  if (columnTasks.value[taskData.status]) {
    columnTasks.value[taskData.status].push(newTask)
  }
}
</script>

<template>
  <UDashboardPanel id="kanban">
    <template #header>
      <UDashboardNavbar title="Kanban" :badge="totalTaskCount">
        <template #leading>
          <UDashboardSidebarCollapse />
        </template>

        <template #right>
          <UInput
            v-model="q"
            icon="i-lucide-search"
            placeholder="Search tasks..."
            class="hidden lg:block"
          />
          <UButton
            label="New Task"
            trailing-icon="i-lucide-plus"
            color="neutral"
            variant="ghost"
            @click="openAddModal()"
          />
        </template>
      </UDashboardNavbar>
    </template>

    <template #body>
      <div class="flex-1 overflow-x-auto p-6">
        <div
          class="grid grid-cols-1 md:grid-cols-4 gap-6 h-full min-w-[1200px] md:min-w-0"
        >
          <!-- Columns -->
          <div
            v-for="column in columns"
            :key="column.id"
            class="flex flex-col bg-elevated/50 rounded-xl border border-default min-h-0"
          >
            <!-- Column Header -->
            <div
              class="p-3 flex items-center justify-between border-b border-default"
            >
              <div class="flex items-center gap-2">
                <span class="font-semibold text-highlighted">{{
                  column.title
                }}</span>
                <UBadge
                  color="neutral"
                  variant="subtle"
                  size="xs"
                  class="rounded-full"
                >
                  {{ columnTasks[column.id as KanbanStatus].length }}
                </UBadge>
              </div>
              <UButton
                icon="i-lucide-plus"
                color="neutral"
                variant="ghost"
                size="xs"
                @click="openAddModal(column.id as KanbanStatus)"
              />
            </div>

            <!-- Tasks List -->
            <div class="p-3 flex-1 overflow-y-auto">
              <VueDraggable
                v-model="columnTasks[column.id as KanbanStatus]"
                :group="{ name: 'kanban', pull: true, put: true }"
                :animation="200"
                ghost-class="ghost"
                class="flex flex-col gap-3 min-h-[150px]"
                @add="onTaskAdded($event, column.id as KanbanStatus)"
              >
                <div
                  v-for="task in columnTasks[column.id as KanbanStatus]"
                  v-show="matchesSearch(task)"
                  :key="task.id"
                >
                  <UContextMenu :items="getContextMenuItems(task)">
                    <UCard
                      :ui="{
                        root: 'cursor-grab active:cursor-grabbing hover:ring-2 hover:ring-primary-500/50 active:ring-0 active:rotate-5 transition-all ',
                        body: 'p-3 sm:p-3',
                        header: 'p-3 sm:p-3',
                        footer: 'p-3 sm:p-3'
                      }"
                    >
                      <div class="flex items-start justify-between gap-2 mb-2">
                        <span class="text-xs font-medium text-muted">{{
                          task.id
                        }}</span>
                        <UBadge
                          v-if="task.priority"
                          :color="getPriorityColor(task.priority)"
                          variant="subtle"
                          size="xs"
                        >
                          {{ task.priority }}
                        </UBadge>
                      </div>

                      <h3 class="text-sm font-medium text-highlighted mb-1">
                        {{ task.title }}
                      </h3>
                      <p
                        v-if="task.description"
                        class="text-xs text-muted line-clamp-2 mb-3"
                      >
                        {{ task.description }}
                      </p>

                      <div
                        class="flex items-center justify-between mt-auto pt-2 border-t border-default"
                      >
                        <UAvatar
                          src="https://avatars.githubusercontent.com/u/739984?v=4"
                          alt="Avatar"
                          size="2xs"
                        />
                        <div
                          v-if="task.dueDate"
                          class="flex items-center text-xs text-muted"
                        >
                          <UIcon
                            name="i-lucide-calendar"
                            class="w-3 h-3 mr-1"
                          />
                          {{ task.dueDate }}
                        </div>
                      </div>
                    </UCard>
                  </UContextMenu>
                </div>
              </VueDraggable>
            </div>
          </div>
        </div>

        <KanbanAddModal
          v-model:open="isAddModalOpen"
          :status="selectedStatus"
          @create="handleCreate"
        />
      </div>
    </template>
  </UDashboardPanel>
</template>

<style scoped>
.ghost {
  opacity: 0.5;
  background: rgb(var(--color-primary-500) / 0.1);
  border: 2px dashed rgb(var(--color-primary-500));
  border-radius: 0.75rem;
}
</style>
