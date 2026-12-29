function formatGoogleDate(date) {
  return date.toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';
}

/**
 * Builds a zero-setup Google Calendar "Add Event" deep link for any task.
 */
export function buildGoogleCalendarUrl(task) {
  const start = task.dueDate ? new Date(task.dueDate) : new Date(Date.now() + 30 * 60 * 1000);
  const durationMinutes = task.estimatedMinutes || 30;
  const end = new Date(start.getTime() + durationMinutes * 60 * 1000);

  const detailsParts = [];
  if (task.notes) detailsParts.push(task.notes);
  if (task.priority) detailsParts.push(`Priority: ${task.priority.toUpperCase()}`);
  if (task.tags?.length) detailsParts.push(`Tags: ${task.tags.map((t) => `#${t}`).join(' ')}`);
  detailsParts.push('Synced from Essentiafy+');

  const params = new URLSearchParams({
    action: 'TEMPLATE',
    text: task.title || 'Essentiafy+ Task',
    dates: `${formatGoogleDate(start)}/${formatGoogleDate(end)}`,
    details: detailsParts.join('\n\n'),
  });

  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}
