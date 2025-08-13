import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { authenticatedApiRequest } from "../lib/auth";
import { Task, Status, Comment, ActivityLogEntry, Escalation } from "../types";
import { useToast } from "./use-toast";

export function useTasks(filters?: {
  assigneeId?: string;
  creatorId?: string;
  statusIds?: string[];
  projectId?: string;
}) {
  const queryParams = new URLSearchParams();
  if (filters?.assigneeId) queryParams.set("assigneeId", filters.assigneeId);
  if (filters?.creatorId) queryParams.set("creatorId", filters.creatorId);
  if (filters?.statusIds) queryParams.set("statusIds", filters.statusIds.join(","));
  if (filters?.projectId) queryParams.set("projectId", filters.projectId);

  const queryString = queryParams.toString();
  const url = `/api/tasks${queryString ? `?${queryString}` : ""}`;

  return useQuery<{ tasks: Task[] }>({
    queryKey: ["/api/tasks", filters],
    queryFn: async () => {
      const response = await authenticatedApiRequest("GET", url);
      return await response.json();
    },
  });
}

export function useTask(id: string) {
  return useQuery<{ task: Task }>({
    queryKey: ["/api/tasks", id],
    queryFn: async () => {
      const response = await authenticatedApiRequest("GET", `/api/tasks/${id}`);
      return await response.json();
    },
    enabled: !!id,
  });
}

export function useCreateTask() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async (taskData: {
      title: string;
      description?: string;
      assigneeId?: string;
      statusId?: string;
      priority?: "P0" | "P1" | "P2" | "P3";
      dueAt?: string;
      projectId?: string;
      tags?: string[];
    }) => {
      const response = await authenticatedApiRequest("POST", "/api/tasks", taskData);
      return await response.json();
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["/api/tasks"] });
      toast({
        title: "Задача создана",
        description: `Задача "${data.task.title}" успешно создана`,
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Ошибка",
        description: error.message,
        variant: "destructive",
      });
    },
  });
}

export function useUpdateTask() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async ({ id, updates }: { id: string; updates: Partial<Task> }) => {
      const response = await authenticatedApiRequest("PATCH", `/api/tasks/${id}`, updates);
      return await response.json();
    },
    onSuccess: (data, variables) => {
      queryClient.invalidateQueries({ queryKey: ["/api/tasks"] });
      queryClient.invalidateQueries({ queryKey: ["/api/tasks", variables.id] });
      toast({
        title: "Задача обновлена",
        description: `Задача "${data.task.title}" успешно обновлена`,
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Ошибка",
        description: error.message,
        variant: "destructive",
      });
    },
  });
}

export function useUpdateTaskProgress() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async ({ 
      id, 
      progress, 
      delta, 
      note 
    }: { 
      id: string; 
      progress?: number; 
      delta?: number; 
      note?: string; 
    }) => {
      const response = await authenticatedApiRequest("POST", `/api/tasks/${id}/progress`, {
        progress,
        delta,
        note,
      });
      return await response.json();
    },
    onSuccess: (data, variables) => {
      queryClient.invalidateQueries({ queryKey: ["/api/tasks"] });
      queryClient.invalidateQueries({ queryKey: ["/api/tasks", variables.id] });
      queryClient.invalidateQueries({ queryKey: ["/api/activity"] });
    },
    onError: (error: Error) => {
      toast({
        title: "Ошибка",
        description: error.message,
        variant: "destructive",
      });
    },
  });
}

export function useTaskComments(taskId: string) {
  return useQuery<{ comments: Comment[] }>({
    queryKey: ["/api/tasks", taskId, "comments"],
    queryFn: async () => {
      const response = await authenticatedApiRequest("GET", `/api/tasks/${taskId}/comments`);
      return await response.json();
    },
    enabled: !!taskId,
  });
}

export function useCreateComment() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async ({ 
      taskId, 
      body, 
      mentions 
    }: { 
      taskId: string; 
      body: string; 
      mentions?: string[]; 
    }) => {
      const response = await authenticatedApiRequest("POST", `/api/tasks/${taskId}/comments`, {
        body,
        mentions: mentions || [],
      });
      return await response.json();
    },
    onSuccess: (data, variables) => {
      queryClient.invalidateQueries({ queryKey: ["/api/tasks", variables.taskId, "comments"] });
      queryClient.invalidateQueries({ queryKey: ["/api/activity"] });
      toast({
        title: "Комментарий добавлен",
        description: "Комментарий успешно добавлен к задаче",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Ошибка",
        description: error.message,
        variant: "destructive",
      });
    },
  });
}

export function useStatuses() {
  return useQuery<{ statuses: Status[] }>({
    queryKey: ["/api/statuses"],
    queryFn: async () => {
      const response = await authenticatedApiRequest("GET", "/api/statuses");
      return await response.json();
    },
  });
}

export function useActivityLog(filters?: {
  entityType?: string;
  entityId?: string;
  actorId?: string;
}) {
  const queryParams = new URLSearchParams();
  if (filters?.entityType) queryParams.set("entityType", filters.entityType);
  if (filters?.entityId) queryParams.set("entityId", filters.entityId);
  if (filters?.actorId) queryParams.set("actorId", filters.actorId);

  const queryString = queryParams.toString();
  const url = `/api/activity${queryString ? `?${queryString}` : ""}`;

  return useQuery<{ activities: ActivityLogEntry[] }>({
    queryKey: ["/api/activity", filters],
    queryFn: async () => {
      const response = await authenticatedApiRequest("GET", url);
      return await response.json();
    },
  });
}

export function useEscalations(filters?: {
  taskId?: string;
  state?: "OPEN" | "RESOLVED";
}) {
  const queryParams = new URLSearchParams();
  if (filters?.taskId) queryParams.set("taskId", filters.taskId);
  if (filters?.state) queryParams.set("state", filters.state);

  const queryString = queryParams.toString();
  const url = `/api/escalations${queryString ? `?${queryString}` : ""}`;

  return useQuery<{ escalations: Escalation[] }>({
    queryKey: ["/api/escalations", filters],
    queryFn: async () => {
      const response = await authenticatedApiRequest("GET", url);
      return await response.json();
    },
  });
}

export function useCreateEscalation() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async ({ 
      taskId, 
      type,
      ruleCode 
    }: { 
      taskId: string; 
      type: "MANUAL" | "SLA_OVERDUE" | "BLOCKED";
      ruleCode?: string;
    }) => {
      const response = await authenticatedApiRequest("POST", `/api/tasks/${taskId}/escalations`, {
        type,
        ruleCode,
      });
      return await response.json();
    },
    onSuccess: (data, variables) => {
      queryClient.invalidateQueries({ queryKey: ["/api/escalations"] });
      queryClient.invalidateQueries({ queryKey: ["/api/tasks", variables.taskId] });
      queryClient.invalidateQueries({ queryKey: ["/api/activity"] });
      toast({
        title: "Эскалация создана",
        description: "Эскалация успешно создана и отправлена руководителю",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Ошибка",
        description: error.message,
        variant: "destructive",
      });
    },
  });
}
