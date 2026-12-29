import { useEffect, useMemo, useState } from 'react';
import { formatCountdown } from '../../utils/dateFormat';

export default function LiveClockWidget({ tasks, onOpenFocus }) {
  const [now, setNow] = useState(() => new Date());
  const [use24Hour, setUse24Hour] = useState(false);

  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(id);
  }, []);

  const nextTask = useMemo(() => {
    const upcoming = tasks
      .filter((t) => !t.completed && t.dueDate && new Date(t.dueDate).getTime() >= now.getTime())
      .sort((a, b) => new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime());
    return upcoming[0] || null;
  }, [tasks, now]);

  const timeString = now.toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
    hour12: !use24Hour,
  });

  const seconds = String(now.getSeconds()).padStart(2, '0');

  return (
    <div className="hidden items-center gap-2.5 sm:flex">
      <button
        type="button"
        onClick={() => setUse24Hour((v) => !v)}
        title="Click to switch 12h / 24h"
        className="navbar-chip-3d flex items-baseline gap-1 rounded-md px-2 py-1 font-mono text-xs tabular-nums text-[var(--c-nav-ink)] sm:px-2.5"
      >
        <span className="font-semibold tracking-tight">{timeString}</span>
        <span className="hidden text-[10px] text-[var(--c-nav-muted)] sm:inline">:{seconds}</span>
      </button>

      {nextTask && (
        <button
          type="button"
          onClick={() => onOpenFocus(nextTask)}
          title={`Start Focus Mode for "${nextTask.title}"`}
          className="navbar-chip-3d hidden items-center gap-2 rounded-md px-2.5 py-1 text-[11px] text-[var(--c-nav-muted)] hover:text-[var(--c-nav-ink)] lg:inline-flex"
        >
          <span className="h-1.5 w-1.5 rounded-sm bg-[var(--c-nav-accent)]" />
          <span className="max-w-[140px] truncate font-medium text-[var(--c-nav-ink)]">
            {nextTask.title}
          </span>
          <span className="font-mono text-[10px] font-semibold text-[var(--c-nav-accent)]">
            {formatCountdown(nextTask.dueDate, now)}
          </span>
        </button>
      )}
    </div>
  );
}
