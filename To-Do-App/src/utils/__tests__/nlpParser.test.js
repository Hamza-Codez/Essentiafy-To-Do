import { describe, expect, it } from 'vitest';
import { parseNaturalTask } from '../nlpParser';

describe('parseNaturalTask', () => {
  const ref = new Date('2026-12-29T10:00:00.000Z');

  it('extracts priority, tags, duration, recurrence, and date/time', () => {
    const res = parseNaturalTask('Submit report tomorrow 5pm !high #work #q4 ~45m every week', ref);
    expect(res.title).toBe('Submit report');
    expect(res.priority).toBe('high');
    expect(res.tags).toEqual(['work', 'q4']);
    expect(res.estimatedMinutes).toBe(45);
    expect(res.recurrence).toBe('weekly');
    expect(res.dueDate).not.toBeNull();
    expect(res.hasTokens).toBe(true);

    const parsedDate = new Date(res.dueDate);
    expect(parsedDate.getHours()).toBe(17);
    expect(parsedDate.getMinutes()).toBe(0);
  });

  it('parses hours duration like ~1.5h into minutes', () => {
    const res = parseNaturalTask('Deep work ~1.5h !urgent', ref);
    expect(res.title).toBe('Deep work');
    expect(res.estimatedMinutes).toBe(90);
    expect(res.priority).toBe('urgent');
  });

  it('handles plain text with no special tokens', () => {
    const res = parseNaturalTask('Buy groceries', ref);
    expect(res.title).toBe('Buy groceries');
    expect(res.priority).toBe('medium');
    expect(res.dueDate).toBeNull();
    expect(res.tags).toEqual([]);
    expect(res.hasTokens).toBe(false);
  });
});
