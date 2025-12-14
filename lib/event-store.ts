import type { AuraEvent, DerivedState, Task, Activity, Project } from "./types"
import { safeLocalStorage } from "./env-utils"

const EVENTS_KEY = "aura_events"

const storage = safeLocalStorage()

export class EventStore {
  private events: AuraEvent[] = []
  private listeners: ((event: AuraEvent) => void)[] = []

  constructor() {
    if (typeof window !== "undefined") {
      this.loadEvents()
    }
  }

  append(event: AuraEvent): void {
    this.events.push(event)
    this.saveEvents()
    this.notifyListeners(event)
  }

  getEvents(): AuraEvent[] {
    return [...this.events]
  }

  clear(): void {
    this.events = []
    this.saveEvents()
  }

  subscribe(listener: (event: AuraEvent) => void): () => void {
    this.listeners.push(listener)
    return () => {
      this.listeners = this.listeners.filter((l) => l !== listener)
    }
  }

  private notifyListeners(event: AuraEvent): void {
    this.listeners.forEach((listener) => listener(event))
  }

  private saveEvents(): void {
    try {
      storage.setItem(EVENTS_KEY, JSON.stringify(this.events))
    } catch (error) {
      console.error("[AURA] Failed to save events:", error)
    }
  }

  private loadEvents(): void {
    try {
      const stored = storage.getItem(EVENTS_KEY)
      if (stored) {
        this.events = JSON.parse(stored)
      }
    } catch (error) {
      console.error("[AURA] Failed to load events:", error)
    }
  }

  deriveState(): DerivedState {
    const tasks = new Map<string, Task>()
    const activities: Activity[] = []
    const projects = new Map<string, Project>()
    let currentActivity: Activity | null = null
    let isIdle = false
    let idleStartedAt: number | null = null

    for (const event of this.events) {
      switch (event.type) {
        case "PROJECT_CREATED":
          projects.set(event.projectId, {
            id: event.projectId,
            name: event.name,
            color: event.color,
            status: "active",
            createdAt: event.timestamp,
          })
          break

        case "PROJECT_ARCHIVED": {
          const project = projects.get(event.projectId)
          if (project) {
            project.status = "archived"
            project.archivedAt = event.timestamp
          }
          break
        }

        case "PROJECT_UPDATED": {
          const project = projects.get(event.projectId)
          if (project && event.updates) {
            Object.assign(project, event.updates)
          }
          break
        }

        case "TASK_CREATED":
          tasks.set(event.taskId, {
            id: event.taskId,
            title: event.title,
            status: "active",
            createdAt: event.timestamp,
          })
          break

        case "TASK_UPDATED": {
          const task = tasks.get(event.taskId)
          if (task && event.updates) {
            Object.assign(task, event.updates)
          }
          break
        }

        case "TASK_STARTED": {
          const task = tasks.get(event.taskId)
          if (task) {
            task.status = "active"
            task.startedAt = event.timestamp
          }
          break
        }

        case "TASK_PAUSED": {
          const task = tasks.get(event.taskId)
          if (task && task.startedAt) {
            task.status = "paused"
            task.pausedAt = event.timestamp
          }
          break
        }

        case "TASK_COMPLETED": {
          const task = tasks.get(event.taskId)
          if (task) {
            task.status = "completed"
            task.completedAt = event.timestamp
          }
          break
        }

        case "ACTIVITY_STARTED":
          currentActivity = {
            id: event.activityId,
            name: event.name,
            taskId: event.taskId,
            startedAt: event.timestamp,
            duration: 0,
          }
          activities.push(currentActivity)
          break

        case "ACTIVITY_ENDED":
          if (currentActivity && currentActivity.id === event.activityId) {
            currentActivity.endedAt = event.timestamp
            currentActivity.duration = event.timestamp - currentActivity.startedAt
            currentActivity = null
          }
          break

        case "IDLE_ENTERED":
          isIdle = true
          idleStartedAt = event.timestamp
          break

        case "IDLE_EXITED":
          isIdle = false
          idleStartedAt = null
          break
      }
    }

    // Update current activity duration
    if (currentActivity) {
      currentActivity.duration = Date.now() - currentActivity.startedAt
    }

    return {
      tasks,
      activities,
      projects,
      currentActivity,
      isIdle,
      idleStartedAt,
    }
  }

  export(): string {
    return JSON.stringify(this.events, null, 2)
  }
}

let _eventStore: EventStore | null = null

export function getEventStore(): EventStore {
  if (!_eventStore) {
    _eventStore = new EventStore()
  }
  return _eventStore
}

export const eventStore = typeof window !== "undefined" ? new EventStore() : ({} as EventStore)
