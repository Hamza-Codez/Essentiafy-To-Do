function escapeIcsText(str = '') {
  return String(str)
    .replace(/\\/g, '\\\\')
    .replace(/\n/g, '\\n')
    .replace(/,/g, '\\,')
    .replace(/;/g, '\\;');
}

function formatIcsUtc(date) {
  return date.toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';
}

/**
 * Builds RFC 5545 compliant .ics calendar content for one or more tasks.
 */
export function buildIcsContent(tasks) {
  const list = Array.isArray(tasks) ? tasks : [tasks];
  const nowStamp = formatIcsUtc(new Date());

  const events = list
    .filter((t) => t && t.title)
    .map((task) => {
      const start = task.dueDate ? new Date(task.dueDate) : new Date(Date.now() + 60 * 60 * 1000);
      const durationMs = (task.estimatedMinutes || 30) * 60 * 1000;
      const end = new Date(start.getTime() + durationMs);

      const lines = [
        'BEGIN:VEVENT',
        `UID:${escapeIcsText(task.id)}@essentiafy.app`,
        `DTSTAMP:${nowStamp}`,
        `DTSTART:${formatIcsUtc(start)}`,
        `DTEND:${formatIcsUtc(end)}`,
        `SUMMARY:${escapeIcsText(task.title)}`,
      ];

      if (task.notes) {
        lines.push(`DESCRIPTION:${escapeIcsText(task.notes)}`);
      }
      if (task.recurrence && task.recurrence !== 'none') {
        lines.push(`RRULE:FREQ=${task.recurrence.toUpperCase()}`);
      }
      lines.push('END:VEVENT');
      return lines.join('\r\n');
    });

  return [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Essentiafy+//Smart Productivity//EN',
    'CALSCALE:GREGORIAN',
    ...events,
    'END:VCALENDAR',
  ].join('\r\n');
}

export function downloadIcsFile(tasks, filename = 'essentiafy-schedule.ics') {
  const content = buildIcsContent(tasks);
  const blob = new Blob([content], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
