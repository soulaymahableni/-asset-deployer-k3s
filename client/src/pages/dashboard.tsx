import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Plus, LayoutGrid, CheckCircle2 } from "lucide-react";
import { useTasks } from "@/hooks/use-tasks";
import { TaskCard } from "@/components/task-card";
import { TaskDialog } from "@/components/task-dialog";
import { Button } from "@/components/ui/button";
import { type TaskResponse } from "@shared/routes";

type FilterStatus = 'all' | 'pending' | 'in-progress' | 'completed';

export default function Dashboard() {
  const { data: tasks, isLoading, error } = useTasks();
  const [filter, setFilter] = useState<FilterStatus>('all');
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<TaskResponse | null>(null);

  const filteredTasks = tasks?.filter(t => filter === 'all' ? true : t.status === filter) || [];

  const openCreate = () => {
    setEditingTask(null);
    setDialogOpen(true);
  };

  const openEdit = (task: TaskResponse) => {
    setEditingTask(task);
    setDialogOpen(true);
  };

  const filters: { label: string, value: FilterStatus }[] = [
    { label: 'All Tasks', value: 'all' },
    { label: 'Pending', value: 'pending' },
    { label: 'In Progress', value: 'in-progress' },
    { label: 'Completed', value: 'completed' },
  ];

  return (
    <div className="min-h-screen bg-background text-foreground pb-24 selection:bg-primary/10">
      <div className="max-w-6xl mx-auto px-6 pt-20 md:pt-32">
        <header className="flex flex-col md:flex-row md:items-end justify-between gap-8 mb-16">
          <div>
            <motion.h1
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-4xl md:text-6xl font-display font-bold tracking-tight text-foreground"
            >
              Your Tasks
            </motion.h1>
            <motion.p
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="text-lg md:text-xl text-muted-foreground mt-4 font-medium"
            >
              Stay focused and manage your day effortlessly.
            </motion.p>
          </div>

          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.2 }}
          >
            <Button
              onClick={openCreate}
              size="lg"
              className="rounded-2xl shadow-[0_8px_20px_-8px_rgba(0,0,0,0.3)] hover:shadow-[0_12px_30px_-10px_rgba(0,0,0,0.4)] hover:-translate-y-1 transition-all text-base px-8 h-14 font-semibold"
            >
              <Plus className="w-5 h-5 mr-2" /> Create Task
            </Button>
          </motion.div>
        </header>

        {/* Filter Tabs */}
        <motion.div 
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="flex flex-wrap gap-3 mb-12"
        >
          {filters.map(f => (
            <button
              key={f.value}
              onClick={() => setFilter(f.value)}
              className={`px-6 py-3 rounded-full text-sm font-bold transition-all duration-300 ${
                filter === f.value
                  ? 'bg-primary text-primary-foreground shadow-lg shadow-primary/20 scale-105'
                  : 'bg-secondary text-muted-foreground hover:bg-secondary/80 hover:text-foreground'
              }`}
            >
              {f.label}
              {f.value === 'all' && tasks && <span className="ml-2.5 opacity-60 font-medium">{tasks.length}</span>}
            </button>
          ))}
        </motion.div>

        {/* Content */}
        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3, 4, 5, 6].map(i => (
              <div key={i} className="bg-secondary/40 rounded-3xl p-6 h-56 animate-pulse" />
            ))}
          </div>
        ) : error ? (
          <div className="text-center py-20 bg-destructive/5 rounded-3xl border border-destructive/10">
            <p className="text-destructive font-semibold text-lg">Failed to load tasks. Please try again.</p>
          </div>
        ) : filteredTasks.length === 0 ? (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="text-center py-32 bg-secondary/20 rounded-[2rem] border border-border/40 border-dashed flex flex-col items-center justify-center mt-8"
          >
            <div className="w-20 h-20 bg-background rounded-2xl shadow-sm flex items-center justify-center mb-6">
              {filter === 'completed' ? (
                <CheckCircle2 className="w-10 h-10 text-emerald-500" />
              ) : (
                <LayoutGrid className="w-10 h-10 text-muted-foreground/40" />
              )}
            </div>
            <h3 className="text-2xl font-display font-bold text-foreground mb-3">
              {filter === 'completed' ? 'No completed tasks yet' : 'No tasks found'}
            </h3>
            <p className="text-muted-foreground mb-8 max-w-md mx-auto text-lg">
              {filter === 'all'
                ? "You haven't created any tasks yet. Get started by creating your first task!"
                : `You don't have any tasks marked as ${filter.replace('-', ' ')} right now.`}
            </p>
            {filter === 'all' && (
              <Button onClick={openCreate} variant="outline" className="rounded-xl border-border/80 h-12 px-6 font-semibold shadow-sm hover:bg-secondary">
                <Plus className="w-4 h-4 mr-2" /> Add a Task
              </Button>
            )}
          </motion.div>
        ) : (
          <motion.div layout className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            <AnimatePresence mode="popLayout">
              {filteredTasks.map(task => (
                <TaskCard key={task.id} task={task} onEdit={() => openEdit(task)} />
              ))}
            </AnimatePresence>
          </motion.div>
        )}
      </div>

      <TaskDialog
        task={editingTask}
        open={dialogOpen}
        onOpenChange={setDialogOpen}
      />
    </div>
  );
}
