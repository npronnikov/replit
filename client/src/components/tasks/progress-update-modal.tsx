import { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useUpdateTaskProgress } from "@/hooks/use-tasks";
import { Task } from "@/types";

interface ProgressUpdateModalProps {
  task: Task | null;
  isOpen: boolean;
  onClose: () => void;
}

export function ProgressUpdateModal({ task, isOpen, onClose }: ProgressUpdateModalProps) {
  const [progress, setProgress] = useState(0);
  const [note, setNote] = useState("");
  
  const updateProgress = useUpdateTaskProgress();

  useEffect(() => {
    if (task) {
      setProgress(task.progress);
      setNote("");
    }
  }, [task]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!task) return;

    try {
      await updateProgress.mutateAsync({
        id: task.id,
        progress: Math.max(0, Math.min(100, progress)),
        note: note.trim() || undefined,
      });
      onClose();
    } catch (error) {
      console.error("Failed to update progress:", error);
    }
  };

  const setPresetProgress = (value: number) => {
    setProgress(value);
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    switch (e.key) {
      case '1':
        e.preventDefault();
        setPresetProgress(25);
        break;
      case '2':
        e.preventDefault();
        setPresetProgress(50);
        break;
      case '3':
        e.preventDefault();
        setPresetProgress(75);
        break;
      case '4':
        e.preventDefault();
        setPresetProgress(100);
        break;
      case 'Escape':
        onClose();
        break;
      case 'Enter':
        if (e.ctrlKey || e.metaKey) {
          handleSubmit(e);
        }
        break;
    }
  };

  if (!task) return null;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent 
        className="max-w-md" 
        onKeyDown={handleKeyPress}
        data-testid="progress-update-modal"
      >
        <DialogHeader>
          <DialogTitle>Обновить прогресс</DialogTitle>
        </DialogHeader>
        
        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Progress Input */}
          <div>
            <Label htmlFor="progress" className="text-sm font-medium">
              Прогресс (%)
            </Label>
            <Input
              id="progress"
              type="number"
              min="0"
              max="100"
              value={progress}
              onChange={(e) => setProgress(parseInt(e.target.value) || 0)}
              className="mt-1"
              data-testid="progress-input"
            />
          </div>

          {/* Quick Presets */}
          <div>
            <Label className="text-sm font-medium">Быстрые пресеты</Label>
            <div className="flex space-x-2 mt-2">
              {[25, 50, 75, 100].map((value) => (
                <Button
                  key={value}
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setPresetProgress(value)}
                  className="flex-1"
                  data-testid={`preset-${value}`}
                >
                  {value}%
                </Button>
              ))}
            </div>
          </div>

          {/* Status Note */}
          <div>
            <Label htmlFor="note" className="text-sm font-medium">
              Заметка к статусу
            </Label>
            <Textarea
              id="note"
              placeholder="Краткое описание выполненной работы..."
              value={note}
              onChange={(e) => setNote(e.target.value)}
              rows={3}
              className="mt-1"
              data-testid="progress-note"
            />
          </div>

          {/* Actions */}
          <div className="flex space-x-3 pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              className="flex-1"
              data-testid="cancel-progress-button"
            >
              Отмена
            </Button>
            <Button
              type="submit"
              disabled={updateProgress.isPending}
              className="flex-1"
              data-testid="save-progress-button"
            >
              {updateProgress.isPending ? "Сохранение..." : "Сохранить"}
            </Button>
          </div>
        </form>
        
        {/* Keyboard shortcuts hint */}
        <div className="text-xs text-gray-500 mt-2 pt-2 border-t">
          <strong>Горячие клавиши:</strong> 1=25%, 2=50%, 3=75%, 4=100%, Esc=отмена, Ctrl+Enter=сохранить
        </div>
      </DialogContent>
    </Dialog>
  );
}
