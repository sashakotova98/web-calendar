import { describe, expect, it } from 'vitest';
import { layoutDayEvents } from './layoutEvents';
import type { CalendarEvent } from '../model/types';

function makeEvent(id: string, startTime: string, endTime: string): CalendarEvent {
  return {
    id,
    userId: 'user-1',
    calendarId: 'cal-1',
    title: `Event ${id}`,
    date: '2026-12-25',
    startTime,
    endTime,
    isAllDay: false,
    repeat: 'none',
    createdAt: '2026-12-25T00:00:00.000Z',
  };
}

describe('layoutDayEvents', () => {
  it('gives full width to non-overlapping events', () => {
    const events = [
      makeEvent('1', '09:00', '10:00'),
      makeEvent('2', '12:00', '13:00'),
    ];

    const positioned = layoutDayEvents(events);

    expect(positioned[0]).toMatchObject({ leftPercent: 0, widthPercent: 100 });
    expect(positioned[1]).toMatchObject({ leftPercent: 0, widthPercent: 100 });
  });

  it('places two events with the same time side by side', () => {
    const events = [
      makeEvent('1', '09:00', '10:00'),
      makeEvent('2', '09:00', '10:00'),
    ];

    const positioned = layoutDayEvents(events);

    expect(positioned[0]).toMatchObject({ leftPercent: 0, widthPercent: 50 });
    expect(positioned[1]).toMatchObject({ leftPercent: 50, widthPercent: 50 });
  });

  it('splits width across partially overlapping events', () => {
    const events = [
      makeEvent('1', '09:00', '10:30'),
      makeEvent('2', '09:30', '11:00'),
    ];

    const positioned = layoutDayEvents(events);

    expect(positioned[0]).toMatchObject({ leftPercent: 0, widthPercent: 50 });
    expect(positioned[1]).toMatchObject({ leftPercent: 50, widthPercent: 50 });
  });
});
