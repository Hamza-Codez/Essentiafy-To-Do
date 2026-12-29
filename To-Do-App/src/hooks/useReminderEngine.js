import { useEffect, useMemo, useRef, useState } from 'react';
import { playChime } from '../utils/ambientAudio';
import { isDueToday, isOverdue } from '../utils/dateFormat';

export function useReminderEngine(tasks, dispatch) {
  const [now, setNow] = useState(() => new Date());
  const [bannerDismissed, setBannerDismissed] = useState(false);
  const [liveAlerts, setLiveAlerts] = useState([]);
  const [notificationPermission, setNotificationPermission] = useState(() =>
    typeof window !== 'undefined' && 'Notification' in window
      ? window.Notification.permission
      : 'unsupported'
  );
  const initialBriefingFiredRef = useRef(false);

  // Tick every 15 seconds for due-time reminders
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 15000);
    return () => clearInterval(id);
  }, []);

  const overdueTasks = useMemo(
    () =>
      tasks.filter((t) => {
        if (!isOverdue(t, now)) return false;
        if (t.snoozedUntil && new Date(t.snoozedUntil).getTime() > now.getTime()) return false;
        return true;
      }),
    [tasks, now]
  );

  const dueSoonTasks = useMemo(() => {
    const horizon = now.getTime() + 60 * 60 * 1000; // next 60 mins
    return tasks.filter((t) => {
      if (t.completed || !t.dueDate) return false;
      const ts = new Date(t.dueDate).getTime();
      return ts >= now.getTime() && ts <= horizon;
    });
  }, [tasks, now]);

  const dueTodayCount = useMemo(
    () => tasks.filter((t) => isDueToday(t, now)).length,
    [tasks, now]
  );

  // Fire an optional native Browser Notification summary on initial open if permission is already granted
  useEffect(() => {
    if (initialBriefingFiredRef.current) return;
    initialBriefingFiredRef.current = true;

    const urgentCount = overdueTasks.length + dueSoonTasks.length;
    if (
      urgentCount > 0 &&
      typeof window !== 'undefined' &&
      'Notification' in window &&
      window.Notification.permission === 'granted'
    ) {
      try {
        new window.Notification('Essentiafy+ Quick Briefing', {
          body: `You have ${overdueTasks.length} overdue and ${dueSoonTasks.length} due within the hour.`,
          icon: '/Images/favicon-96x96.png',
        });
      } catch {
        // Ignore if notification API throws in restricted contexts
      }
    }
  }, [overdueTasks.length, dueSoonTasks.length]);

  // Real-time trigger when a task's due time hits while the app is open
  useEffect(() => {
    const nowMs = now.getTime();
    tasks.forEach((task) => {
      if (task.completed || !task.dueDate || task.notifiedAt) return;
      const dueMs = new Date(task.dueDate).getTime();
      const snoozeMs = task.snoozedUntil ? new Date(task.snoozedUntil).getTime() : 0;
      if (snoozeMs > nowMs) return;

      // Trigger if due within the last 2 minutes and up to now
      if (dueMs <= nowMs && nowMs - dueMs <= 2 * 60 * 1000) {
        dispatch({ type: 'MARK_NOTIFIED', payload: { id: task.id } });
        playChime();
        setLiveAlerts((prev) =>
          prev.some((a) => a.id === task.id) ? prev : [task, ...prev].slice(0, 3)
        );

        if (
          typeof window !== 'undefined' &&
          'Notification' in window &&
          window.Notification.permission === 'granted'
        ) {
          try {
            new window.Notification(`Reminder: ${task.title}`, {
              body: task.notes || 'Scheduled task is due now in Essentiafy+.',
              icon: '/Images/favicon-96x96.png',
            });
          } catch {
            // ignore
          }
        }
      }
    });
  }, [tasks, now, dispatch]);

  const requestNotificationPermission = async () => {
    if (typeof window === 'undefined' || !('Notification' in window)) return;
    try {
      const result = await window.Notification.requestPermission();
      setNotificationPermission(result);
    } catch {
      // ignore
    }
  };

  const dismissLiveAlert = (id) => {
    setLiveAlerts((prev) => prev.filter((item) => item.id !== id));
  };

  return {
    overdueTasks,
    dueSoonTasks,
    dueTodayCount,
    bannerDismissed,
    setBannerDismissed,
    liveAlerts,
    dismissLiveAlert,
    notificationPermission,
    requestNotificationPermission,
  };
}
