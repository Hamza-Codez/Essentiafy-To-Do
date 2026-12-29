import { useMemo, useState } from 'react';
import {
  Calendar,
  Clock,
  CornerDownLeft,
  Flag,
  Hash,
  Repeat,
  SlidersHorizontal,
} from 'lucide-react';
import { PRIORITIES, RECURRENCE_OPTIONS } from '../../types/taskSchema';
import { parseNaturalTask } from '../../utils/nlpParser';
import { formatDueLabel } from '../../utils/dateFormat';
import CustomSelect from '../UI/CustomSelect';

export default function SmartQuickAdd({ onAddTask, inputRef }) {
  const [input, setInput] = useState('');
  const [showManual, setShowManual] = useState(false);
  const [manualPriority, setManualPriority] = useState('');
  const [manualDue, setManualDue] = useState('');
  const [manualRecurrence, setManualRecurrence] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const parsed = useMemo(() => parseNaturalTask(input), [input]);

  const effectivePriority = manualPriority || parsed.priority;
  const effectiveDue = manualDue ? new Date(manualDue).toISOString() : parsed.dueDate;
  const effectiveRecurrence = manualRecurrence || parsed.recurrence;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!input.trim()) {
      setErrorMsg('Write a task — e.g. "Ship landing page tomorrow 5pm !high #work ~30m"');
      return;
    }

    onAddTask({
      title: parsed.title,
      priority: effectivePriority,
      dueDate: effectiveDue,
      tags: parsed.tags,
      estimatedMinutes: parsed.estimatedMinutes,
      recurrence: effectiveRecurrence,
    });

    setInput('');
    setManualPriority('');
    setManualDue('');
    setManualRecurrence('');
    setErrorMsg('');
  };

  return (
    <form
      onSubmit={handleSubmit}
      style={{ overflow: 'visible' }}
      className="task-fume-card rounded-md p-2 transition-all focus-within:border-accent/60"
    >
      <div className="flex items-center gap-2">
        <input
          ref={inputRef}
          type="text"
          value={input}
          onChange={(e) => {
            setInput(e.target.value);
            if (errorMsg) setErrorMsg('');
          }}
          placeholder='Capture a task… try "Pitch tomorrow 4pm !high #work"'
          className="w-full bg-transparent px-2.5 py-2 text-base text-ink placeholder:text-muted/75 focus:outline-none sm:px-3 sm:text-[15px]"
        />

        <button
          type="button"
          onClick={() => setShowManual((v) => !v)}
          title="Schedule & priority options"
          aria-label="Toggle schedule and priority options"
          className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-md border transition ${
            showManual
              ? 'border-accent/50 bg-accent/20 text-accent-soft'
              : 'border-transparent text-muted hover:bg-elevated/80 hover:text-ink'
          }`}
        >
          <SlidersHorizontal className="h-4 w-4" />
        </button>

        <button
          type="submit"
          className="cta-primary inline-flex h-9 shrink-0 items-center gap-1.5 rounded-md px-3 text-xs font-semibold shadow-sm transition hover:opacity-90 active:scale-[0.98] sm:px-4"
        >
          <span>
            Add<span className="hidden sm:inline"> Task</span>
          </span>
          <CornerDownLeft className="hidden h-3.5 w-3.5 opacity-75 sm:inline" />
        </button>
      </div>

      {/* Live NLP Preview Chips — rounded-md */}
      {(parsed.hasTokens || manualPriority || manualDue || manualRecurrence) && input.trim() && (
        <div className="mx-2 mb-1.5 mt-1 flex flex-wrap items-center gap-1.5 border-t border-line/50 pt-2 text-[11px]">
          <span className="font-mono text-[10px] uppercase tracking-wider text-muted">
            Parsed
          </span>

          {effectiveDue && (
            <span className="inline-flex items-center gap-1 rounded-md border border-accent/35 bg-accent/15 px-2 py-0.5 font-mono text-ink">
              <Calendar className="h-3 w-3 text-accent-soft" />
              {formatDueLabel(effectiveDue)}
            </span>
          )}

          {effectivePriority !== 'medium' && (
            <span
              className={`inline-flex items-center gap-1 rounded-md border px-2 py-0.5 font-medium ${PRIORITIES[effectivePriority]?.badgeClass}`}
            >
              <Flag className="h-3 w-3" />
              {PRIORITIES[effectivePriority]?.label}
            </span>
          )}

          {parsed.estimatedMinutes && (
            <span className="inline-flex items-center gap-1 rounded-md border border-line bg-elevated/80 px-2 py-0.5 font-mono text-ink">
              <Clock className="h-3 w-3 text-muted" />
              {parsed.estimatedMinutes}m
            </span>
          )}

          {effectiveRecurrence !== 'none' && (
            <span className="inline-flex items-center gap-1 rounded-md border border-success/35 bg-success/10 px-2 py-0.5 font-medium text-success">
              <Repeat className="h-3 w-3" />
              {effectiveRecurrence}
            </span>
          )}

          {parsed.tags.map((tag) => (
            <span
              key={tag}
              className="inline-flex items-center gap-0.5 rounded-md border border-line bg-elevated/70 px-2 py-0.5 font-mono text-muted"
            >
              <Hash className="h-2.5 w-2.5" />
              {tag}
            </span>
          ))}
        </div>
      )}

      {/* Optional Manual Controls */}
      {showManual && (
        <div className="mx-2 mb-1.5 mt-2 grid grid-cols-1 gap-2.5 border-t border-line/50 pt-3 sm:grid-cols-3">
          <label className="flex flex-col gap-1 text-[11px] font-medium text-muted">
            <span>Due Date & Time</span>
            <input
              type="datetime-local"
              value={manualDue}
              onChange={(e) => setManualDue(e.target.value)}
              className="control-surface rounded-md px-2.5 py-1.5 font-mono text-xs"
            />
          </label>

          <div className="flex flex-col gap-1 text-[11px] font-medium text-muted">
            <span>Priority</span>
            <CustomSelect
              ariaLabel="Manual priority"
              value={manualPriority}
              onChange={setManualPriority}
              options={[
                { value: '', label: 'Auto (from text)' },
                ...Object.values(PRIORITIES).map((p) => ({ value: p.id, label: p.label })),
              ]}
            />
          </div>

          <div className="flex flex-col gap-1 text-[11px] font-medium text-muted">
            <span>Repeat</span>
            <CustomSelect
              ariaLabel="Manual recurrence"
              value={manualRecurrence}
              onChange={setManualRecurrence}
              options={[
                { value: '', label: 'Auto (from text)' },
                ...RECURRENCE_OPTIONS.map((opt) => ({ value: opt.id, label: opt.label })),
              ]}
              menuAlign="right"
            />
          </div>
        </div>
      )}

      {errorMsg && <p className="px-3 pb-1.5 pt-1 text-xs text-danger">{errorMsg}</p>}
    </form>
  );
}
