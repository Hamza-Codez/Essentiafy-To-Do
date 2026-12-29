import { computeNextDueDate, createTask, generateId } from '../types/taskSchema';

export const STORAGE_KEY = 'essentiafy_v2_state';
const MAX_HISTORY = 40;

export function createInitialState(tasks = []) {
  return {
    tasks,
    past: [],
    future: [],
  };
}

function pushHistory(state, nextTasks) {
  const past = [...state.past, state.tasks].slice(-MAX_HISTORY);
  return {
    tasks: nextTasks,
    past,
    future: [],
  };
}

export function taskReducer(state, action) {
  switch (action.type) {
    case 'ADD_TASK': {
      const task = createTask(action.payload);
      return pushHistory(state, [task, ...state.tasks]);
    }

    case 'UPDATE_TASK': {
      const { id, updates } = action.payload;
      const nextTasks = state.tasks.map((t) => {
        if (t.id !== id) return t;
        const merged = { ...t, ...updates };
        if (typeof updates.completed === 'boolean') {
          merged.status = updates.completed ? 'done' : merged.status === 'done' ? 'todo' : merged.status;
          merged.completedAt = updates.completed ? new Date().toISOString() : null;
        }
        return merged;
      });
      return pushHistory(state, nextTasks);
    }

    case 'DELETE_TASK': {
      const nextTasks = state.tasks.filter((t) => t.id !== action.payload);
      return pushHistory(state, nextTasks);
    }

    case 'TOGGLE_COMPLETE': {
      const id = action.payload;
      const target = state.tasks.find((t) => t.id === id);
      if (!target) return state;

      const nowCompleted = !target.completed;
      const nowIso = new Date().toISOString();
      let nextTasks = state.tasks.map((t) =>
        t.id === id
          ? {
              ...t,
              completed: nowCompleted,
              status: nowCompleted ? 'done' : 'todo',
              completedAt: nowCompleted ? nowIso : null,
            }
          : t
      );

      // Auto-spawn next recurring occurrence when marking complete
      if (nowCompleted && target.recurrence && target.recurrence !== 'none') {
        const nextDue = computeNextDueDate(target.dueDate || nowIso, target.recurrence);
        const nextOccurrence = createTask({
          title: target.title,
          notes: target.notes,
          priority: target.priority,
          tags: [...target.tags],
          dueDate: nextDue,
          estimatedMinutes: target.estimatedMinutes,
          recurrence: target.recurrence,
          subtasks: target.subtasks.map((st) => ({
            id: generateId(),
            title: st.title,
            done: false,
          })),
        });
        nextTasks = [nextOccurrence, ...nextTasks];
      }

      return pushHistory(state, nextTasks);
    }

    case 'MOVE_TASK': {
      const { id, direction } = action.payload;
      const index = state.tasks.findIndex((t) => t.id === id);
      if (index === -1) return state;
      const targetIndex = direction === 'up' ? index - 1 : index + 1;
      if (targetIndex < 0 || targetIndex >= state.tasks.length) return state;

      const nextTasks = [...state.tasks];
      [nextTasks[index], nextTasks[targetIndex]] = [nextTasks[targetIndex], nextTasks[index]];
      return pushHistory(state, nextTasks);
    }

    case 'REORDER_TASK': {
      const { sourceId, targetId } = action.payload;
      if (!sourceId || !targetId || sourceId === targetId) return state;
      const sourceIndex = state.tasks.findIndex((t) => t.id === sourceId);
      const targetIndex = state.tasks.findIndex((t) => t.id === targetId);
      if (sourceIndex === -1 || targetIndex === -1) return state;

      const nextTasks = [...state.tasks];
      const [moved] = nextTasks.splice(sourceIndex, 1);
      nextTasks.splice(targetIndex, 0, moved);
      return pushHistory(state, nextTasks);
    }

    case 'ADD_SUBTASK': {
      const { taskId, title } = action.payload;
      if (!title?.trim()) return state;
      const nextTasks = state.tasks.map((t) =>
        t.id === taskId
          ? {
              ...t,
              subtasks: [...t.subtasks, { id: generateId(), title: title.trim(), done: false }],
            }
          : t
      );
      return pushHistory(state, nextTasks);
    }

    case 'TOGGLE_SUBTASK': {
      const { taskId, subtaskId } = action.payload;
      const nextTasks = state.tasks.map((t) =>
        t.id === taskId
          ? {
              ...t,
              subtasks: t.subtasks.map((st) =>
                st.id === subtaskId ? { ...st, done: !st.done } : st
              ),
            }
          : t
      );
      return pushHistory(state, nextTasks);
    }

    case 'DELETE_SUBTASK': {
      const { taskId, subtaskId } = action.payload;
      const nextTasks = state.tasks.map((t) =>
        t.id === taskId
          ? { ...t, subtasks: t.subtasks.filter((st) => st.id !== subtaskId) }
          : t
      );
      return pushHistory(state, nextTasks);
    }

    case 'SNOOZE_TASK': {
      const { id, minutes, tomorrow } = action.payload;
      const nextTime = new Date();
      if (tomorrow) {
        nextTime.setDate(nextTime.getDate() + 1);
        nextTime.setHours(9, 0, 0, 0);
      } else {
        nextTime.setMinutes(nextTime.getMinutes() + (minutes || 15));
      }
      const iso = nextTime.toISOString();
      const nextTasks = state.tasks.map((t) =>
        t.id === id ? { ...t, dueDate: iso, snoozedUntil: iso, notifiedAt: null } : t
      );
      return pushHistory(state, nextTasks);
    }

    case 'MARK_NOTIFIED': {
      const { id, notifiedAt } = action.payload;
      // Non-undoable metadata update
      return {
        ...state,
        tasks: state.tasks.map((t) =>
          t.id === id ? { ...t, notifiedAt: notifiedAt || new Date().toISOString() } : t
        ),
      };
    }

    case 'LOG_FOCUS': {
      const { id, minutes, completedPomodoro } = action.payload;
      const nextTasks = state.tasks.map((t) =>
        t.id === id
          ? {
              ...t,
              focusMinutes: (t.focusMinutes || 0) + (minutes || 0),
              pomodorosCompleted: (t.pomodorosCompleted || 0) + (completedPomodoro ? 1 : 0),
            }
          : t
      );
      return pushHistory(state, nextTasks);
    }

    case 'CLEAR_COMPLETED': {
      const nextTasks = state.tasks.filter((t) => !t.completed);
      if (nextTasks.length === state.tasks.length) return state;
      return pushHistory(state, nextTasks);
    }

    case 'IMPORT_TASKS': {
      const incoming = Array.isArray(action.payload) ? action.payload : [];
      const sanitized = incoming
        .filter((item) => item && typeof item.title === 'string' && item.title.trim())
        .map((item) => createTask(item));
      if (sanitized.length === 0) return state;
      return pushHistory(state, sanitized);
    }

    case 'UNDO': {
      if (state.past.length === 0) return state;
      const previous = state.past[state.past.length - 1];
      return {
        tasks: previous,
        past: state.past.slice(0, -1),
        future: [state.tasks, ...state.future].slice(0, MAX_HISTORY),
      };
    }

    case 'REDO': {
      if (state.future.length === 0) return state;
      const next = state.future[0];
      return {
        tasks: next,
        past: [...state.past, state.tasks].slice(-MAX_HISTORY),
        future: state.future.slice(1),
      };
    }

    default:
      return state;
  }
}
