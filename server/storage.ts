import {
  users,
  tasks,
  statuses,
  workflows,
  comments,
  activityLog,
  escalations,
  projects,
  attachments,
  type User,
  type InsertUser,
  type Task,
  type InsertTask,
  type Status,
  type InsertStatus,
  type Workflow,
  type InsertWorkflow,
  type Comment,
  type InsertComment,
  type ActivityLogEntry,
  type Escalation,
  type InsertEscalation,
  type Project,
  type InsertProject,
  type Attachment,
} from "@shared/schema";
import { db } from "./db";
import { eq, and, desc, asc, like, inArray, isNull, sql } from "drizzle-orm";

export interface IStorage {
  // User methods
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  updateUser(id: string, updates: Partial<User>): Promise<User | undefined>;
  getSubordinates(managerId: string): Promise<User[]>;

  // Task methods
  getTasks(filters?: {
    assigneeId?: string;
    creatorId?: string;
    statusIds?: string[];
    projectId?: string;
    tags?: string[];
  }): Promise<(Task & {
    creator: User;
    assignee: User | null;
    status: Status;
    project: Project | null;
  })[]>;
  getTask(id: string): Promise<(Task & {
    creator: User;
    assignee: User | null;
    status: Status;
    project: Project | null;
  }) | undefined>;
  createTask(task: InsertTask): Promise<Task>;
  updateTask(id: string, updates: Partial<Task>): Promise<Task | undefined>;
  deleteTask(id: string): Promise<boolean>;

  // Status and Workflow methods
  getWorkflows(): Promise<Workflow[]>;
  getDefaultWorkflow(): Promise<Workflow | undefined>;
  createWorkflow(workflow: InsertWorkflow): Promise<Workflow>;
  getStatuses(workflowId?: string): Promise<Status[]>;
  createStatus(status: InsertStatus): Promise<Status>;
  updateStatus(id: string, updates: Partial<Status>): Promise<Status | undefined>;

  // Comment methods
  getTaskComments(taskId: string): Promise<(Comment & { author: User })[]>;
  createComment(comment: InsertComment): Promise<Comment>;
  updateComment(id: string, updates: Partial<Comment>): Promise<Comment | undefined>;

  // Activity Log methods
  getActivityLog(filters?: {
    entityType?: string;
    entityId?: string;
    actorId?: string;
  }): Promise<(ActivityLogEntry & { actor: User })[]>;
  createActivityLog(entry: {
    entityType: string;
    entityId: string;
    actorId: string;
    action: string;
    payload?: any;
  }): Promise<ActivityLogEntry>;

  // Escalation methods
  getEscalations(filters?: {
    taskId?: string;
    state?: "OPEN" | "RESOLVED";
  }): Promise<(Escalation & { task: Task })[]>;
  createEscalation(escalation: InsertEscalation): Promise<Escalation>;
  updateEscalation(id: string, updates: Partial<Escalation>): Promise<Escalation | undefined>;

  // Project methods
  getProjects(ownerId?: string): Promise<Project[]>;
  createProject(project: InsertProject): Promise<Project>;
}

