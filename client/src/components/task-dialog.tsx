import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { useCreateTask, useUpdateTask } from "@/hooks/use-tasks";
import { useToast } from "@/hooks/use-toast";
import { type TaskResponse } from "@shared/routes";

const formSchema = z.object({
  title: z.string().min(1, "Title is required").max(100, "Title is too long"),
  description: z.string().optional().nullable(),
  status: z.enum(['pending', 'in-progress', 'completed']).default('pending'),
});

type FormValues = z.infer<typeof formSchema>;

export function TaskDialog({
  task,
  open,
  onOpenChange
}: {
  task?: TaskResponse | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const { mutate: createMutate, isPending: isCreating } = useCreateTask();
  const { mutate: updateMutate, isPending: isUpdating } = useUpdateTask();
  const { toast } = useToast();

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: { title: "", description: "", status: "pending" },
  });

  useEffect(() => {
    if (task && open) {
      form.reset({
        title: task.title,
        description: task.description,
        status: task.status as any,
      });
    } else if (!task && open) {
      form.reset({ title: "", description: "", status: "pending" });
    }
  }, [task, open, form]);

  const isPending = isCreating || isUpdating;

  const onSubmit = (values: FormValues) => {
    if (task) {
      updateMutate(
        { id: task.id, ...values },
        {
          onSuccess: () => {
            toast({ title: "Task updated seamlessly" });
            onOpenChange(false);
          },
        }
      );
    } else {
      createMutate(values, {
        onSuccess: () => {
          toast({ title: "New task added to your list" });
          onOpenChange(false);
        },
      });
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px] p-0 overflow-hidden border-border shadow-2xl rounded-3xl">
        <div className="p-8">
          <DialogHeader className="mb-8 text-left">
            <DialogTitle className="font-display text-3xl font-bold tracking-tight text-foreground">
              {task ? "Edit Task" : "Create Task"}
            </DialogTitle>
            <DialogDescription className="text-muted-foreground mt-2">
              {task ? "Make adjustments to your existing task below." : "Add a new item to keep track of your progress."}
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            <div className="space-y-2.5">
              <label className="text-sm font-bold text-foreground tracking-wide">Title</label>
              <input
                {...form.register('title')}
                autoFocus
                placeholder="What needs to be done?"
                className="w-full px-4 py-3.5 rounded-2xl bg-secondary/30 border-2 border-transparent focus:bg-background focus:border-primary focus:ring-4 focus:ring-primary/10 transition-all outline-none placeholder:text-muted-foreground/60 font-medium text-[15px]"
              />
              {form.formState.errors.title && (
                <p className="text-sm text-destructive font-medium mt-1">{form.formState.errors.title.message}</p>
              )}
            </div>

            <div className="space-y-2.5">
              <label className="text-sm font-bold text-foreground tracking-wide">Description</label>
              <textarea
                {...form.register('description')}
                rows={4}
                placeholder="Add any extra details, notes, or links here..."
                className="w-full px-4 py-3.5 rounded-2xl bg-secondary/30 border-2 border-transparent focus:bg-background focus:border-primary focus:ring-4 focus:ring-primary/10 transition-all outline-none resize-none placeholder:text-muted-foreground/60 font-medium text-[15px]"
              />
            </div>

            <div className="space-y-2.5">
              <label className="text-sm font-bold text-foreground tracking-wide">Status</label>
              <select
                {...form.register('status')}
                className="w-full px-4 py-3.5 rounded-2xl bg-secondary/30 border-2 border-transparent focus:bg-background focus:border-primary focus:ring-4 focus:ring-primary/10 transition-all outline-none appearance-none font-medium text-[15px] cursor-pointer"
              >
                <option value="pending">Pending</option>
                <option value="in-progress">In Progress</option>
                <option value="completed">Completed</option>
              </select>
            </div>

            <div className="pt-6 flex justify-end gap-3 border-t border-border/40 mt-4">
              <Button
                type="button"
                variant="ghost"
                onClick={() => onOpenChange(false)}
                className="rounded-xl px-6 h-12 text-[15px] font-semibold hover:bg-secondary"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={isPending}
                className="rounded-xl px-8 h-12 text-[15px] font-semibold shadow-lg shadow-primary/20 hover:shadow-xl hover:shadow-primary/30 hover:-translate-y-0.5 transition-all"
              >
                {isPending ? "Saving..." : (task ? "Save Changes" : "Create Task")}
              </Button>
            </div>
          </form>
        </div>
      </DialogContent>
    </Dialog>
  );
}
