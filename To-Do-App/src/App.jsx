import { useEffect, useMemo, useRef, useState } from 'react';
import { BellRing, Check, Clock, Plus, Timer, X } from 'lucide-react';
import { TaskProvider, useTasks } from './context/TaskContext';
import { ThemeProvider } from './context/ThemeContext';
import { PRIORITIES } from './types/taskSchema';
import { isDueToday, isOverdue } from './utils/dateFormat';
import { useReminderEngine } from './hooks/useReminderEngine';
import { useLiquid3D } from './hooks/useLiquid3D';
import Header from './components/Layout/Header';
import Footer from './components/Layout/Footer';
import OnOpenReminderBanner from './components/Reminders/OnOpenReminderBanner';
import SmartQuickAdd from './components/QuickAdd/SmartQuickAdd';
import FilterBar from './components/Tasks/FilterBar';
import TaskItem from './components/Tasks/TaskItem';
import TaskDetailDrawer from './components/Tasks/TaskDetailDrawer';
import FocusOverlay from './components/FocusMode/FocusOverlay';

function MetricGlassCard({ label, value, subtext, extraClass = '' }) {
  const liquid3D = useLiquid3D(5);
  return (
    <div
      ref={liquid3D.ref}
      onMouseMove={liquid3D.onMouseMove}
      onMouseLeave={liquid3D.onMouseLeave}
      className={`liquid-card liquid-hero-boom rounded-md px-3 py-3 sm:px-5 sm:py-4 ${extraClass}`}
    >
      <p className="truncate text-[10px] font-medium text-muted sm:text-xs">{label}</p>
      <p className="mt-1 font-mono text-xl font-semibold tracking-tight text-ink sm:mt-2 sm:text-3xl">
        {value}
      </p>
      <p className="mt-0.5 truncate text-[10px] text-muted sm:mt-1 sm:text-[11px]">{subtext}</p>
    </div>
  );
}

