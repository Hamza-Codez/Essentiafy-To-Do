export const PRIORITIES = {
  urgent: {
    id: 'urgent',
    label: 'Urgent',
    weight: 4,
    barClass: 'bg-danger',
    badgeClass: 'bg-danger/12 text-danger border-danger/30',
    dotClass: 'bg-danger',
  },
  high: {
    id: 'high',
    label: 'High',
    weight: 3,
    barClass: 'bg-accent',
    badgeClass: 'bg-accent/15 text-accent-soft border-accent/30',
    dotClass: 'bg-accent',
  },
  medium: {
    id: 'medium',
    label: 'Medium',
    weight: 2,
    barClass: 'bg-muted/55',
    badgeClass: 'bg-elevated/80 text-muted border-line/80',
    dotClass: 'bg-muted',
  },
  low: {
    id: 'low',
    label: 'Low',
    weight: 1,
    barClass: 'bg-line',
    badgeClass: 'bg-transparent text-muted/85 border-line/70',
    dotClass: 'bg-muted/60',
  },
};

export const RECURRENCE_OPTIONS = [
  { id: 'none', label: 'No repeat' },
  { id: 'daily', label: 'Daily' },
  { id: 'weekly', label: 'Weekly' },
  { id: 'monthly', label: 'Monthly' },
];

export function generateId() {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `task_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
}

export function createTask(overrides = {}) {
  const now = new Date().toISOString();
  const completed = Boolean(overrides.completed);
  return {
    id: generateId(),
    title: '',
    notes: '',
    status: completed ? 'done' : overrides.status || 'todo',
    completed,
    priority: 'medium',
    tags: [],
    dueDate: null,
    estimatedMinutes: null,
    recurrence: 'none',
    subtasks: [],
    pomodorosCompleted: 0,
    focusMinutes: 0,
    snoozedUntil: null,
    notifiedAt: null,
    createdAt: now,
    completedAt: completed ? now : null,
    ...overrides,
  };
}

export function computeNextDueDate(dueDateIso, recurrence) {
  if (!dueDateIso || !recurrence || recurrence === 'none') return null;
  const date = new Date(dueDateIso);
  if (Number.isNaN(date.getTime())) return null;

  if (recurrence === 'daily') {
    date.setDate(date.getDate() + 1);
  } else if (recurrence === 'weekly') {
    date.setDate(date.getDate() + 7);
  } else if (recurrence === 'monthly') {
    date.setMonth(date.getMonth() + 1);
  }
  return date.toISOString();
}

export function createStarterTasks() {
  const now = new Date();
  const inFortyFiveMins = new Date(now.getTime() + 45 * 60 * 1000);
  const laterToday = new Date(now);
  laterToday.setHours(Math.min(22, now.getHours() + 3), 0, 0, 0);
  const tomorrowMorning = new Date(now);
  tomorrowMorning.setDate(tomorrowMorning.getDate() + 1);
  tomorrowMorning.setHours(9, 0, 0, 0);

  return [
    createTask({
      title: 'Review today’s top priorities & set daily focus',
      notes: 'Try clicking Focus Mode or adding a task with natural language like: "Submit report tomorrow 5pm !high #work ~30m"',
      priority: 'high',
      tags: ['planning', 'daily'],
      dueDate: inFortyFiveMins.toISOString(),
      estimatedMinutes: 15,
      subtasks: [
        { id: generateId(), title: 'Check upcoming reminders', done: false },
        { id: generateId(), title: 'Pick 1 deep-work task for Pomodoro', done: false },
      ],
    }),
    createTask({
      title: 'Deep work session on main project',
      notes: 'Use the Focus button to launch a 25-minute Pomodoro with Brown Noise or Soft Rain.',
      priority: 'medium',
      tags: ['work'],
      dueDate: laterToday.toISOString(),
      estimatedMinutes: 45,
    }),
    createTask({
      title: 'Prepare tomorrow’s schedule & sync to Google Calendar',
      notes: 'Click the Calendar icon on any task to add it directly to Google Calendar or export as .ics.',
      priority: 'low',
      tags: ['personal'],
      dueDate: tomorrowMorning.toISOString(),
      estimatedMinutes: 20,
      recurrence: 'daily',
    }),
  ];
}
