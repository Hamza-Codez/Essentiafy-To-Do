import { AlarmClock, Check, Play, X } from 'lucide-react';
import { formatCountdown, formatDueLabel } from '../../utils/dateFormat';

export default function OnOpenReminderBanner({
  overdueTasks,
  dueSoonTasks,
  dismissed,
  onDismiss,
  onComplete,
  onSnooze,
  onStartFocus,
}) {
  const highlighted = [...overdueTasks, ...dueSoonTasks].slice(0, 2);
  if (dismissed || highlighted.length === 0) return null;

  const hasOverdue = overdueTasks.length > 0;

  return (
    <section
      aria-label="Quick reminders"
      className={`task-fume-card overflow-hidden rounded-md p-4 ${
        hasOverdue ? 'border-danger/45' : ''
      }`}
    >
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-xs">
          <AlarmClock className={`h-3.5 w-3.5 ${hasOverdue ? 'text-danger' : 'text-accent-soft'}`} />
          <span className="font-semibold uppercase tracking-[0.14em] text-ink">
            Quick Briefing
          </span>
          <span className="text-muted">·</span>
          <span className="text-muted">
            {overdueTasks.length > 0 && `${overdueTasks.length} overdue`}
            {overdueTasks.length > 0 && dueSoonTasks.length > 0 && ', '}
            {dueSoonTasks.length > 0 && `${dueSoonTasks.length} due within 1h`}
          </span>
        </div>
        <button
          type="button"
          onClick={onDismiss}
          aria-label="Dismiss briefing"
          className="rounded-md p-1 text-muted transition hover:bg-elevated/80 hover:text-ink"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      </div>

      <ul className="mt-3 divide-y divide-line/50">
        {highlighted.map((task) => {
          const overdue = overdueTasks.some((o) => o.id === task.id);
          return (
            <li
              key={task.id}
              className="flex flex-col gap-2 py-2.5 first:pt-0 last:pb-0 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium text-ink">{task.title}</p>
                <p
                  className={`mt-0.5 font-mono text-[11px] ${
                    overdue ? 'text-danger' : 'text-accent-soft'
                  }`}
                >
                  {overdue ? 'Overdue · ' : ''}
                  {formatDueLabel(task.dueDate)}
                  {!overdue && ` (${formatCountdown(task.dueDate)})`}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => onStartFocus(task)}
                  className="cta-primary inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-[11px] font-semibold transition hover:opacity-90"
                >
                  <Play className="h-2.5 w-2.5 fill-current" />
                  Focus
                </button>
                <button
                  type="button"
                  onClick={() => onSnooze(task.id, { minutes: 15 })}
                  className="rounded-md border border-line/80 bg-elevated/70 px-2.5 py-1 font-mono text-[11px] text-muted transition hover:border-accent/50 hover:text-ink"
                >
                  +15m
                </button>
                <button
                  type="button"
                  onClick={() => onSnooze(task.id, { minutes: 60 })}
                  className="rounded-md border border-line/80 bg-elevated/70 px-2.5 py-1 font-mono text-[11px] text-muted transition hover:border-accent/50 hover:text-ink"
                >
                  +1h
                </button>
                <button
                  type="button"
                  onClick={() => onComplete(task.id)}
                  className="inline-flex items-center gap-1 rounded-md border border-success/35 bg-success/10 px-2.5 py-1 text-[11px] font-medium text-success transition hover:bg-success/20"
                >
                  <Check className="h-3 w-3" />
                  Done
                </button>
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
