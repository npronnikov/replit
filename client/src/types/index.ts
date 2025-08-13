export interface User {
  id: string;
  username: string;
  email: string;
  name: string;
  role: "CTO" | "MANAGER" | "EXECUTOR" | "AUDITOR";
  managerId?: string;
  locale?: string;
  timezone?: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Task {
  id: string;
  title: string;
  description?: string;
  creatorId: string;
  assigneeId?: string;
  statusId: string;
  progress: number;
  priority: "P0" | "P1" | "P2" | "P3";
  dueAt?: string;
  projectId?: string;
  tags: string[];
  archivedAt?: string;
  createdAt: string;
  updatedAt: string;
  creator: User;
  assignee?: User;
  status: Status;
  project?: Project;
}

export interface Status {
  id: string;
  name: string;
  workflowId: string;
  order: number;
  isTerminal: boolean;
  color: string;
  slaHours?: number;
  createdAt: string;
  updatedAt: string;
}

export interface Workflow {
  id: string;
  name: string;
  isDefault: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Comment {
  id: string;
  taskId: string;
  authorId: string;
  body: string;
  mentions: string[];
  isEdited: boolean;
  createdAt: string;
  updatedAt: string;
  author: User;
}

export interface ActivityLogEntry {
  id: string;
  entityType: string;
  entityId: string;
  actorId: string;
  action: string;
  payload?: any;
  createdAt: string;
  actor: User;
}

export interface Escalation {
  id: string;
  taskId: string;
  type: "MANUAL" | "SLA_OVERDUE" | "BLOCKED";
  ruleCode?: string;
  ownerId?: string;
  state: "OPEN" | "RESOLVED";
  resolutionText?: string;
  createdAt: string;
  resolvedAt?: string;
  task: Task;
}

export interface Project {
  id: string;
  name: string;
  description?: string;
  ownerId: string;
  createdAt: string;
  updatedAt: string;
}

export interface AuthResponse {
  user: User;
  token: string;
}

export interface ApiResponse<T> {
  data?: T;
  error?: string;
  message?: string;
}
