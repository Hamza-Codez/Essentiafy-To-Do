import { describe, expect, it } from 'vitest';
import { createInitialState, taskReducer } from '../taskReducer';

describe('taskReducer', () => {
  it('adds, updates, deletes, and supports undo/redo', () => {
    let state = createInitialState([]);
    state = taskReducer(state, { type: 'ADD_TASK', payload: { title: 'Task A' } });
    expect(state.tasks).toHaveLength(1);
    expect(state.tasks[0].title).toBe('Task A');

    const id = state.tasks[0].id;
    state = taskReducer(state, { type: 'UPDATE_TASK', payload: { id, updates: { title: 'Task A+' } } });
    expect(state.tasks[0].title).toBe('Task A+');

    state = taskReducer(state, { type: 'UNDO' });
    expect(state.tasks[0].title).toBe('Task A');

    state = taskReducer(state, { type: 'REDO' });
    expect(state.tasks[0].title).toBe('Task A+');

    state = taskReducer(state, { type: 'DELETE_TASK', payload: id });
    expect(state.tasks).toHaveLength(0);
  });

  it('spawns next occurrence when completing a recurring task', () => {
    let state = createInitialState([]);
    state = taskReducer(state, {
      type: 'ADD_TASK',
      payload: {
        title: 'Daily Standup',
        dueDate: '2026-12-29T09:00:00.000Z',
        recurrence: 'daily',
      },
    });
    const id = state.tasks[0].id;
    state = taskReducer(state, { type: 'TOGGLE_COMPLETE', payload: id });

    expect(state.tasks).toHaveLength(2);
    const active = state.tasks.find((t) => !t.completed);
    const done = state.tasks.find((t) => t.completed);
    expect(done.id).toBe(id);
    expect(active.title).toBe('Daily Standup');
    expect(new Date(active.dueDate).getUTCDate()).toBe(30);
  });

  it('snoozes tasks and logs focus sessions', () => {
    let state = createInitialState([]);
    state = taskReducer(state, { type: 'ADD_TASK', payload: { title: 'Focus Task' } });
    const id = state.tasks[0].id;

    state = taskReducer(state, { type: 'SNOOZE_TASK', payload: { id, minutes: 15 } });
    expect(state.tasks[0].snoozedUntil).not.toBeNull();

    state = taskReducer(state, {
      type: 'LOG_FOCUS',
      payload: { id, minutes: 25, completedPomodoro: true },
    });
    expect(state.tasks[0].focusMinutes).toBe(25);
    expect(state.tasks[0].pomodorosCompleted).toBe(1);
  });
});
