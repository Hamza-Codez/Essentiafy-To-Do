import { useEffect, useState } from 'react';
import {
  CalendarArrowDown,
  CalendarPlus,
  Check,
  Plus,
  Trash2,
  X,
} from 'lucide-react';
import { PRIORITIES, RECURRENCE_OPTIONS } from '../../types/taskSchema';
import { toDateTimeLocalValue } from '../../utils/dateFormat';
import { buildGoogleCalendarUrl } from '../../utils/googleCalendar';
import { downloadIcsFile } from '../../utils/icsCalendar';
import CustomSelect from '../UI/CustomSelect';

export default function TaskDetailDrawer({
  task,
  onClose,
  onUpdate,
  onAddSubtask,
  onToggleSubtask,
  onDeleteSubtask,
  onDeleteTask,
}) {
  const [title, setTitle] = useState(task?.title || '');
  const [notes, setNotes] = useState(task?.notes || '');
  const [priority, setPriority] = useState(task?.priority || 'medium');
  const [dueLocal, setDueLocal] = useState(toDateTimeLocalValue(task?.dueDate));
  const [estimatedMinutes, setEstimatedMinutes] = useState(task?.estimatedMinutes ?? '');
  const [recurrence, setRecurrence] = useState(task?.recurrence || 'none');
  const [tagsText, setTagsText] = useState((task?.tags || []).join(', '));
  const [newSubtask, setNewSubtask] = useState('');

  useEffect(() => {
    if (!task) return;
    setTitle(task.title);
    setNotes(task.notes || '');
    setPriority(task.priority || 'medium');
    setDueLocal(toDateTimeLocalValue(task.dueDate));
    setEstimatedMinutes(task.estimatedMinutes ?? '');
    setRecurrence(task.recurrence || 'none');
    setTagsText((task.tags || []).join(', '));
  }, [task]);

  if (!task) return null;

  const handleSave = (e) => {
    e.preventDefault();
    if (!title.trim()) return;
    const parsedTags = tagsText
      .split(',')
      .map((s) => s.trim().replace(/^#/, '').toLowerCase())
      .filter(Boolean);

    onUpdate(task.id, {
      title: title.trim(),
      notes: notes.trim(),
      priority,
      dueDate: dueLocal ? new Date(dueLocal).toISOString() : null,
      estimatedMinutes: estimatedMinutes ? Math.max(1, parseInt(estimatedMinutes, 10)) : null,
      recurrence,
      tags: Array.from(new Set(parsedTags)),
      notifiedAt: null,
    });
    onClose();
  };

  const handleAddSubtask = (e) => {
    e.preventDefault();
    if (!newSubtask.trim()) return;
    onAddSubtask(task.id, newSubtask.trim());
    setNewSubtask('');
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Edit task details"
      className="modal-backdrop fixed inset-0 z-40 flex justify-end backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="liquid-card flex h-full w-full max-w-md flex-col rounded-none border-y-0 border-r-0"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-line/60 px-6 py-4">
          <h2 className="text-base font-semibold tracking-tight text-ink">Task Inspector</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close drawer"
            className="rounded-md p-1.5 text-muted transition hover:bg-elevated/80 hover:text-ink"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 space-y-5 overflow-y-auto px-6 py-5">
          <form id="task-detail-form" onSubmit={handleSave} className="space-y-4">
            <label className="block">
              <span className="text-[11px] font-medium uppercase tracking-wider text-muted">
                Title
              </span>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="control-surface mt-1.5 w-full rounded-md px-3 py-2 text-base sm:text-sm"
              />
            </label>

            <label className="block">
              <span className="text-[11px] font-medium uppercase tracking-wider text-muted">
                Notes
              </span>
              <textarea
                rows={3}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Context, links, or checklist details…"
                className="control-surface mt-1.5 w-full rounded-md px-3 py-2 text-base sm:text-sm"
              />
            </label>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="block">
                <span className="text-[11px] font-medium uppercase tracking-wider text-muted">
                  Priority
                </span>
                <CustomSelect
                  ariaLabel="Task priority"
                  value={priority}
                  onChange={setPriority}
                  options={Object.values(PRIORITIES).map((p) => ({ value: p.id, label: p.label }))}
                  className="mt-1.5"
                />
              </div>

              <label className="block">
                <span className="text-[11px] font-medium uppercase tracking-wider text-muted">
                  Estimate (min)
                </span>
                <input
                  type="number"
                  min="1"
                  max="1440"
                  value={estimatedMinutes}
                  onChange={(e) => setEstimatedMinutes(e.target.value)}
                  placeholder="30"
                  className="control-surface mt-1.5 w-full rounded-md px-3 py-2 font-mono text-base sm:text-xs"
                />
              </label>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <label className="block">
                <span className="text-[11px] font-medium uppercase tracking-wider text-muted">
                  Due Date & Time
                </span>
                <input
                  type="datetime-local"
                  value={dueLocal}
                  onChange={(e) => setDueLocal(e.target.value)}
                  className="control-surface mt-1.5 w-full rounded-md px-2.5 py-2 font-mono text-sm sm:text-xs"
                />
              </label>

              <div className="block">
                <span className="text-[11px] font-medium uppercase tracking-wider text-muted">
                  Repeat
                </span>
                <CustomSelect
                  ariaLabel="Task repeat"
                  value={recurrence}
                  onChange={setRecurrence}
                  options={RECURRENCE_OPTIONS.map((opt) => ({ value: opt.id, label: opt.label }))}
                  menuAlign="right"
                  className="mt-1.5"
                />
              </div>
            </div>

            <label className="block">
              <span className="text-[11px] font-medium uppercase tracking-wider text-muted">
                Tags
              </span>
              <input
                type="text"
                value={tagsText}
                onChange={(e) => setTagsText(e.target.value)}
                placeholder="work, planning, personal"
                className="control-surface mt-1.5 w-full rounded-md px-3 py-2 font-mono text-xs"
              />
            </label>
          </form>

          {/* Calendar Sync Actions */}
          <div className="flex gap-2 border-y border-line/60 py-3.5">
            <a
              href={buildGoogleCalendarUrl(task)}
              target="_blank"
              rel="noopener noreferrer"
              className="liquid-btn-rim inline-flex flex-1 items-center justify-center gap-1.5 rounded-md px-3 py-2 text-xs font-medium text-white"
            >
              <CalendarPlus className="h-3.5 w-3.5 text-[#F5A3C7]" />
              Google Calendar
            </a>
            <button
              type="button"
              onClick={() => downloadIcsFile([task], `${task.title.slice(0, 24) || 'task'}.ics`)}
              className="inline-flex items-center justify-center gap-1.5 rounded-md border border-line bg-elevated/60 px-3 py-2 text-xs font-medium text-ink transition hover:border-accent/50"
            >
              <CalendarArrowDown className="h-3.5 w-3.5 text-success" />
              .ics
            </button>
          </div>

          {/* Subtasks */}
          <div>
            <h3 className="text-[11px] font-medium uppercase tracking-wider text-muted">
              Subtasks · {task.subtasks.filter((s) => s.done).length}/{task.subtasks.length}
            </h3>
            <ul className="mt-2.5 space-y-1.5">
              {task.subtasks.map((st) => (
                <li
                  key={st.id}
                  className="flex items-center justify-between gap-2 rounded-md border border-line/60 bg-canvas/55 px-3 py-2"
                >
                  <button
                    type="button"
                    onClick={() => onToggleSubtask(task.id, st.id)}
                    className="flex min-w-0 flex-1 items-center gap-2.5 text-left text-xs text-ink"
                  >
                    <span
                      className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-sm border ${
                        st.done
                          ? 'border-success bg-success text-canvas'
                          : 'border-muted/50 bg-transparent'
                      }`}
                    >
                      {st.done && <Check className="h-2.5 w-2.5 stroke-[3]" />}
                    </span>
                    <span className={st.done ? 'line-through text-muted' : ''}>{st.title}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeleteSubtask(task.id, st.id)}
                    aria-label="Delete subtask"
                    className="text-muted hover:text-danger"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </li>
              ))}
            </ul>

            <form onSubmit={handleAddSubtask} className="mt-2.5 flex gap-2">
              <input
                type="text"
                value={newSubtask}
                onChange={(e) => setNewSubtask(e.target.value)}
                placeholder="Add a step…"
                className="control-surface flex-1 rounded-md px-3 py-1.5 text-xs"
              />
              <button
                type="submit"
                className="inline-flex items-center gap-1 rounded-md border border-line bg-elevated px-3 py-1.5 text-xs font-medium text-ink transition hover:border-accent/50"
              >
                <Plus className="h-3.5 w-3.5" />
                Add
              </button>
            </form>
          </div>
        </div>

        <div className="flex items-center justify-between border-t border-line/60 px-5 pb-[max(1rem,env(safe-area-inset-bottom))] pt-4 sm:px-6">
          <button
            type="button"
            onClick={() => {
              onDeleteTask(task.id);
              onClose();
            }}
            className="inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium text-danger transition hover:bg-danger/10"
          >
            <Trash2 className="h-3.5 w-3.5" />
            Delete
          </button>

          <div className="flex gap-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-md border border-line px-4 py-1.5 text-xs font-medium text-muted transition hover:text-ink"
            >
              Cancel
            </button>
            <button
              type="submit"
              form="task-detail-form"
              className="cta-primary rounded-md px-5 py-1.5 text-xs font-semibold transition hover:opacity-90"
            >
              Save Changes
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
