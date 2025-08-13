import { useState, useEffect } from "react";
import { Header } from "@/components/layout/header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { TaskCard } from "@/components/tasks/task-card";
import { ProgressUpdateModal } from "@/components/tasks/progress-update-modal";
import { ActivityLogSidebar } from "@/components/activity/activity-log-sidebar";
import { LoadingSpinner } from "@/components/ui/loading-spinner";
import { useTasks, useStatuses, useUpdateTask } from "@/hooks/use-tasks";
import { useAuth } from "@/hooks/use-auth";
import { Task, Status } from "@/types";
import {
  Plus,
  Filter,
  Users,
  History,
  List,
  Kanban
} from "lucide-react";
import { cn } from "@/lib/utils";

export default function KanbanPage() {
  const { user } = useAuth();
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);
  const [isProgressModalOpen, setIsProgressModalOpen] = useState(false);
  const [isActivityLogOpen, setIsActivityLogOpen] = useState(false);
  const [draggedTask, setDraggedTask] = useState<Task | null>(null);
  const [dragOverColumn, setDragOverColumn] = useState<string | null>(null);

  const { data: tasksData, isLoading: tasksLoading } = useTasks();
  const { data: statusesData, isLoading: statusesLoading } = useStatuses();
  const updateTask = useUpdateTask();

  const tasks = tasksData?.tasks || [];
  const statuses = statusesData?.statuses || [];

  const handleTaskClick = (task: Task) => {
    // TODO: Navigate to task detail page when implemented
    console.log("Task clicked:", task.id);
  };

  const handleProgressClick = (task: Task) => {
    setSelectedTask(task);
    setIsProgressModalOpen(true);
  };

  const handleDragStart = (e: React.DragEvent, task: Task) => {
    setDraggedTask(task);
    e.dataTransfer.effectAllowed = "move";
  };

  const handleDragEnd = () => {
    setDraggedTask(null);
    setDragOverColumn(null);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = "move";
  };

  const handleDragEnter = (statusId: string) => {
    setDragOverColumn(statusId);
  };

  const handleDragLeave = () => {
    setDragOverColumn(null);
  };

  const handleDrop = async (e: React.DragEvent, targetStatusId: string) => {
    e.preventDefault();
    setDragOverColumn(null);

    if (!draggedTask || draggedTask.statusId === targetStatusId) {
      return;
    }

    try {
      await updateTask.mutateAsync({
        id: draggedTask.id,
        updates: { statusId: targetStatusId },
      });
    } catch (error) {
      console.error("Failed to update task status:", error);
    }
  };

  const getTasksByStatus = (statusId: string) => {
    return tasks.filter(task => task.statusId === statusId);
  };

  const getStatusColor = (statusName: string) => {
    switch (statusName.toLowerCase()) {
      case "backlog":
        return "bg-gray-500";
      case "в работе":
        return "bg-blue-500";
      case "на ревью":
        return "bg-yellow-500";
      case "готово":
        return "bg-green-500";
      default:
        return "bg-gray-500";
    }
  };

  if (tasksLoading || statusesLoading) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
        <Header />
        <div className="flex items-center justify-center h-96">
          <LoadingSpinner size="lg" />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <Header />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header Section */}
        <div className="mb-8">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between space-y-4 md:space-y-0">
            <div>
              <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Доска задач</h1>
              <p className="text-gray-600 dark:text-gray-400 mt-1">
                Управление проектами и задачами команды
              </p>
            </div>
            
            {/* View Controls */}
            <div className="flex items-center space-x-4">
              {/* View Toggle */}
              <div className="flex items-center bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-1">
                <Button
                  variant="ghost"
                  size="sm"
                  className="bg-primary text-white hover:bg-primary/90"
                  data-testid="kanban-view-active"
                >
                  <Kanban className="h-4 w-4 mr-1" />
                  Доска
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  className="text-gray-600 dark:text-gray-300"
                  data-testid="list-view-button"
                >
                  <List className="h-4 w-4 mr-1" />
                  Список
                </Button>
              </div>

              {/* Filter Buttons */}
              <div className="flex items-center space-x-2">
                <Button variant="outline" size="sm" data-testid="filter-button">
                  <Filter className="h-4 w-4 mr-2" />
                  Фильтры
                </Button>
                <Button variant="outline" size="sm" data-testid="assignees-button">
                  <Users className="h-4 w-4 mr-2" />
                  Исполнители
                </Button>
              </div>
            </div>
          </div>
        </div>

        {/* Kanban Board */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 min-h-screen">
          {statuses.map((status) => {
            const statusTasks = getTasksByStatus(status.id);
            const isDragOver = dragOverColumn === status.id;

            return (
              <div
                key={status.id}
                className={cn(
                  "bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-4 transition-all duration-200",
                  {
                    "bg-primary/10 border-primary border-2 border-dashed": isDragOver,
                  }
                )}
                onDragOver={handleDragOver}
                onDragEnter={() => handleDragEnter(status.id)}
                onDragLeave={handleDragLeave}
                onDrop={(e) => handleDrop(e, status.id)}
                data-testid={`kanban-column-${status.name.toLowerCase()}`}
              >
                {/* Column Header */}
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center space-x-2">
                    <div 
                      className={`w-3 h-3 rounded-full ${getStatusColor(status.name)}`}
                      style={{ backgroundColor: status.color }}
                    />
                    <h3 className="font-semibold text-gray-900 dark:text-white">
                      {status.name}
                    </h3>
                    <Badge 
                      variant="secondary" 
                      className="text-xs"
                      style={{
                        backgroundColor: `${status.color}20`,
                        color: status.color,
                      }}
                    >
                      {statusTasks.length}
                    </Badge>
                  </div>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-6 w-6 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
                    data-testid={`add-task-${status.name.toLowerCase()}`}
                  >
                    <Plus className="h-4 w-4" />
                  </Button>
                </div>

                {/* Task Cards */}
                <div className="space-y-3">
                  {statusTasks.map((task) => (
                    <div
                      key={task.id}
                      draggable
                      onDragStart={(e) => handleDragStart(e, task)}
                      onDragEnd={handleDragEnd}
                    >
                      <TaskCard
                        task={task}
                        statuses={statuses}
                        onClick={() => handleTaskClick(task)}
                        onProgressClick={() => handleProgressClick(task)}
                        isDragging={draggedTask?.id === task.id}
                      />
                    </div>
                  ))}
                  
                  {statusTasks.length === 0 && (
                    <div className="text-center text-gray-500 dark:text-gray-400 py-8 text-sm">
                      Перетащите задачи сюда
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Progress Update Modal */}
      <ProgressUpdateModal
        task={selectedTask}
        isOpen={isProgressModalOpen}
        onClose={() => {
          setIsProgressModalOpen(false);
          setSelectedTask(null);
        }}
      />

      {/* Activity Log Sidebar */}
      <ActivityLogSidebar
        isOpen={isActivityLogOpen}
        onClose={() => setIsActivityLogOpen(false)}
      />

      {/* Floating Activity Log Button */}
      <Button
        className="fixed bottom-6 right-6 w-12 h-12 rounded-full shadow-lg hover:scale-110 transition-all duration-200"
        onClick={() => setIsActivityLogOpen(true)}
        data-testid="floating-activity-button"
      >
        <History className="h-5 w-5" />
        <Badge className="absolute -top-1 -right-1 h-5 w-5 rounded-full p-0 flex items-center justify-center bg-red-500 text-white text-xs">
          {tasks.length > 0 ? Math.min(tasks.length, 9) : 0}
        </Badge>
      </Button>
    </div>
  );
}
