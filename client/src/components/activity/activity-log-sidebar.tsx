import { useState } from "react";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { useActivityLog } from "@/hooks/use-tasks";
import { ActivityLogEntry } from "@/types";
import { LoadingSpinner } from "@/components/ui/loading-spinner";
import { 
  Filter, 
  Download, 
  Edit, 
  Flag, 
  ArrowRight, 
  MessageCircle, 
  UserPlus, 
  Check,
  X
} from "lucide-react";
import { format } from "date-fns";
import { ru } from "date-fns/locale";

interface ActivityLogSidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

export function ActivityLogSidebar({ isOpen, onClose }: ActivityLogSidebarProps) {
  const [filterType, setFilterType] = useState<string>("all");
  
  const filters = filterType === "all" ? undefined : { entityType: filterType };
  const { data, isLoading, error } = useActivityLog(filters);

  const getInitials = (name: string) => {
    return name
      .split(" ")
      .map(word => word.charAt(0))
      .join("")
      .toUpperCase()
      .slice(0, 2);
  };

  const getActivityIcon = (action: string) => {
    switch (action) {
      case "task_created":
        return <UserPlus className="text-green-600 text-xs" />;
      case "progress_updated":
        return <Edit className="text-blue-600 text-xs" />;
      case "status_changed":
        return <ArrowRight className="text-yellow-600 text-xs" />;
      case "comment_added":
        return <MessageCircle className="text-green-600 text-xs" />;
      case "escalation_raised":
        return <Flag className="text-red-600 text-xs" />;
      case "task_completed":
        return <Check className="text-green-600 text-xs" />;
      case "user_login":
        return <UserPlus className="text-blue-600 text-xs" />;
      default:
        return <Edit className="text-gray-600 text-xs" />;
    }
  };

  const getActivityColor = (action: string) => {
    switch (action) {
      case "task_created":
      case "user_login":
        return "bg-blue-100 dark:bg-blue-900";
      case "progress_updated":
        return "bg-blue-100 dark:bg-blue-900";
      case "status_changed":
        return "bg-yellow-100 dark:bg-yellow-900";
      case "comment_added":
        return "bg-green-100 dark:bg-green-900";
      case "escalation_raised":
        return "bg-red-100 dark:bg-red-900";
      case "task_completed":
        return "bg-green-100 dark:bg-green-900";
      default:
        return "bg-gray-100 dark:bg-gray-800";
    }
  };

  const formatActivityMessage = (activity: ActivityLogEntry) => {
    const actorName = activity.actor.name;
    
    switch (activity.action) {
      case "task_created":
        return (
          <>
            <span className="font-medium">{actorName}</span>
            <span className="text-gray-600 dark:text-gray-400"> создал задачу </span>
            <span className="font-medium">"{activity.payload?.title}"</span>
          </>
        );
      case "progress_updated":
        return (
          <>
            <span className="font-medium">{actorName}</span>
            <span className="text-gray-600 dark:text-gray-400"> обновил прогресс до </span>
            <span className="font-medium text-primary">{activity.payload?.to}%</span>
          </>
        );
      case "status_changed":
        return (
          <>
            <span className="font-medium">{actorName}</span>
            <span className="text-gray-600 dark:text-gray-400"> изменил статус на </span>
            <span className="font-medium text-yellow-600">"В работе"</span>
          </>
        );
      case "comment_added":
        return (
          <>
            <span className="font-medium">{actorName}</span>
            <span className="text-gray-600 dark:text-gray-400"> добавил комментарий</span>
          </>
        );
      case "escalation_raised":
        return (
          <>
            <span className="font-medium">{actorName}</span>
            <span className="text-gray-600 dark:text-gray-400"> создал эскалацию </span>
            <span className="font-medium text-red-600">({activity.payload?.type})</span>
          </>
        );
      case "user_login":
        return (
          <>
            <span className="font-medium">{actorName}</span>
            <span className="text-gray-600 dark:text-gray-400"> вошел в систему</span>
          </>
        );
      default:
        return (
          <>
            <span className="font-medium">{actorName}</span>
            <span className="text-gray-600 dark:text-gray-400"> выполнил действие </span>
            <span className="font-medium">{activity.action}</span>
          </>
        );
    }
  };

  const exportToCsv = () => {
    if (!data?.activities) return;

    const csvContent = [
      ["Дата", "Пользователь", "Действие", "Описание"].join(","),
      ...data.activities.map((activity) => [
        format(new Date(activity.createdAt), "dd.MM.yyyy HH:mm"),
        activity.actor.name,
        activity.action,
        JSON.stringify(activity.payload || {}),
      ].join(","))
    ].join("\n");

    const blob = new Blob([csvContent], { type: "text/csv" });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `activity-log-${format(new Date(), "yyyy-MM-dd")}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.URL.revokeObjectURL(url);
  };

  return (
    <Sheet open={isOpen} onOpenChange={onClose}>
      <SheetContent side="right" className="w-80 sm:w-96" data-testid="activity-log-sidebar">
        <SheetHeader>
          <SheetTitle>Журнал активности</SheetTitle>
        </SheetHeader>

        {/* Filters */}
        <div className="flex items-center space-x-2 mt-4 mb-4">
          <Select value={filterType} onValueChange={setFilterType}>
            <SelectTrigger className="flex-1">
              <SelectValue placeholder="Все события" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Все события</SelectItem>
              <SelectItem value="task">Задачи</SelectItem>
              <SelectItem value="user">Пользователи</SelectItem>
              <SelectItem value="project">Проекты</SelectItem>
            </SelectContent>
          </Select>
          <Button variant="outline" size="icon" data-testid="activity-filter-button">
            <Filter className="h-4 w-4" />
          </Button>
        </div>

        {/* Activity List */}
        <div className="flex-1 overflow-y-auto">
          {isLoading ? (
            <div className="flex justify-center py-8">
              <LoadingSpinner />
            </div>
          ) : error ? (
            <div className="flex items-center justify-center py-8 text-red-500">
              <X className="h-5 w-5 mr-2" />
              Ошибка загрузки
            </div>
          ) : !data?.activities?.length ? (
            <div className="text-center py-8 text-gray-500">
              Нет событий для отображения
            </div>
          ) : (
            <div className="space-y-4">
              {data.activities.map((activity) => (
                <div 
                  key={activity.id} 
                  className="flex space-x-3"
                  data-testid={`activity-item-${activity.id}`}
                >
                  <div className="flex-shrink-0">
                    <div 
                      className={`w-8 h-8 rounded-full flex items-center justify-center ${getActivityColor(activity.action)}`}
                    >
                      {getActivityIcon(activity.action)}
                    </div>
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-sm">
                      {formatActivityMessage(activity)}
                    </div>
                    <div className="text-xs text-gray-500 mt-1">
                      {format(new Date(activity.createdAt), "HH:mm, d MMMM", { locale: ru })}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Export Button */}
        <div className="border-t pt-4 mt-4">
          <Button
            onClick={exportToCsv}
            variant="outline"
            className="w-full"
            disabled={!data?.activities?.length}
            data-testid="export-activity-button"
          >
            <Download className="h-4 w-4 mr-2" />
            Экспорт в CSV
          </Button>
        </div>
      </SheetContent>
    </Sheet>
  );
}
