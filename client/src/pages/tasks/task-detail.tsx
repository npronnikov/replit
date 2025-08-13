import { useState } from "react";
import { useRoute, Link } from "wouter";
import { Header } from "@/components/layout/header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Separator } from "@/components/ui/separator";
import { Progress } from "@/components/ui/progress";
import { StatusChain } from "@/components/tasks/status-chain";
import { ProgressUpdateModal } from "@/components/tasks/progress-update-modal";
import { PriorityBadge } from "@/components/ui/priority-badge";
import { LoadingSpinner } from "@/components/ui/loading-spinner";
import { 
  useTask, 
  useTaskComments, 
  useCreateComment, 
  useStatuses,
  useCreateEscalation,
  useUpdateTaskProgress 
} from "@/hooks/use-tasks";
import { useAuth } from "@/hooks/use-auth";
import {
  ArrowLeft,
  Calendar,
  User,
  Flag,
  Paperclip,
  MessageCircle,
  Play,
  UserPlus,
  Archive,
  Edit
} from "lucide-react";
import { format } from "date-fns";
import { ru } from "date-fns/locale";

export default function TaskDetailPage() {
  const [, params] = useRoute("/tasks/:id");
  const taskId = params?.id;
  const { user } = useAuth();
  
  const [commentBody, setCommentBody] = useState("");
  const [isProgressModalOpen, setIsProgressModalOpen] = useState(false);

  const { data: taskData, isLoading: taskLoading } = useTask(taskId!);
  const { data: commentsData, isLoading: commentsLoading } = useTaskComments(taskId!);
  const { data: statusesData } = useStatuses();
  
  const createComment = useCreateComment();
  const createEscalation = useCreateEscalation();
  const updateProgress = useUpdateTaskProgress();

  const task = taskData?.task;
  const comments = commentsData?.comments || [];
  const statuses = statusesData?.statuses || [];

  const getInitials = (name: string) => {
    return name
      .split(" ")
      .map(word => word.charAt(0))
      .join("")
      .toUpperCase()
      .slice(0, 2);
  };

  const handleSubmitComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!commentBody.trim() || !taskId) return;

    try {
      await createComment.mutateAsync({
        taskId,
        body: commentBody.trim(),
        mentions: [], // TODO: Parse @mentions from comment body
      });
      setCommentBody("");
    } catch (error) {
      console.error("Failed to create comment:", error);
    }
  };

  const handleEscalation = async () => {
    if (!taskId) return;

    try {
      await createEscalation.mutateAsync({
        taskId,
        type: "MANUAL",
      });
    } catch (error) {
      console.error("Failed to create escalation:", error);
    }
  };

  const handleStartWork = async () => {
    if (!task) return;

    // Find "В работе" status
    const inProgressStatus = statuses.find(s => s.name.toLowerCase() === "в работе");
    if (!inProgressStatus) return;

    try {
      await updateProgress.mutateAsync({
        id: task.id,
        progress: Math.max(task.progress, 1), // Set to at least 1% if starting
      });
    } catch (error) {
      console.error("Failed to start work:", error);
    }
  };

  if (taskLoading || !task) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
        <Header />
        <div className="flex items-center justify-center h-96">
          <LoadingSpinner size="lg" />
        </div>
      </div>
    );
  }

  const isOverdue = task.dueAt && new Date(task.dueAt) < new Date() && !task.status.isTerminal;

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <Header />
      
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Breadcrumb */}
        <div className="mb-6">
          <Link href="/kanban">
            <Button variant="ghost" size="sm" className="mb-4" data-testid="back-to-kanban">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Назад к доске
            </Button>
          </Link>
        </div>

        {/* Task Header */}
        <Card className="mb-6">
          <CardHeader>
            <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between space-y-4 lg:space-y-0">
              <div className="flex-1">
                <div className="flex items-center space-x-3 mb-2">
                  <h1 className="text-2xl font-bold text-gray-900 dark:text-white" data-testid="task-title">
                    {task.title}
                  </h1>
                  <PriorityBadge priority={task.priority} />
                </div>
                
                {/* Status Chain */}
                <div className="mb-4">
                  <h3 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Этапы выполнения
                  </h3>
                  <StatusChain statuses={statuses} currentStatusId={task.statusId} />
                </div>
              </div>

              <div className="flex flex-col space-y-3 lg:w-80">
                {/* Progress */}
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                      Прогресс
                    </span>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-auto p-0 font-medium text-primary hover:text-primary/80"
                      onClick={() => setIsProgressModalOpen(true)}
                      data-testid="update-progress-button"
                    >
                      {task.progress}%
                    </Button>
                  </div>
                  <Progress value={task.progress} className="h-3" />
                </div>

                {/* Quick Actions */}
                <div className="flex flex-wrap gap-2">
                  {!task.status.isTerminal && task.progress === 0 && (
                    <Button
                      size="sm"
                      onClick={handleStartWork}
                      disabled={updateProgress.isPending}
                      data-testid="start-work-button"
                    >
                      <Play className="h-4 w-4 mr-1" />
                      Начать работу
                    </Button>
                  )}
                  
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={handleEscalation}
                    disabled={createEscalation.isPending}
                    data-testid="escalate-button"
                  >
                    <Flag className="h-4 w-4 mr-1" />
                    Эскалация
                  </Button>
                </div>
              </div>
            </div>
          </CardHeader>
        </Card>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Content */}
          <div className="lg:col-span-2">
            <Tabs defaultValue="activity" className="space-y-6">
              <TabsList>
                <TabsTrigger value="activity" data-testid="activity-tab">
                  Активность
                </TabsTrigger>
                <TabsTrigger value="comments" data-testid="comments-tab">
                  Комментарии ({comments.length})
                </TabsTrigger>
                <TabsTrigger value="files" data-testid="files-tab">
                  Файлы
                </TabsTrigger>
              </TabsList>

              <TabsContent value="activity">
                <Card>
                  <CardHeader>
                    <CardTitle>История изменений</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-center text-gray-500 dark:text-gray-400 py-8">
                      История изменений будет отображаться здесь
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="comments">
                <Card>
                  <CardHeader>
                    <CardTitle>Комментарии</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    {commentsLoading ? (
                      <div className="flex justify-center py-4">
                        <LoadingSpinner />
                      </div>
                    ) : comments.length === 0 ? (
                      <div className="text-center text-gray-500 dark:text-gray-400 py-8">
                        Комментариев пока нет
                      </div>
                    ) : (
                      <div className="space-y-4">
                        {comments.map((comment) => (
                          <div key={comment.id} className="flex space-x-3" data-testid={`comment-${comment.id}`}>
                            <Avatar className="h-8 w-8">
                              <AvatarFallback 
                                className="text-white text-xs font-medium"
                                style={{ backgroundColor: `hsl(${comment.author.id.charCodeAt(0) * 137.508}deg, 70%, 50%)` }}
                              >
                                {getInitials(comment.author.name)}
                              </AvatarFallback>
                            </Avatar>
                            <div className="flex-1">
                              <div className="flex items-center space-x-2 mb-1">
                                <span className="font-medium text-sm text-gray-900 dark:text-white">
                                  {comment.author.name}
                                </span>
                                <span className="text-xs text-gray-500 dark:text-gray-400">
                                  {format(new Date(comment.createdAt), "HH:mm, d MMMM", { locale: ru })}
                                </span>
                                {comment.isEdited && (
                                  <span className="text-xs text-gray-400">(изменено)</span>
                                )}
                              </div>
                              <p className="text-sm text-gray-700 dark:text-gray-300">
                                {comment.body}
                              </p>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}

                    <Separator />

                    {/* Add Comment Form */}
                    <form onSubmit={handleSubmitComment} className="space-y-3">
                      <div className="flex space-x-3">
                        <Avatar className="h-8 w-8">
                          <AvatarFallback className="bg-primary text-white text-xs font-medium">
                            {user ? getInitials(user.name) : "У"}
                          </AvatarFallback>
                        </Avatar>
                        <div className="flex-1">
                          <Textarea
                            placeholder="Добавить комментарий..."
                            value={commentBody}
                            onChange={(e) => setCommentBody(e.target.value)}
                            rows={3}
                            data-testid="comment-input"
                          />
                          <div className="flex items-center justify-between mt-2">
                            <div className="flex items-center space-x-2">
                              <Button
                                type="button"
                                variant="ghost"
                                size="sm"
                                className="h-auto p-1 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
                                data-testid="attach-file-button"
                              >
                                <Paperclip className="h-4 w-4" />
                              </Button>
                              <Button
                                type="button"
                                variant="ghost"
                                size="sm"
                                className="h-auto p-1 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
                                data-testid="mention-user-button"
                              >
                                @
                              </Button>
                            </div>
                            <Button
                              type="submit"
                              disabled={!commentBody.trim() || createComment.isPending}
                              data-testid="submit-comment-button"
                            >
                              {createComment.isPending ? "Отправка..." : "Отправить"}
                            </Button>
                          </div>
                        </div>
                      </div>
                    </form>
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="files">
                <Card>
                  <CardHeader>
                    <CardTitle>Прикрепленные файлы</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-center text-gray-500 dark:text-gray-400 py-8">
                      Файлы не прикреплены
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>
            </Tabs>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Task Details */}
            <Card>
              <CardHeader>
                <CardTitle>Детали задачи</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {/* Assignee */}
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600 dark:text-gray-400">Исполнитель</span>
                  <div className="flex items-center space-x-2">
                    {task.assignee ? (
                      <>
                        <Avatar className="h-6 w-6">
                          <AvatarFallback 
                            className="text-white text-xs font-medium"
                            style={{ backgroundColor: `hsl(${task.assignee.id.charCodeAt(0) * 137.508}deg, 70%, 50%)` }}
                          >
                            {getInitials(task.assignee.name)}
                          </AvatarFallback>
                        </Avatar>
                        <span className="text-sm text-gray-900 dark:text-white" data-testid="assignee-name">
                          {task.assignee.name}
                        </span>
                      </>
                    ) : (
                      <span className="text-sm text-gray-500 dark:text-gray-400">
                        Не назначен
                      </span>
                    )}
                  </div>
                </div>

                {/* Creator */}
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600 dark:text-gray-400">Создатель</span>
                  <div className="flex items-center space-x-2">
                    <Avatar className="h-6 w-6">
                      <AvatarFallback 
                        className="text-white text-xs font-medium"
                        style={{ backgroundColor: `hsl(${task.creator.id.charCodeAt(0) * 137.508}deg, 70%, 50%)` }}
                      >
                        {getInitials(task.creator.name)}
                      </AvatarFallback>
                    </Avatar>
                    <span className="text-sm text-gray-900 dark:text-white" data-testid="creator-name">
                      {task.creator.name}
                    </span>
                  </div>
                </div>

                {/* Priority */}
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600 dark:text-gray-400">Приоритет</span>
                  <PriorityBadge priority={task.priority} />
                </div>

                {/* Status */}
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600 dark:text-gray-400">Статус</span>
                  <Badge 
                    variant="secondary" 
                    style={{
                      backgroundColor: `${task.status.color}20`,
                      color: task.status.color,
                    }}
                  >
                    {task.status.name}
                  </Badge>
                </div>

                {/* Due Date */}
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600 dark:text-gray-400">Срок выполнения</span>
                  <span 
                    className={`text-sm ${isOverdue ? 'text-red-600 dark:text-red-400' : 'text-gray-900 dark:text-white'}`}
                    data-testid="due-date"
                  >
                    {task.dueAt 
                      ? format(new Date(task.dueAt), "d MMMM yyyy", { locale: ru })
                      : "Не установлен"
                    }
                  </span>
                </div>

                {/* Created Date */}
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600 dark:text-gray-400">Создано</span>
                  <span className="text-sm text-gray-900 dark:text-white">
                    {format(new Date(task.createdAt), "d MMMM yyyy", { locale: ru })}
                  </span>
                </div>
              </CardContent>
            </Card>

            {/* Description */}
            {task.description && (
              <Card>
                <CardHeader>
                  <CardTitle>Описание</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-gray-700 dark:text-gray-300 whitespace-pre-wrap" data-testid="task-description">
                    {task.description}
                  </p>
                </CardContent>
              </Card>
            )}

            {/* Actions */}
            <Card>
              <CardHeader>
                <CardTitle>Действия</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                <Button
                  variant="outline"
                  className="w-full justify-start"
                  onClick={() => setIsProgressModalOpen(true)}
                  data-testid="update-progress-action"
                >
                  <Edit className="h-4 w-4 mr-2" />
                  Обновить прогресс
                </Button>
                
                <Button
                  variant="outline"
                  className="w-full justify-start"
                  data-testid="change-assignee-action"
                >
                  <UserPlus className="h-4 w-4 mr-2" />
                  Сменить исполнителя
                </Button>
                
                <Button
                  variant="outline"
                  className="w-full justify-start"
                  onClick={handleEscalation}
                  disabled={createEscalation.isPending}
                  data-testid="escalate-action"
                >
                  <Flag className="h-4 w-4 mr-2" />
                  Эскалация
                </Button>
                
                <Button
                  variant="outline"
                  className="w-full justify-start text-red-600 hover:text-red-700 dark:text-red-400"
                  data-testid="archive-action"
                >
                  <Archive className="h-4 w-4 mr-2" />
                  Архивировать
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>

      {/* Progress Update Modal */}
      <ProgressUpdateModal
        task={task}
        isOpen={isProgressModalOpen}
        onClose={() => setIsProgressModalOpen(false)}
      />
    </div>
  );
}
