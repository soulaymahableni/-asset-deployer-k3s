import { motion } from "framer-motion";
import { MoreVertical, Edit2, Trash2, Clock, CheckCircle2, Circle } from "lucide-react";
import { DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuItem } from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { useDeleteTask, useUpdateTask } from "@/hooks/use-tasks";
import { useToast } from "@/hooks/use-toast";
import { type TaskResponse } from "@shared/routes";

const statusIcons = {
  'pending': Circle,
  'in-progress': Clock,
  'completed': CheckCircle2
};

const statusColors = {
  'pending': 'bg-zinc-100 text-zinc-600 border-zinc-200 hover:bg-zinc-200',
  'in-progress': 'bg-blue-50 text-blue-600 border-blue-200 hover:bg-blue-100',
  'completed': 'bg-emerald-50 text-emerald-600 border-emerald-200 hover:bg-emerald-100'
};

export function TaskCard({ task, onEdit }: { task: TaskResponse; onEdit: () => void }) {
  const { mutate: deleteMutate } = useDeleteTask();
  const { mutate: updateMutate } = useUpdateTask();
  const { toast } = useToast();

  const handleDelete = () => {
    if (window.confirm("Are you sure you want to delete this task?")) {
      deleteMutate(task.id, {
        onSuccess: () => toast({ title: "Task deleted successfully" })
      });
    }
  };

  const handleStatusToggle = () => {
    const nextStatus = task.status === 'pending' ? 'in-progress' :
                       task.status === 'in-progress' ? 'completed' : 'pending';
    updateMutate({ id: task.id, status: nextStatus }, {
      onSuccess: () => toast({ title: `Marked as ${nextStatus.replace('-', ' ')}` })
    });
  };

  const Icon = statusIcons[task.status as keyof typeof statusIcons] || Circle;

  return (
    <motion.div
      layout
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.95 }}
      whileHover={{ y: -4 }}
      className="group flex flex-col bg-card border border-border rounded-3xl p-6 shadow-[0_2px_10px_-4px_rgba(0,0,0,0.02)] hover:shadow-[0_12px_30px_-10px_rgba(0,0,0,0.06)] hover:border-border/80 transition-all duration-300 relative overflow-hidden"
    >
      <div className="flex justify-between items-start mb-5">
        <button
          onClick={handleStatusToggle}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full border text-xs font-semibold transition-colors ${statusColors[task.status as keyof typeof statusColors]}`}
        >
          <Icon className="w-3.5 h-3.5" />
          <span className="capitalize">{task.status.replace('-', ' ')}</span>
        </button>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon" className="h-8 w-8 -mr-2 text-muted-foreground opacity-0 group-hover:opacity-100 focus:opacity-100 transition-opacity rounded-full hover:bg-secondary">
              <MoreVertical className="w-4 h-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="rounded-xl shadow-xl border-border/60 min-w-[140px] p-2">
            <DropdownMenuItem onClick={onEdit} className="gap-2 cursor-pointer rounded-lg font-medium text-sm py-2">
              <Edit2 className="w-4 h-4 text-muted-foreground" /> Edit
            </DropdownMenuItem>
            <DropdownMenuItem onClick={handleDelete} className="gap-2 cursor-pointer rounded-lg text-destructive focus:text-destructive focus:bg-destructive/10 font-medium text-sm py-2 mt-1">
              <Trash2 className="w-4 h-4" /> Delete
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      <h3 className="text-xl font-display font-semibold text-foreground mb-3 leading-tight">{task.title}</h3>
      <p className="text-muted-foreground text-sm flex-grow line-clamp-3 leading-relaxed">
        {task.description || "No additional description provided."}
      </p>
    </motion.div>
  );
}
