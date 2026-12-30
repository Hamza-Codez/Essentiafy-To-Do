import { createContext, useContext, useEffect, useMemo, useReducer } from 'react';
import { createStarterTasks, createTask } from '../types/taskSchema';
import { createInitialState, STORAGE_KEY, taskReducer } from './taskReducer';

const TaskContext = createContext(null);

function loadPersistedTasks() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return createStarterTasks();
    const parsed = JSON.parse(raw);
    if (parsed && Array.isArray(parsed.tasks)) {
      return parsed.tasks.map((t) => createTask(t));
    }
    return createStarterTasks();
  } catch {
    return createStarterTasks();
  }
}

export function TaskProvider({ children }) {
  const [state, dispatch] = useReducer(taskReducer, null, () =>
    createInitialState(loadPersistedTasks())
  );

  useEffect(() => {
    try {
      window.localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ version: 2, tasks: state.tasks })
      );
    } catch {
      // Ignore storage quota or private-mode errors
    }
  }, [state.tasks]);

  // Global Ctrl+Z / Ctrl+Shift+Z / Ctrl+Y keyboard shortcuts
  useEffect(() => {
    function handleKeyDown(e) {
      const target = e.target;
      const isEditing =
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.isContentEditable);
      if (isEditing) return;

      const mod = e.ctrlKey || e.metaKey;
      if (mod && e.key.toLowerCase() === 'z' && !e.shiftKey) {
        e.preventDefault();
        dispatch({ type: 'UNDO' });
      } else if (
        (mod && e.key.toLowerCase() === 'z' && e.shiftKey) ||
        (mod && e.key.toLowerCase() === 'y')
      ) {
        e.preventDefault();
        dispatch({ type: 'REDO' });
      }
    }
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const value = useMemo(
    () => ({
      tasks: state.tasks,
      canUndo: state.past.length > 0,
      canRedo: state.future.length > 0,
      dispatch,
    }),
    [state.tasks, state.past.length, state.future.length]
  );

  return <TaskContext.Provider value={value}>{children}</TaskContext.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export function useTasks() {
  const ctx = useContext(TaskContext);
  if (!ctx) throw new Error('useTasks must be used inside TaskProvider');
  return ctx;
}
