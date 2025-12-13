export interface Entry {
  id: string
  title: string
  content: string
  prompt: string
  timestamp: number
  links: string[]
  metadata?: {
    heavy?: string[]
    mute?: string[]
    anchor?: boolean
    drift?: boolean
    locked?: boolean
    lockedUntil?: number
    lastVisited?: number
    visitCount?: number
    createdAt?: number
  }
}

export interface LinkTemperature {
  source: string
  target: string
  temperature: number
  lastReferenced: number
}

export interface CommandResult {
  success: boolean
  message?: string
  type:
    | "focus"
    | "break"
    | "heavy"
    | "mute"
    | "hold"
    | "resume"
    | "anchor"
    | "drift"
    | "silence"
    | "status"
    | "task"
    | "start"
    | "stop"
    | "pause"
    | "log"
    | "project"
    | "error"
}

export type EventType =
  | "TASK_CREATED"
  | "TASK_STARTED"
  | "TASK_PAUSED"
  | "TASK_COMPLETED"
  | "ACTIVITY_STARTED"
  | "ACTIVITY_ENDED"
  | "TEXT_WRITTEN"
  | "IDLE_ENTERED"
  | "IDLE_EXITED"
  | "ENTRY_CREATED"
  | "ENTRY_UPDATED"
  | "PROJECT_CREATED"
  | "PROJECT_ARCHIVED"

export interface BaseEvent {
  id: string
  type: EventType
  timestamp: number
}

export interface TaskCreatedEvent extends BaseEvent {
  type: "TASK_CREATED"
  taskId: string
  title: string
}

export interface TaskStartedEvent extends BaseEvent {
  type: "TASK_STARTED"
  taskId: string
}

export interface TaskPausedEvent extends BaseEvent {
  type: "TASK_PAUSED"
  taskId: string
}

export interface TaskCompletedEvent extends BaseEvent {
  type: "TASK_COMPLETED"
  taskId: string
}

export interface ActivityStartedEvent extends BaseEvent {
  type: "ACTIVITY_STARTED"
  activityId: string
  name: string
  taskId?: string
}

export interface ActivityEndedEvent extends BaseEvent {
  type: "ACTIVITY_ENDED"
  activityId: string
}

export interface TextWrittenEvent extends BaseEvent {
  type: "TEXT_WRITTEN"
  entryId: string
  wordCount: number
}

export interface IdleEnteredEvent extends BaseEvent {
  type: "IDLE_ENTERED"
}

export interface IdleExitedEvent extends BaseEvent {
  type: "IDLE_EXITED"
}

export interface EntryCreatedEvent extends BaseEvent {
  type: "ENTRY_CREATED"
  entry: Entry
}

export interface EntryUpdatedEvent extends BaseEvent {
  type: "ENTRY_UPDATED"
  entryId: string
  updates: Partial<Entry>
}

export type AuraEvent =
  | TaskCreatedEvent
  | TaskStartedEvent
  | TaskPausedEvent
  | TaskCompletedEvent
  | ActivityStartedEvent
  | ActivityEndedEvent
  | TextWrittenEvent
  | IdleEnteredEvent
  | IdleExitedEvent
  | EntryCreatedEvent
  | EntryUpdatedEvent
  | ProjectCreatedEvent
  | ProjectArchivedEvent

export type TaskState = "idle" | "active" | "paused" | "completed"

export type Priority = "urgent" | "high" | "medium" | "low" | "none"
export type ProjectStatus = "active" | "paused" | "archived"

export interface Project {
  id: string
  name: string
  description?: string
  color: string
  status: ProjectStatus
  createdAt: number
  archivedAt?: number
  deadline?: number
}

export interface Task {
  id: string
  title: string
  state: TaskState
  projectId?: string
  priority: Priority
  deadline?: number
  createdAt: number
  startedAt?: number
  pausedAt?: number
  completedAt?: number
  totalDuration: number
}

export interface Activity {
  id: string
  name: string
  taskId?: string
  startedAt: number
  endedAt?: number
  duration: number
}

export interface DerivedState {
  tasks: Map<string, Task>
  activities: Activity[]
  projects: Map<string, Project>
  currentActivity: Activity | null
  isIdle: boolean
  idleStartedAt: number | null
}

export interface ProjectCreatedEvent extends BaseEvent {
  type: "PROJECT_CREATED"
  projectId: string
  name: string
  color: string
}

export interface ProjectArchivedEvent extends BaseEvent {
  type: "PROJECT_ARCHIVED"
  projectId: string
}