export class DatabaseStorage implements IStorage {
  // User methods
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user || undefined;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.username, username));
    return user || undefined;
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.email, email));
    return user || undefined;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values({
        ...insertUser,
        updatedAt: new Date(),
      })
      .returning();
    return user;
  }

  async updateUser(id: string, updates: Partial<User>): Promise<User | undefined> {
    const [user] = await db
      .update(users)
      .set({
        ...updates,
        updatedAt: new Date(),
      })
      .where(eq(users.id, id))
      .returning();
    return user || undefined;
  }

  async getSubordinates(managerId: string): Promise<User[]> {
    return await db.select().from(users).where(eq(users.managerId, managerId));
  }

  // Task methods
  async getTasks(filters?: {
    assigneeId?: string;
    creatorId?: string;
    statusIds?: string[];
    projectId?: string;
    tags?: string[];
  }): Promise<(Task & {
    creator: User;
    assignee: User | null;
    status: Status;
    project: Project | null;
  })[]> {
    const conditions = [isNull(tasks.archivedAt)];

    if (filters?.assigneeId) {
      conditions.push(eq(tasks.assigneeId, filters.assigneeId));
    }
    if (filters?.creatorId) {
      conditions.push(eq(tasks.creatorId, filters.creatorId));
    }
    if (filters?.statusIds && filters.statusIds.length > 0) {
      conditions.push(inArray(tasks.statusId, filters.statusIds));
    }
    if (filters?.projectId) {
      conditions.push(eq(tasks.projectId, filters.projectId));
    }

    const result = await db
      .select({
        id: tasks.id,
        title: tasks.title,
        description: tasks.description,
        creatorId: tasks.creatorId,
        assigneeId: tasks.assigneeId,
        statusId: tasks.statusId,
        progress: tasks.progress,
        priority: tasks.priority,
        dueAt: tasks.dueAt,
        projectId: tasks.projectId,
        tags: tasks.tags,
        archivedAt: tasks.archivedAt,
        createdAt: tasks.createdAt,
        updatedAt: tasks.updatedAt,
        creator: users,
        assignee: sql<User | null>`assignee_user.*`.as('assignee'),
        status: statuses,
        project: sql<Project | null>`projects.*`.as('project'),
      })
      .from(tasks)
      .innerJoin(users, eq(tasks.creatorId, users.id))
      .leftJoin(sql`${users} as assignee_user`, eq(tasks.assigneeId, sql`assignee_user.id`))
      .innerJoin(statuses, eq(tasks.statusId, statuses.id))
      .leftJoin(projects, eq(tasks.projectId, projects.id))
      .where(and(...conditions))
      .orderBy(desc(tasks.updatedAt));

    return result as any;
  }

  async getTask(id: string): Promise<(Task & {
    creator: User;
    assignee: User | null;
    status: Status;
    project: Project | null;
  }) | undefined> {
    const result = await db
      .select({
        id: tasks.id,
        title: tasks.title,
        description: tasks.description,
        creatorId: tasks.creatorId,
        assigneeId: tasks.assigneeId,
        statusId: tasks.statusId,
        progress: tasks.progress,
        priority: tasks.priority,
        dueAt: tasks.dueAt,
        projectId: tasks.projectId,
        tags: tasks.tags,
        archivedAt: tasks.archivedAt,
        createdAt: tasks.createdAt,
        updatedAt: tasks.updatedAt,
        creator: users,
        assignee: sql<User | null>`assignee_user.*`.as('assignee'),
        status: statuses,
        project: sql<Project | null>`projects.*`.as('project'),
      })
      .from(tasks)
      .innerJoin(users, eq(tasks.creatorId, users.id))
      .leftJoin(sql`${users} as assignee_user`, eq(tasks.assigneeId, sql`assignee_user.id`))
      .innerJoin(statuses, eq(tasks.statusId, statuses.id))
      .leftJoin(projects, eq(tasks.projectId, projects.id))
      .where(eq(tasks.id, id))
      .limit(1);

    return result[0] || undefined;
  }

  async createTask(insertTask: InsertTask): Promise<Task> {
    const [task] = await db
      .insert(tasks)
      .values({
        ...insertTask,
        updatedAt: new Date(),
      })
      .returning();
    return task;
  }

  async updateTask(id: string, updates: Partial<Task>): Promise<Task | undefined> {
    const [task] = await db
      .update(tasks)
      .set({
        ...updates,
        updatedAt: new Date(),
      })
      .where(eq(tasks.id, id))
      .returning();
    return task || undefined;
  }

  async deleteTask(id: string): Promise<boolean> {
    const result = await db
      .update(tasks)
      .set({
        archivedAt: new Date(),
        updatedAt: new Date(),
      })
      .where(eq(tasks.id, id));
    return (result.rowCount || 0) > 0;
  }

  // Workflow and Status methods
  async getWorkflows(): Promise<Workflow[]> {
    return await db.select().from(workflows).orderBy(asc(workflows.name));
  }

  async getDefaultWorkflow(): Promise<Workflow | undefined> {
    const [workflow] = await db
      .select()
      .from(workflows)
      .where(eq(workflows.isDefault, true))
      .limit(1);
    return workflow || undefined;
  }

  async createWorkflow(insertWorkflow: InsertWorkflow): Promise<Workflow> {
    const [workflow] = await db
      .insert(workflows)
      .values({
        ...insertWorkflow,
        updatedAt: new Date(),
      })
      .returning();
    return workflow;
  }

  async getStatuses(workflowId?: string): Promise<Status[]> {
    if (workflowId) {
      return await db.select().from(statuses)
        .where(eq(statuses.workflowId, workflowId))
        .orderBy(asc(statuses.order));
    }
    
    return await db.select().from(statuses).orderBy(asc(statuses.order));
  }

  async createStatus(insertStatus: InsertStatus): Promise<Status> {
    const [status] = await db
      .insert(statuses)
      .values({
        ...insertStatus,
        updatedAt: new Date(),
      })
      .returning();
    return status;
  }

  async updateStatus(id: string, updates: Partial<Status>): Promise<Status | undefined> {
    const [status] = await db
      .update(statuses)
      .set({
        ...updates,
        updatedAt: new Date(),
      })
      .where(eq(statuses.id, id))
      .returning();
    return status || undefined;
  }

  // Comment methods
  async getTaskComments(taskId: string): Promise<(Comment & { author: User })[]> {
    return await db
      .select({
        id: comments.id,
        taskId: comments.taskId,
        authorId: comments.authorId,
        body: comments.body,
        mentions: comments.mentions,
        isEdited: comments.isEdited,
        createdAt: comments.createdAt,
        updatedAt: comments.updatedAt,
        author: users,
      })
      .from(comments)
      .innerJoin(users, eq(comments.authorId, users.id))
      .where(eq(comments.taskId, taskId))
      .orderBy(asc(comments.createdAt)) as any;
  }

  async createComment(insertComment: InsertComment): Promise<Comment> {
    const [comment] = await db
      .insert(comments)
      .values({
        ...insertComment,
        updatedAt: new Date(),
      })
      .returning();
    return comment;
  }

  async updateComment(id: string, updates: Partial<Comment>): Promise<Comment | undefined> {
    const [comment] = await db
      .update(comments)
      .set({
        ...updates,
        isEdited: true,
        updatedAt: new Date(),
      })
      .where(eq(comments.id, id))
      .returning();
    return comment || undefined;
  }

  // Activity Log methods
  async getActivityLog(filters?: {
    entityType?: string;
    entityId?: string;
    actorId?: string;
  }): Promise<(ActivityLogEntry & { actor: User })[]> {
    const conditions = [];

    if (filters?.entityType) {
      conditions.push(eq(activityLog.entityType, filters.entityType));
    }
    if (filters?.entityId) {
      conditions.push(eq(activityLog.entityId, filters.entityId));
    }
    if (filters?.actorId) {
      conditions.push(eq(activityLog.actorId, filters.actorId));
    }

    const result = await db
      .select({
        id: activityLog.id,
        entityType: activityLog.entityType,
        entityId: activityLog.entityId,
        actorId: activityLog.actorId,
        action: activityLog.action,
        payload: activityLog.payload,
        createdAt: activityLog.createdAt,
        actor: users,
      })
      .from(activityLog)
      .innerJoin(users, eq(activityLog.actorId, users.id))
      .where(conditions.length > 0 ? and(...conditions) : undefined)
      .orderBy(desc(activityLog.createdAt));

    return result as any;
  }

  async createActivityLog(entry: {
    entityType: string;
    entityId: string;
    actorId: string;
    action: string;
    payload?: any;
  }): Promise<ActivityLogEntry> {
    const [log] = await db
      .insert(activityLog)
      .values(entry)
      .returning();
    return log;
  }

  // Escalation methods
  async getEscalations(filters?: {
    taskId?: string;
    state?: "OPEN" | "RESOLVED";
  }): Promise<(Escalation & { task: Task })[]> {
    const conditions = [];

    if (filters?.taskId) {
      conditions.push(eq(escalations.taskId, filters.taskId));
    }
    if (filters?.state) {
      conditions.push(eq(escalations.state, filters.state));
    }

    const result = await db
      .select({
        id: escalations.id,
        taskId: escalations.taskId,
        type: escalations.type,
        ruleCode: escalations.ruleCode,
        ownerId: escalations.ownerId,
        state: escalations.state,
        resolutionText: escalations.resolutionText,
        createdAt: escalations.createdAt,
        resolvedAt: escalations.resolvedAt,
        task: tasks,
      })
      .from(escalations)
      .innerJoin(tasks, eq(escalations.taskId, tasks.id))
      .where(conditions.length > 0 ? and(...conditions) : undefined)
      .orderBy(desc(escalations.createdAt));

    return result as any;
  }

  async createEscalation(insertEscalation: InsertEscalation): Promise<Escalation> {
    const [escalation] = await db
      .insert(escalations)
      .values(insertEscalation)
      .returning();
    return escalation;
  }

  async updateEscalation(id: string, updates: Partial<Escalation>): Promise<Escalation | undefined> {
    const [escalation] = await db
      .update(escalations)
      .set({
        ...updates,
        ...(updates.state === "RESOLVED" ? { resolvedAt: new Date() } : {}),
      })
      .where(eq(escalations.id, id))
      .returning();
    return escalation || undefined;
  }

  // Project methods
  async getProjects(ownerId?: string): Promise<Project[]> {
    if (ownerId) {
      return await db.select().from(projects)
        .where(eq(projects.ownerId, ownerId))
        .orderBy(asc(projects.name));
    }
    
    return await db.select().from(projects).orderBy(asc(projects.name));
  }

  async createProject(insertProject: InsertProject): Promise<Project> {
    const [project] = await db
      .insert(projects)
      .values({
        ...insertProject,
        updatedAt: new Date(),
      })
      .returning();
    return project;
  }
}

export const storage = new DatabaseStorage();