function Workspace() {
  const { tasks, canUndo, canRedo, dispatch } = useTasks();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [priorityFilter, setPriorityFilter] = useState('all');
  const [tagFilter, setTagFilter] = useState('');
  const [sortBy, setSortBy] = useState('manual');
  const [viewMode, setViewMode] = useState(() => {
    try {
      const saved = window.localStorage.getItem('essentiafy_view_mode');
      return saved === 'list' ? 'list' : 'grid';
    } catch {
      return 'grid';
    }
  });
  const [editingTaskId, setEditingTaskId] = useState(null);

  useEffect(() => {
    try {
      window.localStorage.setItem('essentiafy_view_mode', viewMode);
    } catch {
      // ignore
    }
  }, [viewMode]);
  const [focusState, setFocusState] = useState({ open: false, taskId: null });
  const dragSourceRef = useRef(null);
  const quickAddInputRef = useRef(null);

  const {
    overdueTasks,
    dueSoonTasks,
    bannerDismissed,
    setBannerDismissed,
    liveAlerts,
    dismissLiveAlert,
    notificationPermission,
    requestNotificationPermission,
  } = useReminderEngine(tasks, dispatch);

  const availableTags = useMemo(() => {
    const set = new Set();
    tasks.forEach((t) => t.tags?.forEach((tag) => set.add(tag)));
    return Array.from(set).sort();
  }, [tasks]);

  const counts = useMemo(() => {
    const now = new Date();
    const totalFocus = tasks.reduce((sum, t) => sum + (t.focusMinutes || 0), 0);
    return {
      all: tasks.length,
      active: tasks.filter((t) => !t.completed).length,
      today: tasks.filter((t) => isDueToday(t, now)).length,
      overdue: tasks.filter((t) => isOverdue(t, now)).length,
      completed: tasks.filter((t) => t.completed).length,
      focusMinutes: totalFocus,
    };
  }, [tasks]);

  const completionPct =
    counts.all > 0 ? Math.round((counts.completed / counts.all) * 100) : 0;

  const filteredTasks = useMemo(() => {
    const now = new Date();
    const q = search.trim().toLowerCase();

    const list = tasks.filter((t) => {
      if (statusFilter === 'active' && t.completed) return false;
      if (statusFilter === 'completed' && !t.completed) return false;
      if (statusFilter === 'today' && !isDueToday(t, now)) return false;
      if (statusFilter === 'overdue' && !isOverdue(t, now)) return false;
      if (priorityFilter !== 'all' && t.priority !== priorityFilter) return false;
      if (tagFilter && !t.tags.includes(tagFilter)) return false;

      if (q) {
        const hay =
          `${t.title} ${t.notes || ''} ${t.tags.map((x) => `#${x}`).join(' ')}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    if (sortBy === 'priority') {
      return [...list].sort(
        (a, b) => (PRIORITIES[b.priority]?.weight || 0) - (PRIORITIES[a.priority]?.weight || 0)
      );
    }
    if (sortBy === 'dueDate') {
      return [...list].sort((a, b) => {
        if (!a.dueDate && !b.dueDate) return 0;
        if (!a.dueDate) return 1;
        if (!b.dueDate) return -1;
        return new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime();
      });
    }
    if (sortBy === 'createdAt') {
      return [...list].sort(
        (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      );
    }
    return list;
  }, [tasks, search, statusFilter, priorityFilter, tagFilter, sortBy]);

  const editingTask = useMemo(
    () => tasks.find((t) => t.id === editingTaskId) || null,
    [tasks, editingTaskId]
  );

  const focusTask = useMemo(
    () => tasks.find((t) => t.id === focusState.taskId) || null,
    [tasks, focusState.taskId]
  );

  const canManualReorder =
    sortBy === 'manual' &&
    statusFilter === 'all' &&
    priorityFilter === 'all' &&
    !tagFilter &&
    !search.trim();

  const handleOpenFocus = (task) => {
    setFocusState({ open: true, taskId: task?.id || null });
  };

  const todayDisplay = new Date().toLocaleDateString([], {
    weekday: 'long',
    month: 'short',
    day: 'numeric',
  });

  return (
    <div id="top" className="relative flex min-h-screen flex-col overflow-x-clip">
      <Header
        tasks={tasks}
        canUndo={canUndo}
        canRedo={canRedo}
        onUndo={() => dispatch({ type: 'UNDO' })}
        onRedo={() => dispatch({ type: 'REDO' })}
        onImportTasks={(imported) => dispatch({ type: 'IMPORT_TASKS', payload: imported })}
        onOpenFocus={handleOpenFocus}
        notificationPermission={notificationPermission}
        onRequestNotifications={requestNotificationPermission}
      />

      {/* Enclaved Deep Dense 3D Hero + 3 Liquid Glass Cards Frame (rounded-4xl / 2rem) */}
      <div className="mx-auto w-full max-w-5xl px-3 pt-6 sm:px-6 sm:pt-12">
        <div className="hero-enclave-wrap">
          <div className="hero-top-fume" aria-hidden="true" />
          <section className="hero-enclave rounded-[2rem] px-3.5 pb-5 pt-8 sm:px-8 sm:pb-8 sm:pt-14">
            <div className="horizon-dome top-[225px] sm:top-[56%]" aria-hidden="true" />

          <div className="relative z-10 mx-auto max-w-3xl text-center">
            <div className="liquid-bar inline-flex items-center gap-2 rounded-md px-3 py-1 font-mono text-[11px] font-medium text-ink">
              <span className="h-1.5 w-1.5 rounded-sm bg-accent" />
              <span>{todayDisplay}</span>
            </div>

            <h1 className="mt-5 text-3xl font-semibold tracking-tight text-ink sm:text-5xl">
              Turn Daily Chaos Into
              <br />
              Focused Execution
            </h1>

            <p className="mx-auto mt-3 max-w-lg text-xs leading-relaxed text-muted sm:text-sm">
              Natural-language capture, instant due reminders, Pomodoro soundscapes, and Google
              Calendar sync — all running privately offline.
            </p>

            <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => quickAddInputRef.current?.focus()}
                className="cta-primary inline-flex items-center gap-1.5 rounded-md px-5 py-2.5 text-xs font-semibold shadow-lg transition hover:opacity-90 active:scale-[0.98]"
              >
                <Plus className="h-3.5 w-3.5" />
                New Task
              </button>
              <button
                type="button"
                onClick={() => handleOpenFocus(tasks.find((t) => !t.completed) || null)}
                className="liquid-btn-rim inline-flex items-center gap-1.5 rounded-md px-5 py-2.5 text-xs font-medium text-white"
              >
                <Timer className="h-3.5 w-3.5 text-[#F5A3C7]" />
                Start Focus Session
              </button>
            </div>
          </div>

          {/* Signature 3-Card 3D Liquid Glass Metrics Strip inside the Enclave */}
          <div
            aria-label="Workspace overview"
            className="relative z-10 mt-7 grid grid-cols-3 gap-2 sm:mt-10 sm:gap-4"
          >
            <MetricGlassCard
              label="Completion Rate"
              value={`${completionPct}%`}
              subtext={`${counts.completed} of ${counts.all} tasks completed`}
              extraClass="liquid-card-mould-left"
            />
            <MetricGlassCard
              label="Active Queue"
              value={counts.active}
              subtext={
                <>
                  {counts.today} due today
                  {counts.overdue > 0 && (
                    <span className="text-danger"> · {counts.overdue} overdue</span>
                  )}
                </>
              }
            />
            <MetricGlassCard
              label="Deep Focus"
              value={`${counts.focusMinutes}m`}
              subtext="Logged across Pomodoro sessions"
              extraClass="liquid-card-mould-right"
            />
          </div>
        </section>
        </div>
      </div>

      {/* Pure Black Body Wall for Workspace Content */}
      <main className="relative z-10 mx-auto w-full max-w-5xl flex-1 space-y-6 px-4 pb-10 pt-8 sm:px-6">

        {/* On-Open Quick Reminder Briefing */}
        <OnOpenReminderBanner
          overdueTasks={overdueTasks}
          dueSoonTasks={dueSoonTasks}
          dismissed={bannerDismissed}
          onDismiss={() => setBannerDismissed(true)}
          onComplete={(id) => dispatch({ type: 'TOGGLE_COMPLETE', payload: id })}
          onSnooze={(id, opts) => dispatch({ type: 'SNOOZE_TASK', payload: { id, ...opts } })}
          onStartFocus={handleOpenFocus}
        />

        {/* Liquid Glass Natural Language Quick-Add */}
        <SmartQuickAdd
          inputRef={quickAddInputRef}
          onAddTask={(payload) => dispatch({ type: 'ADD_TASK', payload })}
        />

        {/* Sharp Filter & Search Controls */}
        <FilterBar
          search={search}
          onSearchChange={setSearch}
          statusFilter={statusFilter}
          onStatusChange={setStatusFilter}
          priorityFilter={priorityFilter}
          onPriorityChange={setPriorityFilter}
          tagFilter={tagFilter}
          onTagChange={setTagFilter}
          sortBy={sortBy}
          onSortChange={setSortBy}
          viewMode={viewMode}
          onViewModeChange={setViewMode}
          availableTags={availableTags}
          counts={counts}
          onClearCompleted={() => dispatch({ type: 'CLEAR_COMPLETED' })}
        />

        {/* Liquid Glass Task List */}
        {filteredTasks.length === 0 ? (
          <div className="liquid-card-subtle rounded-md px-6 py-14 text-center">
            <p className="text-lg font-semibold tracking-tight text-ink">
              {tasks.length === 0 ? 'Your workspace is clear.' : 'No tasks match this filter.'}
            </p>
            <p className="mx-auto mt-1.5 max-w-sm text-xs text-muted">
              {tasks.length === 0
                ? 'Type a task above — try "Morning run tomorrow 7am !high #health ~30m".'
                : 'Adjust your status tab, priority, or search query.'}
            </p>
          </div>
        ) : (
          <ul
            className={
              viewMode === 'grid'
                ? 'grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3'
                : 'space-y-2.5'
            }
          >
            {filteredTasks.map((task, idx) => (
              <TaskItem
                key={task.id}
                task={task}
                viewMode={viewMode}
                isFirst={idx === 0}
                isLast={idx === filteredTasks.length - 1}
                canManualReorder={canManualReorder}
                onToggleComplete={(id) => dispatch({ type: 'TOGGLE_COMPLETE', payload: id })}
                onMove={(id, direction) =>
                  dispatch({ type: 'MOVE_TASK', payload: { id, direction } })
                }
                onEdit={(t) => setEditingTaskId(t.id)}
                onDelete={(id) => dispatch({ type: 'DELETE_TASK', payload: id })}
                onStartFocus={handleOpenFocus}
                onDragStart={(id) => {
                  dragSourceRef.current = id;
                }}
                onDrop={(targetId) => {
                  if (dragSourceRef.current && dragSourceRef.current !== targetId) {
                    dispatch({
                      type: 'REORDER_TASK',
                      payload: { sourceId: dragSourceRef.current, targetId },
                    });
                  }
                  dragSourceRef.current = null;
                }}
              />
            ))}
          </ul>
        )}
      </main>

      <Footer />

      {/* Live Due-Now Toast Stack */}
      {liveAlerts.length > 0 && (
        <div className="fixed bottom-4 left-4 right-4 z-50 flex flex-col gap-2 sm:bottom-5 sm:left-auto sm:right-5 sm:w-80">
          {liveAlerts.map((alert) => (
            <div key={alert.id} className="liquid-card rounded-md p-4">
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-1.5 font-mono text-[11px] font-semibold uppercase tracking-wider text-accent-soft">
                  <BellRing className="h-3.5 w-3.5" />
                  <span>Due Now</span>
                </div>
                <button
                  type="button"
                  onClick={() => dismissLiveAlert(alert.id)}
                  className="text-muted hover:text-ink"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
              <p className="mt-1.5 text-sm font-medium text-ink">{alert.title}</p>
              <div className="mt-3 flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    dispatch({ type: 'TOGGLE_COMPLETE', payload: alert.id });
                    dismissLiveAlert(alert.id);
                  }}
                  className="inline-flex items-center gap-1 rounded-md bg-cta-bg px-3 py-1 text-[11px] font-semibold text-cta-fg"
                >
                  <Check className="h-3 w-3" />
                  Done
                </button>
                <button
                  type="button"
                  onClick={() => {
                    dispatch({ type: 'SNOOZE_TASK', payload: { id: alert.id, minutes: 15 } });
                    dismissLiveAlert(alert.id);
                  }}
                  className="inline-flex items-center gap-1 rounded-md border border-line px-3 py-1 font-mono text-[11px] text-muted hover:text-ink"
                >
                  <Clock className="h-3 w-3" />
                  +15m
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Task Inspector Drawer */}
      <TaskDetailDrawer
        task={editingTask}
        onClose={() => setEditingTaskId(null)}
        onUpdate={(id, updates) => dispatch({ type: 'UPDATE_TASK', payload: { id, updates } })}
        onAddSubtask={(taskId, title) =>
          dispatch({ type: 'ADD_SUBTASK', payload: { taskId, title } })
        }
        onToggleSubtask={(taskId, subtaskId) =>
          dispatch({ type: 'TOGGLE_SUBTASK', payload: { taskId, subtaskId } })
        }
        onDeleteSubtask={(taskId, subtaskId) =>
          dispatch({ type: 'DELETE_SUBTASK', payload: { taskId, subtaskId } })
        }
        onDeleteTask={(id) => dispatch({ type: 'DELETE_TASK', payload: id })}
      />

      {/* Focus Room Overlay */}
      {focusState.open && (
        <FocusOverlay
          task={focusTask}
          onClose={() => setFocusState({ open: false, taskId: null })}
          onLogFocus={(id, minutes, completedPomodoro) =>
            dispatch({ type: 'LOG_FOCUS', payload: { id, minutes, completedPomodoro } })
          }
          onToggleSubtask={(taskId, subtaskId) =>
            dispatch({ type: 'TOGGLE_SUBTASK', payload: { taskId, subtaskId } })
          }
          onCompleteTask={(id) => dispatch({ type: 'TOGGLE_COMPLETE', payload: id })}
        />
      )}
    </div>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <TaskProvider>
        <Workspace />
      </TaskProvider>
    </ThemeProvider>
  );
}
