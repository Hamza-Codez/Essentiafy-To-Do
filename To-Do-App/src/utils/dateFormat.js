export function isSameLocalDay(a, b) {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

export function isOverdue(task, now = new Date()) {
  if (!task.dueDate || task.completed) return false;
  return new Date(task.dueDate).getTime() < now.getTime();
}

export function isDueToday(task, now = new Date()) {
  if (!task.dueDate || task.completed) return false;
  return isSameLocalDay(new Date(task.dueDate), now);
}

export function formatDueLabel(iso, now = new Date()) {
  if (!iso) return '';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '';

  const tomorrow = new Date(now);
  tomorrow.setDate(tomorrow.getDate() + 1);
  const yesterday = new Date(now);
  yesterday.setDate(yesterday.getDate() - 1);

  const timeStr = date.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });

  if (isSameLocalDay(date, now)) return `Today, ${timeStr}`;
  if (isSameLocalDay(date, tomorrow)) return `Tomorrow, ${timeStr}`;
  if (isSameLocalDay(date, yesterday)) return `Yesterday, ${timeStr}`;

  const dateStr = date.toLocaleDateString([], { month: 'short', day: 'numeric' });
  return `${dateStr}, ${timeStr}`;
}

export function formatCountdown(targetIso, now = new Date()) {
  const diffMs = new Date(targetIso).getTime() - now.getTime();
  if (diffMs <= 0) return 'due now';

  const totalMins = Math.ceil(diffMs / 60000);
  if (totalMins < 60) return `in ${totalMins}m`;

  const hours = Math.floor(totalMins / 60);
  const mins = totalMins % 60;
  if (hours < 24) return mins > 0 ? `in ${hours}h ${mins}m` : `in ${hours}h`;

  const days = Math.floor(hours / 24);
  return `in ${days}d`;
}

export function toDateTimeLocalValue(iso) {
  if (!iso) return '';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  const pad = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}
