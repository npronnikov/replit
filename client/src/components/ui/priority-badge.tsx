import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

interface PriorityBadgeProps {
  priority: "P0" | "P1" | "P2" | "P3";
  className?: string;
}

export function PriorityBadge({ priority, className }: PriorityBadgeProps) {
  const priorityConfig = {
    P0: {
      label: "P0",
      className: "bg-red-100 text-red-800 hover:bg-red-100 dark:bg-red-900 dark:text-red-100",
    },
    P1: {
      label: "P1", 
      className: "bg-orange-100 text-orange-800 hover:bg-orange-100 dark:bg-orange-900 dark:text-orange-100",
    },
    P2: {
      label: "P2",
      className: "bg-blue-100 text-blue-800 hover:bg-blue-100 dark:bg-blue-900 dark:text-blue-100",
    },
    P3: {
      label: "P3",
      className: "bg-gray-100 text-gray-800 hover:bg-gray-100 dark:bg-gray-900 dark:text-gray-100",
    },
  };

  const config = priorityConfig[priority];

  return (
    <Badge
      variant="secondary"
      className={cn(config.className, "text-xs px-2 py-1", className)}
      data-testid={`priority-badge-${priority.toLowerCase()}`}
    >
      {config.label}
    </Badge>
  );
}
