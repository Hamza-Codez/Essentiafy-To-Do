import {
  ArrowDown,
  ArrowUp,
  Calendar,
  CalendarPlus,
  Check,
  Clock,
  GripVertical,
  ListChecks,
  Pencil,
  Play,
  Repeat,
  Trash2,
} from 'lucide-react';
import { PRIORITIES } from '../../types/taskSchema';
import { formatDueLabel, isOverdue } from '../../utils/dateFormat';
import { buildGoogleCalendarUrl } from '../../utils/googleCalendar';

export default function TaskItem({
  task,
  viewMode = 'grid',
  isFirst,
  isLast,
  canManualReorder,
  onToggleComplete,
  onMove,
  onEdit,
  onDelete,
  onStartFocus,
  onDragStart,
  onDragOver,
  onDrop,
}) {
  const priority = PRIORITIES[task.priority] || PRIORITIES.medium;
  const overdue = isOverdue(task);
  const doneSubtasks = task.subtasks.filter((s) => s.done).length;
  const totalSubtasks = task.subtasks.length;

  const dragProps = {
    draggable: canManualReorder,
    onDragStart: () => onDragStart?.(task.id),
    onDragOver: (e) => {
      if (!canManualReorder) return;
      e.preventDefault();
      onDragOver?.(task.id);
    },
    onDrop: (e) => {
      if (!canManualReorder) return;
      e.preventDefault();
      onDrop?.(task.id);
    },
  };

  const fumeTone = task.completed ? 'done' : task.priority || 'medium';

  if (viewMode === 'grid') {
    return (
      <li
        {...dragProps}
        data-fume={fumeTone}
        className={`task-fume-card group relative flex min-h-[185px] flex-col justify-between overflow-hidden rounded-md p-4 pt-5 sm:min-h-[220px] ${
          task.completed
            ? 'opacity-75 hover:opacity-95'
            : overdue
              ? 'border-danger/60'
              : ''
        }`}
      >
        {/* Subtle Top-Edge Priority Strip */}
        <span
          className={`fume-filament absolute left-3 right-3 top-0 h-[2px] rounded-b-sm transition-all ${
            task.completed ? 'bg-success/60' : priority.barClass
          }`}
        />

        <div>
          {/* Top Row: Checkbox + Recurrence on left, Due Date + Drag Handle on right */}
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => onToggleComplete(task.id)}
                aria-label={task.completed ? 'Mark task incomplete' : 'Mark task complete'}
                className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-sm border transition-all ${
                  task.completed
                    ? 'border-success bg-success text-canvas'
                    : 'border-muted/55 bg-canvas/40 hover:border-accent-soft'
                }`}
              >
                {task.completed && <Check className="h-3 w-3 stroke-[3]" />}
              </button>

              {task.recurrence && task.recurrence !== 'none' && (
                <span
                  title={`Repeats ${task.recurrence}`}
                  className="inline-flex items-center gap-0.5 text-[10px] text-success"
                >
                  <Repeat className="h-3 w-3" />
                  {task.recurrence}
                </span>
              )}
            </div>

            <div className="flex min-w-0 items-center gap-1.5">
              {task.dueDate && (
                <span
                  className={`inline-flex items-center gap-1 truncate font-mono text-[10px] ${
                    overdue ? 'font-medium text-danger' : 'text-muted'
                  }`}
                >
                  <Calendar className="h-2.5 w-2.5 shrink-0" />
                  <span className="truncate">
                    {overdue ? 'Overdue · ' : ''}
                    {formatDueLabel(task.dueDate)}
                  </span>
                </span>
              )}
              {canManualReorder && (
                <span
                  title="Drag to reorder"
                  className="shrink-0 cursor-grab text-muted/40 transition group-hover:text-muted/85 active:cursor-grabbing"
                >
                  <GripVertical className="h-3.5 w-3.5" />
                </span>
              )}
            </div>
          </div>

          {/* Center Body: Title + Note */}
          <button
            type="button"
            onClick={() => onEdit(task)}
            className="mt-3 block w-full text-left focus:outline-none"
          >
            <h3
              className={`line-clamp-2 break-words text-[15px] font-semibold leading-snug ${
                task.completed ? 'line-through text-muted' : 'text-ink'
              }`}
            >
              {task.title}
            </h3>
            {task.notes && (
              <p className="mt-1.5 line-clamp-3 text-xs leading-relaxed text-muted">
                {task.notes}
              </p>
            )}
          </button>

          {/* Subtask Progress */}
          {totalSubtasks > 0 && (
            <div className="mt-3">
              <div className="flex items-center justify-between text-[10px] text-muted">
                <span className="inline-flex items-center gap-1 font-mono">
                  <ListChecks className="h-3 w-3" />
                  Subtasks
                </span>
                <span className="font-mono">
                  {doneSubtasks}/{totalSubtasks}
                </span>
              </div>
              <div className="mt-1 h-[2px] w-full overflow-hidden rounded-sm bg-line/70">
                <div
                  className="h-full bg-accent transition-all duration-300"
                  style={{ width: `${Math.round((doneSubtasks / totalSubtasks) * 100)}%` }}
                />
              </div>
            </div>
          )}

          {/* Tag Ribbon — Liquid Glass Bars */}
          {task.tags.length > 0 && (
            <div className="mt-3 flex flex-wrap items-center gap-1.5">
              {task.tags.map((tag) => (
                <span
                  key={tag}
                  className="liquid-bar rounded-md px-2 py-0.5 font-mono text-[10px] text-ink/85"
                >
                  #{tag}
                </span>
              ))}
            </div>
          )}
        </div>

        {/* Bottom Footer Strip: Priority + Duration / Focus + 3D Popping Actions */}
        <div className="mt-4 flex items-center justify-between gap-2 border-t border-line/50 pt-3">
          <div className="flex min-w-0 items-center gap-2 text-[11px]">
            <span
              className={`liquid-bar inline-flex shrink-0 items-center gap-1 rounded-md px-2 py-0.5 text-[10px] font-semibold ${priority.badgeClass}`}
            >
              <span className={`h-1.5 w-1.5 rounded-sm ${priority.dotClass}`} />
              {priority.label}
            </span>

            {task.estimatedMinutes ? (
              <span className="inline-flex items-center gap-1 font-mono text-muted">
                <Clock className="h-3 w-3 shrink-0" />
                <span>{task.estimatedMinutes}m</span>
              </span>
            ) : task.focusMinutes > 0 ? (
              <span className="truncate font-mono text-accent-soft">{task.focusMinutes}m</span>
            ) : null}
          </div>

          <div className="flex shrink-0 items-center gap-0.5 sm:gap-1.5">
            {!task.completed && (
              <button
                type="button"
                onClick={() => onStartFocus(task)}
                title="Start Focus Mode"
                aria-label="Start focus mode"
                className="task-action-focus p-2 sm:p-1"
              >
                <Play className="h-4 w-4 fill-current sm:h-3.5 sm:w-3.5" />
              </button>
            )}

            <a
              href={buildGoogleCalendarUrl(task)}
              target="_blank"
              rel="noopener noreferrer"
              title="Add to Google Calendar"
              aria-label="Add to Google Calendar"
              className="task-action-btn p-2 sm:p-1"
            >
              <CalendarPlus className="h-4 w-4 sm:h-3.5 sm:w-3.5" />
            </a>

            <button
              type="button"
              onClick={() => onEdit(task)}
              title="Edit details & subtasks"
              aria-label="Edit task"
              className="task-action-btn p-2 sm:p-1"
            >
              <Pencil className="h-4 w-4 sm:h-3.5 sm:w-3.5" />
            </button>

            <button
              type="button"
              onClick={() => onDelete(task.id)}
              title="Delete task"
              aria-label="Delete task"
              className="task-action-danger p-2 sm:p-1"
            >
              <Trash2 className="h-4 w-4 sm:h-3.5 sm:w-3.5" />
            </button>
          </div>
        </div>
      </li>
    );
  }

  // Linear List Mode
  return (
    <li
      {...dragProps}
      data-fume={fumeTone}
      className={`task-fume-card group relative overflow-hidden rounded-md px-4 py-3.5 pl-5 ${
        task.completed
          ? 'opacity-75 hover:opacity-95'
          : overdue
            ? 'border-danger/60'
            : ''
      }`}
    >
      {/* Subtle Left-Edge Priority Strip */}
      <span
        className={`fume-filament absolute bottom-2.5 left-0 top-2.5 w-[2px] rounded-r-sm transition-all ${
          task.completed ? 'bg-success/60' : priority.barClass
        }`}
      />

      <div className="flex items-start gap-3">
        {canManualReorder && (
          <div
            title="Drag to reorder"
            className="mt-1 hidden cursor-grab text-muted/30 transition group-hover:text-muted/75 active:cursor-grabbing sm:block"
          >
            <GripVertical className="h-4 w-4" />
          </div>
        )}

        {/* Sharp rounded-sm tactile checkbox */}
        <button
          type="button"
          onClick={() => onToggleComplete(task.id)}
          aria-label={task.completed ? 'Mark task incomplete' : 'Mark task complete'}
          className={`mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-sm border transition-all ${
            task.completed
              ? 'border-success bg-success text-canvas'
              : 'border-muted/55 bg-canvas/40 hover:border-accent-soft'
          }`}
        >
          {task.completed && <Check className="h-3 w-3 stroke-[3]" />}
        </button>

        {/* Main Content */}
        <div className="min-w-0 flex-1">
          <button
            type="button"
            onClick={() => onEdit(task)}
            className="block w-full text-left focus:outline-none"
          >
            <p
              className={`break-words text-[15px] font-medium leading-snug ${
                task.completed ? 'line-through text-muted' : 'text-ink'
              }`}
            >
              {task.title}
            </p>
            {task.notes && (
              <p className="mt-1 line-clamp-1 text-xs text-muted">{task.notes}</p>
            )}
          </button>

          {/* Inline Metadata Row */}
          <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-muted">
            {task.dueDate && (
              <span
                className={`inline-flex items-center gap-1 font-mono ${
                  overdue ? 'font-medium text-danger' : 'text-muted'
                }`}
              >
                <Calendar className="h-3 w-3" />
                {overdue ? 'Overdue · ' : ''}
                {formatDueLabel(task.dueDate)}
              </span>
            )}

            {task.priority !== 'medium' && (
              <span className="inline-flex items-center gap-1 font-medium text-ink/90">
                <span className={`h-1.5 w-1.5 rounded-sm ${priority.dotClass}`} />
                {priority.label}
              </span>
            )}

            {task.estimatedMinutes && (
              <span className="inline-flex items-center gap-1 font-mono">
                <Clock className="h-3 w-3" />
                {task.estimatedMinutes}m
              </span>
            )}

            {task.recurrence && task.recurrence !== 'none' && (
              <span className="inline-flex items-center gap-1 text-success">
                <Repeat className="h-3 w-3" />
                {task.recurrence}
              </span>
            )}

            {totalSubtasks > 0 && (
              <span className="inline-flex items-center gap-1 font-mono">
                <ListChecks className="h-3 w-3" />
                {doneSubtasks}/{totalSubtasks}
              </span>
            )}

            {task.focusMinutes > 0 && (
              <span className="font-mono text-accent-soft">{task.focusMinutes}m focused</span>
            )}

            {task.tags.map((tag) => (
              <span key={tag} className="font-mono text-muted/85">
                #{tag}
              </span>
            ))}
          </div>

          {totalSubtasks > 0 && (
            <div className="mt-2.5 h-[2px] w-full max-w-[200px] overflow-hidden rounded-sm bg-line/70">
              <div
                className="h-full bg-accent transition-all duration-300"
                style={{ width: `${Math.round((doneSubtasks / totalSubtasks) * 100)}%` }}
              />
            </div>
          )}
        </div>

        {/* Crisp, Always-Visible 3D Popping Actions */}
        <div className="flex shrink-0 items-center gap-1">
          {!task.completed && (
            <button
              type="button"
              onClick={() => onStartFocus(task)}
              title="Start Focus Mode"
              aria-label="Start focus mode"
              className="task-action-focus p-1.5 transition"
            >
              <Play className="h-3.5 w-3.5 fill-current" />
            </button>
          )}

          <a
            href={buildGoogleCalendarUrl(task)}
            target="_blank"
            rel="noopener noreferrer"
            title="Add to Google Calendar"
            aria-label="Add to Google Calendar"
            className="task-action-btn p-1.5"
          >
            <CalendarPlus className="h-3.5 w-3.5" />
          </a>

          <button
            type="button"
            onClick={() => onEdit(task)}
            title="Edit details & subtasks"
            aria-label="Edit task"
            className="task-action-btn p-1.5"
          >
            <Pencil className="h-3.5 w-3.5" />
          </button>

          {canManualReorder && (
            <>
              <button
                type="button"
                disabled={isFirst}
                onClick={() => onMove(task.id, 'up')}
                title="Move up"
                aria-label="Move task up"
                className="task-action-btn p-1.5"
              >
                <ArrowUp className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                disabled={isLast}
                onClick={() => onMove(task.id, 'down')}
                title="Move down"
                aria-label="Move task down"
                className="task-action-btn p-1.5"
              >
                <ArrowDown className="h-3.5 w-3.5" />
              </button>
            </>
          )}

          <button
            type="button"
            onClick={() => onDelete(task.id)}
            title="Delete task"
            aria-label="Delete task"
            className="task-action-danger p-1.5 transition"
          >
            <Trash2 className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </li>
  );
}
