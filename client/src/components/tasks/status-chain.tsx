import { cn } from "@/lib/utils";
import { Status } from "@/types";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";

interface StatusChainProps {
  statuses: Status[];
  currentStatusId: string;
  className?: string;
}

export function StatusChain({ statuses, currentStatusId, className }: StatusChainProps) {
  const currentIndex = statuses.findIndex(s => s.id === currentStatusId);

  return (
    <div className={cn("status-chain flex items-center space-x-3", className)} data-testid="status-chain">
      {statuses.map((status, index) => {
        const isCompleted = index < currentIndex;
        const isCurrent = index === currentIndex;
        const isPending = index > currentIndex;

        return (
          <Tooltip key={status.id}>
            <TooltipTrigger asChild>
              <div
                className={cn(
                  "step w-3 h-3 rounded-full transition-colors",
                  {
                    "bg-primary": isCompleted,
                    "bg-primary border-2 border-primary bg-white dark:bg-gray-900": isCurrent,
                    "bg-gray-300 dark:bg-gray-600": isPending,
                  }
                )}
                style={{
                  backgroundColor: isCompleted ? status.color : isCurrent ? "transparent" : undefined,
                  borderColor: isCurrent ? status.color : undefined,
                }}
                data-testid={`status-step-${status.name.toLowerCase()}`}
              />
            </TooltipTrigger>
            <TooltipContent>
              <div className="text-sm">
                <div className="font-medium">{status.name}</div>
                {status.slaHours && (
                  <div className="text-xs text-muted-foreground">
                    SLA: {status.slaHours}ч
                  </div>
                )}
              </div>
            </TooltipContent>
          </Tooltip>
        );
      })}
    </div>
  );
}
