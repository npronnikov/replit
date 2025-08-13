import { useState } from "react";
import { Link } from "wouter";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Header } from "@/components/layout/header";
import { ActivityLogSidebar } from "@/components/activity/activity-log-sidebar";
import { LoadingSpinner } from "@/components/ui/loading-spinner";
import { useTasks, useStatuses, useActivityLog, useEscalations } from "@/hooks/use-tasks";
import { useAuth } from "@/hooks/use-auth";
import { 
  CheckSquare, 
  Clock, 
  AlertTriangle, 
  Users, 
  TrendingUp,
  History,
  Kanban,
  List,
  Plus
} from "lucide-react";

export default function DashboardPage() {
  const { user } = useAuth();
  const [isActivityLogOpen, setIsActivityLogOpen] = useState(false);
  
  const { data: tasksData, isLoading: tasksLoading } = useTasks();
  const { data: statusesData } = useStatuses();
  const { data: activityData } = useActivityLog({ entityType: "task" });
  const { data: escalationsData } = useEscalations({ state: "OPEN" });

  const tasks = tasksData?.tasks || [];
  const statuses = statusesData?.statuses || [];
  const recentActivity = activityData?.activities?.slice(0, 5) || [];
  const openEscalations = escalationsData?.escalations || [];

  // Calculate metrics
  const totalTasks = tasks.length;
  const completedTasks = tasks.filter(task => task.status.isTerminal).length;
  const inProgressTasks = tasks.filter(task => !task.status.isTerminal && task.progress > 0).length;
  const overdueTasks = tasks.filter(task => 
    task.dueAt && new Date(task.dueAt) < new Date() && !task.status.isTerminal
  ).length;

  const completionRate = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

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

  if (tasksLoading) {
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
        {/* Welcome Section */}
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
            Добро пожаловать, {user?.name}!
          </h1>
          <p className="text-gray-600 dark:text-gray-400 mt-1">
            Обзор ваших задач и активности команды
          </p>
        </div>

        {/* Quick Actions */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
          <Button className="h-16 justify-start" data-testid="create-task-button">
            <Plus className="h-5 w-5 mr-3" />
            <div className="text-left">
              <div className="font-medium">Создать задачу</div>
              <div className="text-sm opacity-80">Новая задача для команды</div>
            </div>
          </Button>
          
          <Link href="/kanban">
            <Button variant="outline" className="h-16 justify-start w-full" data-testid="kanban-view-button">
              <Kanban className="h-5 w-5 mr-3" />
              <div className="text-left">
                <div className="font-medium">Канбан доска</div>
                <div className="text-sm opacity-80">Визуальное управление</div>
              </div>
            </Button>
          </Link>
          
          <Button 
            variant="outline" 
            className="h-16 justify-start"
            onClick={() => setIsActivityLogOpen(true)}
            data-testid="activity-log-button"
          >
            <History className="h-5 w-5 mr-3" />
            <div className="text-left">
              <div className="font-medium">Журнал активности</div>
              <div className="text-sm opacity-80">Последние изменения</div>
            </div>
          </Button>
        </div>

        {/* Metrics Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Всего задач</CardTitle>
              <CheckSquare className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold" data-testid="total-tasks-count">{totalTasks}</div>
              <p className="text-xs text-muted-foreground">
                {completedTasks} завершено
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">В работе</CardTitle>
              <Clock className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold" data-testid="in-progress-tasks-count">{inProgressTasks}</div>
              <p className="text-xs text-muted-foreground">
                Активные задачи
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Просрочено</CardTitle>
              <AlertTriangle className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-red-600 dark:text-red-400" data-testid="overdue-tasks-count">
                {overdueTasks}
              </div>
              <p className="text-xs text-muted-foreground">
                Требуют внимания
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Выполнение</CardTitle>
              <TrendingUp className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold" data-testid="completion-rate">{completionRate}%</div>
              <Progress value={completionRate} className="mt-2" />
            </CardContent>
          </Card>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Status Distribution */}
          <Card>
            <CardHeader>
              <CardTitle>Распределение по статусам</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {statuses.map((status) => {
                  const statusTasks = tasks.filter(task => task.statusId === status.id);
                  const percentage = totalTasks > 0 ? (statusTasks.length / totalTasks) * 100 : 0;
                  
                  return (
                    <div key={status.id} className="flex items-center justify-between">
                      <div className="flex items-center space-x-3">
                        <div 
                          className={`w-3 h-3 rounded-full ${getStatusColor(status.name)}`}
                          style={{ backgroundColor: status.color }}
                        />
                        <span className="text-sm font-medium">{status.name}</span>
                      </div>
                      <div className="flex items-center space-x-2">
                        <span className="text-sm text-gray-600 dark:text-gray-400">
                          {statusTasks.length}
                        </span>
                        <div className="w-16 bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                          <div 
                            className="h-2 rounded-full transition-all duration-300"
                            style={{ 
                              width: `${percentage}%`,
                              backgroundColor: status.color 
                            }}
                          />
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>

          {/* Recent Activity */}
          <Card>
            <CardHeader>
              <CardTitle>Последняя активность</CardTitle>
            </CardHeader>
            <CardContent>
              {recentActivity.length === 0 ? (
                <div className="text-center text-gray-500 dark:text-gray-400 py-8">
                  Нет активности для отображения
                </div>
              ) : (
                <div className="space-y-4">
                  {recentActivity.map((activity) => (
                    <div key={activity.id} className="flex items-start space-x-3">
                      <div className="w-2 h-2 bg-primary rounded-full mt-2" />
                      <div className="flex-1 min-w-0">
                        <p className="text-sm text-gray-900 dark:text-white">
                          <span className="font-medium">{activity.actor.name}</span>
                          {' '}
                          {activity.action === 'task_created' && 'создал задачу'}
                          {activity.action === 'progress_updated' && 'обновил прогресс'}
                          {activity.action === 'status_changed' && 'изменил статус'}
                          {activity.action === 'comment_added' && 'добавил комментарий'}
                        </p>
                        <p className="text-xs text-gray-500 dark:text-gray-400">
                          {new Date(activity.createdAt).toLocaleString('ru-RU')}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Escalations Alert */}
        {openEscalations.length > 0 && (
          <Card className="mt-8 border-red-200 dark:border-red-800">
            <CardHeader>
              <CardTitle className="text-red-700 dark:text-red-300">
                <AlertTriangle className="h-5 w-5 mr-2 inline" />
                Активные эскалации ({openEscalations.length})
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {openEscalations.slice(0, 3).map((escalation) => (
                  <div key={escalation.id} className="flex items-center justify-between p-3 bg-red-50 dark:bg-red-900/20 rounded-lg">
                    <div>
                      <p className="font-medium text-sm">{escalation.task.title}</p>
                      <p className="text-xs text-gray-600 dark:text-gray-400">
                        Тип: {escalation.type} • {new Date(escalation.createdAt).toLocaleDateString('ru-RU')}
                      </p>
                    </div>
                    <Badge variant="destructive">{escalation.type}</Badge>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}
      </div>

      {/* Activity Log Sidebar */}
      <ActivityLogSidebar
        isOpen={isActivityLogOpen}
        onClose={() => setIsActivityLogOpen(false)}
      />
    </div>
  );
}
