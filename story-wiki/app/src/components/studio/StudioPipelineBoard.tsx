import { useState } from 'react';
import { CheckCircle2, Circle, Copy, Check, ClipboardList } from 'lucide-react';
import { PIPELINE_STAGES, type ParsedTaskDoc } from '@/lib/ct-pipeline';
import { toast } from 'sonner';

interface StudioPipelineBoardProps {
  taskDoc: ParsedTaskDoc | null;
}

type TaskFilter = 'all' | 'pending' | 'done';

const BUILDER_HANDOFF_CMD =
  'Resume work in ct/ based on TASK.md. Pull origin main first, execute the next unchecked [ ] task, update ct/manifest.json, and commit with swarm(ct).';

export function StudioPipelineBoard({ taskDoc }: StudioPipelineBoardProps) {
  const [filter, setFilter] = useState<TaskFilter>('all');
  const [copiedCmd, setCopiedCmd] = useState(false);

  const handleCopyHandoff = async () => {
    try {
      await navigator.clipboard.writeText(BUILDER_HANDOFF_CMD);
      setCopiedCmd(true);
      toast.success('Copied Builder handoff instruction');
      window.setTimeout(() => setCopiedCmd(false), 1800);
    } catch {
      toast.error('Clipboard access unavailable in this browser');
    }
  };

  if (!taskDoc) {
    return (
      <div className="rounded-lg border border-border bg-card/60 px-6 py-12 text-center">
        <ClipboardList className="mx-auto h-7 w-7 text-muted-foreground mb-3" />
        <h3 className="font-mono text-base font-semibold text-foreground">
          TASK.md contract not found
        </h3>
        <p className="mt-1.5 font-serif text-sm text-muted-foreground max-w-md mx-auto">
          Initialize a root <code className="font-mono text-xs text-primary">TASK.md</code> file to
          track dual-agent pipeline stages and Builder sub-tasks here.
        </p>
      </div>
    );
  }

  const completedCount = taskDoc.tasks.filter((t) => t.completed).length;
  const pendingCount = taskDoc.tasks.length - completedCount;

  const filteredTasks = taskDoc.tasks.filter((task) => {
    if (filter === 'pending') return !task.completed;
    if (filter === 'done') return task.completed;
    return true;
  });

  return (
    <div className="space-y-8">
      {/* 5-Stage Pipeline Stepper */}
      <section className="rounded-lg border border-border bg-card p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-5">
          <div>
            <div className="font-mono text-xs text-muted-foreground">
              Shared State Contract · TASK.md
            </div>
            <h2 className="font-mono text-lg font-semibold text-foreground mt-0.5">
              Stage {taskDoc.stageNumber}: {taskDoc.stageLabel}
            </h2>
          </div>

          <button
            type="button"
            onClick={handleCopyHandoff}
            className="inline-flex items-center gap-1.5 rounded border border-border bg-secondary px-3.5 py-2 text-xs font-mono text-foreground hover:border-primary/40 hover:text-primary transition-colors whitespace-nowrap shrink-0"
          >
            {copiedCmd ? <Check className="h-3.5 w-3.5 text-primary" /> : <Copy className="h-3.5 w-3.5" />}
            <span>Copy Builder Handoff</span>
          </button>
        </div>

        <ol className="grid grid-cols-1 sm:grid-cols-5 gap-3">
          {PIPELINE_STAGES.map((stage) => {
            const isActive = stage.number === taskDoc.stageNumber;
            const isCompleted = stage.number < taskDoc.stageNumber;
            return (
              <li
                key={stage.number}
                className={`rounded-md border px-3.5 py-3 transition-colors ${
                  isActive
                    ? 'border-primary bg-primary/10'
                    : isCompleted
                      ? 'border-border bg-secondary/40'
                      : 'border-border/60 bg-background/40'
                }`}
              >
                <div className="font-mono text-[11px] tabular-nums text-muted-foreground">
                  0{stage.number}. {isActive ? 'Active' : isCompleted ? 'Done' : 'Upcoming'}
                </div>
                <div
                  className={`mt-1 font-mono text-xs font-semibold ${
                    isActive
                      ? 'text-primary'
                      : isCompleted
                        ? 'text-foreground'
                        : 'text-muted-foreground'
                  }`}
                >
                  {stage.label}
                </div>
              </li>
            );
          })}
        </ol>
      </section>

      {/* Builder Task List + Director Review Notes */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <section className="lg:col-span-8 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h3 className="font-mono text-base font-semibold text-foreground">
              Builder Tasks ({completedCount}/{taskDoc.tasks.length} complete)
            </h3>

            <div className="flex items-center gap-1 rounded-md border border-border bg-card p-1">
              {(
                [
                  { id: 'all', label: `All (${taskDoc.tasks.length})` },
                  { id: 'pending', label: `Pending (${pendingCount})` },
                  { id: 'done', label: `Completed (${completedCount})` },
                ] as { id: TaskFilter; label: string }[]
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setFilter(tab.id)}
                  className={`rounded px-2.5 py-1 text-xs font-mono tabular-nums transition-colors whitespace-nowrap shrink-0 ${
                    filter === tab.id
                      ? 'bg-primary text-primary-foreground font-semibold'
                      : 'text-muted-foreground hover:text-foreground'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          <div className="rounded-lg border border-border bg-card divide-y divide-border/60">
            {filteredTasks.length === 0 ? (
              <div className="p-6 text-center font-serif text-sm text-muted-foreground">
                No tasks match this filter.
              </div>
            ) : (
              filteredTasks.map((task) => (
                <div key={task.id} className="flex items-start gap-3.5 p-4 sm:p-5">
                  {task.completed ? (
                    <CheckCircle2 className="h-4 w-4 text-primary mt-0.5 shrink-0" />
                  ) : (
                    <Circle className="h-4 w-4 text-muted-foreground mt-0.5 shrink-0" />
                  )}
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2 font-mono text-xs">
                      <span className={task.completed ? 'text-primary' : 'text-accent'}>
                        {task.targetFile}
                      </span>
                      <span aria-hidden="true" className="text-muted-foreground">
                        ·
                      </span>
                      <span className="text-muted-foreground">
                        {task.completed ? 'Completed' : 'Queued for Builder'}
                      </span>
                    </div>
                    <p
                      className={`mt-1.5 font-serif text-sm leading-relaxed ${
                        task.completed ? 'text-muted-foreground line-through' : 'text-foreground/90'
                      }`}
                    >
                      {task.action}
                    </p>
                  </div>
                </div>
              ))
            )}
          </div>
        </section>

        <aside className="lg:col-span-4 space-y-4">
          <h3 className="font-mono text-base font-semibold text-foreground">
            Director Review Notes
          </h3>
          <div className="rounded-lg border border-border bg-card p-5 space-y-3">
            {taskDoc.reviewNotes.length === 0 ? (
              <p className="font-serif text-sm text-muted-foreground">
                No review notes recorded yet.
              </p>
            ) : (
              <ul className="space-y-3">
                {taskDoc.reviewNotes.map((note, idx) => (
                  <li
                    key={idx}
                    className="font-serif text-sm text-foreground/85 leading-relaxed pb-3 border-b border-border/50 last:border-b-0 last:pb-0"
                  >
                    {note}
                  </li>
                ))}
              </ul>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
}
