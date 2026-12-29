import { describe, expect, it } from 'vitest';
import { buildGoogleCalendarUrl } from '../googleCalendar';
import { buildIcsContent } from '../icsCalendar';

describe('Calendar utilities', () => {
  const sampleTask = {
    id: 'task-123',
    title: 'Team Sync',
    notes: 'Discuss Sprint 1',
    priority: 'high',
    tags: ['work'],
    dueDate: '2026-12-30T15:00:00.000Z',
    estimatedMinutes: 30,
    recurrence: 'weekly',
  };

  it('builds a valid Google Calendar template URL', () => {
    const url = buildGoogleCalendarUrl(sampleTask);
    expect(url).toContain('https://calendar.google.com/calendar/render?');
    expect(url).toContain('action=TEMPLATE');
    expect(url).toContain('text=Team+Sync');
    expect(url).toContain('20261230T150000Z%2F20261230T153000Z');
  });

  it('generates RFC 5545 .ics calendar content with RRULE', () => {
    const ics = buildIcsContent([sampleTask]);
    expect(ics).toContain('BEGIN:VCALENDAR');
    expect(ics).toContain('BEGIN:VEVENT');
    expect(ics).toContain('UID:task-123@essentiafy.app');
    expect(ics).toContain('SUMMARY:Team Sync');
    expect(ics).toContain('RRULE:FREQ=WEEKLY');
    expect(ics).toContain('END:VCALENDAR');
  });
});
