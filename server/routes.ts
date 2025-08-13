import type { Express } from "express";
import { createServer, type Server } from "http";
import bcrypt from "bcryptjs";
import { storage } from "./storage";
import { authenticateToken, generateToken, AuthRequest } from "./middleware/auth";
import { requireRole, canAccessTask } from "./middleware/rbac";
import { sendTaskAssignmentNotification, sendEscalationNotification } from "./services/email";
import {
  insertUserSchema,
  insertTaskSchema,
  insertCommentSchema,
  insertWorkflowSchema,
  insertStatusSchema,
  insertEscalationSchema,
  insertProjectSchema,
} from "@shared/schema";
import { z } from "zod";

const loginSchema = z.object({
  username: z.string().min(1),
  password: z.string().min(1),
});

const updateTaskProgressSchema = z.object({
  progress: z.number().min(0).max(100).optional(),
  delta: z.number().optional(),
  note: z.string().optional(),
});

const updateTaskSchema = insertTaskSchema.partial();
const updateCommentSchema = insertCommentSchema.partial();

export async function registerRoutes(app: Express): Promise<Server> {
  // Initialize default data
  await initializeDefaultData();

  // Authentication routes
  app.post("/api/auth/register", async (req, res) => {
    try {
      const userData = insertUserSchema.parse(req.body);
      
      // Check if user already exists
      const existingUser = await storage.getUserByUsername(userData.username);
      if (existingUser) {
        return res.status(409).json({ message: "User already exists" });
      }

      const existingEmail = await storage.getUserByEmail(userData.email);
      if (existingEmail) {
        return res.status(409).json({ message: "Email already exists" });
      }

      // Hash password
      const hashedPassword = await bcrypt.hash(userData.password, 10);
      
      const user = await storage.createUser({
        ...userData,
        password: hashedPassword,
      });

      // Log activity
      await storage.createActivityLog({
        entityType: "user",
        entityId: user.id,
        actorId: user.id,
        action: "user_registered",
        payload: { username: user.username, role: user.role },
      });

      const token = generateToken(user.id);
      
      res.status(201).json({
        user: {
          id: user.id,
          username: user.username,
          email: user.email,
          name: user.name,
          role: user.role,
        },
        token,
      });
    } catch (error) {
      console.error("Registration error:", error);
      res.status(400).json({ message: "Invalid registration data" });
    }
  });

  app.post("/api/auth/login", async (req, res) => {
    try {
      const { username, password } = loginSchema.parse(req.body);
      
      const user = await storage.getUserByUsername(username);
      if (!user || !user.isActive) {
        return res.status(401).json({ message: "Invalid credentials" });
      }

      const isPasswordValid = await bcrypt.compare(password, user.password);
      if (!isPasswordValid) {
        return res.status(401).json({ message: "Invalid credentials" });
      }

      // Log activity
      await storage.createActivityLog({
        entityType: "user",
        entityId: user.id,
        actorId: user.id,
        action: "user_login",
        payload: { username: user.username },
      });

      const token = generateToken(user.id);
      
      res.json({
        user: {
          id: user.id,
          username: user.username,
          email: user.email,
          name: user.name,
          role: user.role,
        },
        token,
      });
    } catch (error) {
      console.error("Login error:", error);
      res.status(400).json({ message: "Invalid login data" });
    }
  });

  app.get("/api/auth/me", authenticateToken, async (req: AuthRequest, res) => {
    res.json({ user: req.user });
  });

  // Task routes
  app.get("/api/tasks", authenticateToken, async (req: AuthRequest, res) => {
    try {
      const { assigneeId, creatorId, statusIds, projectId } = req.query;
      
      const filters: any = {};
      
      if (assigneeId) filters.assigneeId = assigneeId as string;
      if (creatorId) filters.creatorId = creatorId as string;
      if (statusIds) {
        filters.statusIds = (statusIds as string).split(",");
      }
      if (projectId) filters.projectId = projectId as string;

      // Apply role-based filtering
      if (req.user!.role === "EXECUTOR") {
        // Executors can only see their own tasks
        filters.assigneeId = req.user!.id;
      } else if (req.user!.role === "MANAGER" && !filters.assigneeId && !filters.creatorId) {
        // Managers see their created tasks by default
        filters.creatorId = req.user!.id;
      }

      const tasks = await storage.getTasks(filters);
      res.json({ tasks });
    } catch (error) {
      console.error("Get tasks error:", error);
      res.status(500).json({ message: "Failed to fetch tasks" });
    }
  });

  app.get("/api/tasks/:id", authenticateToken, async (req: AuthRequest, res) => {
    try {
      const taskId = req.params.id;
      const task = await storage.getTask(taskId);
      
      if (!task) {
        return res.status(404).json({ message: "Task not found" });
      }

      // Check access permissions
      const canAccess = await canAccessTask(
        req.user!.id,
        req.user!.role as any,
        task.creatorId,
        task.assigneeId
      );

      if (!canAccess) {
        return res.status(403).json({ message: "Access denied" });
      }

      res.json({ task });
    } catch (error) {
      console.error("Get task error:", error);
      res.status(500).json({ message: "Failed to fetch task" });
    }
  });

  app.post("/api/tasks", authenticateToken, requireRole(["CTO", "MANAGER"]), async (req: AuthRequest, res) => {
    try {
      const taskData = insertTaskSchema.parse({
        ...req.body,
        creatorId: req.user!.id,
      });

      // Get default status if not provided
      if (!taskData.statusId) {
        const workflow = await storage.getDefaultWorkflow();
        if (workflow) {
          const statuses = await storage.getStatuses(workflow.id);
          taskData.statusId = statuses[0]?.id;
        }
      }

      const task = await storage.createTask(taskData);
      
      // Log activity
      await storage.createActivityLog({
        entityType: "task",
        entityId: task.id,
        actorId: req.user!.id,
        action: "task_created",
        payload: { 
          title: task.title, 
          assigneeId: task.assigneeId,
          priority: task.priority 
        },
      });

      // Send notification if task is assigned
      if (task.assigneeId) {
        const assignee = await storage.getUser(task.assigneeId);
        if (assignee) {
          await sendTaskAssignmentNotification(
            assignee.email,
            assignee.name,
            task.title,
            req.user!.name
          );
        }
      }

      const fullTask = await storage.getTask(task.id);
      res.status(201).json({ task: fullTask });
    } catch (error) {
      console.error("Create task error:", error);
      res.status(400).json({ message: "Invalid task data" });
    }
  });

  app.patch("/api/tasks/:id", authenticateToken, async (req: AuthRequest, res) => {
    try {
      const taskId = req.params.id;
      const updates = updateTaskSchema.parse(req.body);
      
      const existingTask = await storage.getTask(taskId);
      if (!existingTask) {
        return res.status(404).json({ message: "Task not found" });
      }

      // Check permissions
      const canAccess = await canAccessTask(
        req.user!.id,
        req.user!.role as any,
        existingTask.creatorId,
        existingTask.assigneeId
      );

      if (!canAccess) {
        return res.status(403).json({ message: "Access denied" });
      }

      const updatedTask = await storage.updateTask(taskId, updates);
      
      // Log activity for specific changes
      const changes: string[] = [];
      if (updates.statusId && updates.statusId !== existingTask.statusId) {
        changes.push("status_changed");
      }
      if (updates.assigneeId && updates.assigneeId !== existingTask.assigneeId) {
        changes.push("assignee_changed");
      }
      if (updates.priority && updates.priority !== existingTask.priority) {
        changes.push("priority_changed");
      }
      if (updates.progress !== undefined && updates.progress !== existingTask.progress) {
        changes.push("progress_updated");
      }

      for (const change of changes) {
        await storage.createActivityLog({
          entityType: "task",
          entityId: taskId,
          actorId: req.user!.id,
          action: change,
          payload: {
            from: change === "status_changed" ? existingTask.statusId : 
                  change === "assignee_changed" ? existingTask.assigneeId :
                  change === "priority_changed" ? existingTask.priority :
                  existingTask.progress,
            to: change === "status_changed" ? updates.statusId : 
                change === "assignee_changed" ? updates.assigneeId :
                change === "priority_changed" ? updates.priority :
                updates.progress,
          },
        });
      }

      const fullTask = await storage.getTask(taskId);
      res.json({ task: fullTask });
    } catch (error) {
      console.error("Update task error:", error);
      res.status(400).json({ message: "Invalid update data" });
    }
  });

  app.post("/api/tasks/:id/progress", authenticateToken, async (req: AuthRequest, res) => {
    try {
      const taskId = req.params.id;
      const { progress, delta, note } = updateTaskProgressSchema.parse(req.body);
      
      const existingTask = await storage.getTask(taskId);
      if (!existingTask) {
        return res.status(404).json({ message: "Task not found" });
      }

      // Check permissions
      const canAccess = await canAccessTask(
        req.user!.id,
        req.user!.role as any,
        existingTask.creatorId,
        existingTask.assigneeId
      );

      if (!canAccess) {
        return res.status(403).json({ message: "Access denied" });
      }

      let newProgress = progress;
      if (delta !== undefined) {
        const currentProgress = existingTask.progress || 0;
        newProgress = Math.max(0, Math.min(100, currentProgress + delta));
      }

      const updatedTask = await storage.updateTask(taskId, { progress: newProgress });
      
      // Log activity
      await storage.createActivityLog({
        entityType: "task",
        entityId: taskId,
        actorId: req.user!.id,
        action: "progress_updated",
        payload: {
          from: existingTask.progress || 0,
          to: newProgress,
          delta: newProgress - (existingTask.progress || 0),
          note,
        },
      });

      const fullTask = await storage.getTask(taskId);
      res.json({ task: fullTask });
    } catch (error) {
      console.error("Update progress error:", error);
      res.status(400).json({ message: "Invalid progress data" });
    }
  });

  // Comment routes
  app.get("/api/tasks/:id/comments", authenticateToken, async (req: AuthRequest, res) => {
    try {
      const taskId = req.params.id;
      
      // Verify task access
      const task = await storage.getTask(taskId);
      if (!task) {
        return res.status(404).json({ message: "Task not found" });
      }

      const canAccess = await canAccessTask(
        req.user!.id,
        req.user!.role as any,
        task.creatorId,
        task.assigneeId
      );

      if (!canAccess) {
        return res.status(403).json({ message: "Access denied" });
      }

      const comments = await storage.getTaskComments(taskId);
      res.json({ comments });
    } catch (error) {
      console.error("Get comments error:", error);
      res.status(500).json({ message: "Failed to fetch comments" });
    }
  });

  app.post("/api/tasks/:id/comments", authenticateToken, async (req: AuthRequest, res) => {
    try {
      const taskId = req.params.id;
      const commentData = insertCommentSchema.parse({
        ...req.body,
        taskId,
        authorId: req.user!.id,
      });

      // Verify task access
      const task = await storage.getTask(taskId);
      if (!task) {
        return res.status(404).json({ message: "Task not found" });
      }

      const canAccess = await canAccessTask(
        req.user!.id,
        req.user!.role as any,
        task.creatorId,
        task.assigneeId
      );

      if (!canAccess) {
        return res.status(403).json({ message: "Access denied" });
      }

      const comment = await storage.createComment(commentData);
      
      // Log activity
      await storage.createActivityLog({
        entityType: "task",
        entityId: taskId,
        actorId: req.user!.id,
        action: "comment_added",
        payload: { commentId: comment.id },
      });

      const commentWithAuthor = await storage.getTaskComments(taskId);
      const newComment = commentWithAuthor.find(c => c.id === comment.id);
      
      res.status(201).json({ comment: newComment });
    } catch (error) {
      console.error("Create comment error:", error);
      res.status(400).json({ message: "Invalid comment data" });
    }
  });

  // Escalation routes
  app.get("/api/escalations", authenticateToken, requireRole(["CTO", "MANAGER"]), async (req: AuthRequest, res) => {
    try {
      const { taskId, state } = req.query;
      const filters: any = {};
      
      if (taskId) filters.taskId = taskId as string;
      if (state) filters.state = state as "OPEN" | "RESOLVED";

      const escalations = await storage.getEscalations(filters);
      res.json({ escalations });
    } catch (error) {
      console.error("Get escalations error:", error);
      res.status(500).json({ message: "Failed to fetch escalations" });
    }
  });

  app.post("/api/tasks/:id/escalations", authenticateToken, async (req: AuthRequest, res) => {
    try {
      const taskId = req.params.id;
      const escalationData = insertEscalationSchema.parse({
        ...req.body,
        taskId,
      });

      const task = await storage.getTask(taskId);
      if (!task) {
        return res.status(404).json({ message: "Task not found" });
      }

      const escalation = await storage.createEscalation(escalationData);
      
      // Log activity
      await storage.createActivityLog({
        entityType: "task",
        entityId: taskId,
        actorId: req.user!.id,
        action: "escalation_raised",
        payload: { 
          escalationId: escalation.id,
          type: escalation.type,
        },
      });

      // Send notification to task creator (manager)
      const creator = await storage.getUser(task.creatorId);
      const assignee = task.assigneeId ? await storage.getUser(task.assigneeId) : null;
      
      if (creator) {
        await sendEscalationNotification(
          creator.email,
          creator.name,
          task.title,
          assignee?.name || "Не назначен",
          escalation.type
        );
      }

      res.status(201).json({ escalation });
    } catch (error) {
      console.error("Create escalation error:", error);
      res.status(400).json({ message: "Invalid escalation data" });
    }
  });

  // Activity log routes
  app.get("/api/activity", authenticateToken, async (req: AuthRequest, res) => {
    try {
      const { entityType, entityId, actorId } = req.query;
      const filters: any = {};
      
      if (entityType) filters.entityType = entityType as string;
      if (entityId) filters.entityId = entityId as string;
      if (actorId) filters.actorId = actorId as string;

      const activities = await storage.getActivityLog(filters);
      res.json({ activities });
    } catch (error) {
      console.error("Get activity log error:", error);
      res.status(500).json({ message: "Failed to fetch activity log" });
    }
  });

  // Workflow and Status routes
  app.get("/api/workflows", authenticateToken, async (req: AuthRequest, res) => {
    try {
      const workflows = await storage.getWorkflows();
      res.json({ workflows });
    } catch (error) {
      console.error("Get workflows error:", error);
      res.status(500).json({ message: "Failed to fetch workflows" });
    }
  });

  app.get("/api/statuses", authenticateToken, async (req: AuthRequest, res) => {
    try {
      const { workflowId } = req.query;
      const statuses = await storage.getStatuses(workflowId as string);
      res.json({ statuses });
    } catch (error) {
      console.error("Get statuses error:", error);
      res.status(500).json({ message: "Failed to fetch statuses" });
    }
  });

  // User routes
  app.get("/api/users", authenticateToken, requireRole(["CTO", "MANAGER"]), async (req: AuthRequest, res) => {
    try {
      // For now, return all users. In production, implement proper filtering
      const users = await storage.getSubordinates(req.user!.id);
      res.json({ users });
    } catch (error) {
      console.error("Get users error:", error);
      res.status(500).json({ message: "Failed to fetch users" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}

async function initializeDefaultData() {
  try {
    // Create default workflow if none exists
    const workflows = await storage.getWorkflows();
    if (workflows.length === 0) {
      const workflow = await storage.createWorkflow({
        name: "Default Workflow",
        isDefault: true,
      });

      // Create default statuses
      const defaultStatuses = [
        { name: "Backlog", order: 1, color: "#9E9E9E" },
        { name: "В работе", order: 2, color: "#2196F3" },
        { name: "На ревью", order: 3, color: "#FF9800" },
        { name: "Готово", order: 4, color: "#4CAF50", isTerminal: true },
      ];

      for (const statusData of defaultStatuses) {
        await storage.createStatus({
          ...statusData,
          workflowId: workflow.id,
        });
      }
    }

    console.log("Default data initialized successfully");
  } catch (error) {
    console.error("Failed to initialize default data:", error);
  }
}
