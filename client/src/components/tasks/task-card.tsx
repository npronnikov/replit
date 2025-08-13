import { Task, Status } from "@/types";
import { Card, CardContent } from "@/components/ui/card";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { PriorityBadge } from "@/components/ui/priority-badge";
import { StatusChain } from "./status-chain";
import { Button } from "@/components/ui/button";
import { Calendar, MessageCircle, Paperclip, Flag } from "lucide-react";
import { cn } from "@/lib/utils";
import { format, isAfter } from "date-fns";
import { ru } from "date-fns/locale";

interface TaskCardProps {
  task: Task;
  statuses: Status[];
  className?: string;
  onClick?: () => void;
  onProgressClick?: () => void;
  isDragging?: boolean;
}

export function TaskCard({ 
  task, 
  statuses, 
  className, 
  onClick, 
  onProgressClick,
  isDragging = false 
}: TaskCardProps) {
  const getInitials = (name: string) => {
    return name
      .split(" ")
      .map(word => word.charAt(0))
      .join("")
      .toUpperCase()
      .slice(0, 2);
  };

  const isOverdue = task.dueAt && isAfter(new Date(), new Date(task.dueAt));
  const isCompleted = task.status.isTerminal;

  return (
    <Card
      className={cn(
        "task-card cursor-pointer transition-all duration-200 hover:shadow-md",
        {
          "opacity-75": isCompleted,
          "opacity-50": isDragging,
        },
        className
      )}
      onClick={onClick}
      data-testid={`task-card-${task.id}`}
    >
      <CardContent className="p-4">
        {/* Header */}
        <div className="flex items-start justify-between mb-3">
          <h4 
            className={cn(
              "font-medium text-sm line-clamp-2 text-gray-900 dark:text-white",
              { "line-through": isCompleted }
            )}
            data-testid="task-title"
          >
            {task.title}
          </h4>
          <div className="flex items-center space-x-1 ml-2">
            <PriorityBadge priority={task.priority} />
            {/* TODO: Add escalation flag when escalations are implemented */}
          </div>
        </div>

        {/* Status Chain */}
        <StatusChain 
          statuses={statuses} 
          currentStatusId={task.statusId} 
          className="mb-3" 
        />

        {/* Progress Bar (only for non-terminal tasks) */}
        {!isCompleted && (
          <div className="mb-3">
            <div className="flex items-center justify-between text-xs text-gray-600 dark:text-gray-400 mb-1">
              <span>Прогресс</span>
              <Button
                variant="ghost"
                size="sm"
                className="h-auto p-0 font-medium text-primary hover:text-primary/80"
                onClick={(e) => {
                  e.stopPropagation();
                  onProgressClick?.();
                }}
                data-testid="progress-button"
              >
                {task.progress}%
              </Button>
            </div>
            <Progress value={task.progress} className="h-2" />
          </div>
        )}

        {/* Assignee and Status */}
        <div className="flex items-center justify-between mb-2">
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
                <span className="text-xs text-gray-600 dark:text-gray-400" data-testid="assignee-name">
                  {task.assignee.name}
                </span>
              </>
            ) : (
              <span className="text-xs text-gray-500 dark:text-gray-500">
                Не назначен
              </span>
            )}
          </div>
          <span className="text-xs text-gray-500 dark:text-gray-500">
            {isCompleted ? (
              <span className="text-green-600 dark:text-green-400">Завершена</span>
            ) : (
              `${Math.floor((Date.now() - new Date(task.updatedAt).getTime()) / (1000 * 60 * 60 * 24))}д`
            )}
          </span>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between pt-2 border-t border-gray-100 dark:border-gray-800">
          <div className="flex items-center space-x-1">
            <Calendar className="h-3 w-3" />
            <span 
              className={cn(
                "text-xs",
                {
                  "text-red-500 dark:text-red-400": isOverdue,
                  "text-gray-500 dark:text-gray-400": !isOverdue,
                }
              )}
              data-testid="due-date"
            >
              {task.dueAt 
                ? format(new Date(task.dueAt), "d MMM", { locale: ru })
                : "Без срока"
              }
            </span>
          </div>
          <div className="flex items-center space-x-3">
            {/* Comments count - TODO: implement when comments are loaded */}
            <div className="flex items-center space-x-1">
              <MessageCircle className="h-3 w-3 text-gray-400" />
              <span className="text-xs text-gray-500">0</span>
            </div>
            {/* Attachments count - TODO: implement when attachments are loaded */}
            {task.description && (
              <div className="flex items-center space-x-1">
                <Paperclip className="h-3 w-3 text-gray-400" />
                <span className="text-xs text-gray-500">1</span>
              </div>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
