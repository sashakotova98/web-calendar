import { describe, expect, it } from 'vitest';
import { doesEventOccurOnDate } from './repeatEvents';
import type { CalendarEvent, RepeatType } from '../model/types';

function makeEvent(repeat: RepeatType, date = '2026-12-24'): CalendarEvent {
  return {
    id: 'ev-1',
    userId: 'user-1',
    calendarId: 'cal-1',
    title: 'Meeting',
    date,
    startTime: '09:00',
    endTime: '10:00',
    isAllDay: false,
    repeat,
    createdAt: '2026-12-24T00:00:00.000Z',
  };
}

describe('doesEventOccurOnDate', () => {
  it('returns false when target date is before event start date', () => {
    const event = makeEvent('daily', '2026-12-24');
    const previousDay = new Date('2026-12-23T12:00:00');

    const result = doesEventOccurOnDate(event, previousDay);

    expect(result).toBe(false);
  });

  it('matches only exact date when repeat is none', () => {
    const event = makeEvent('none', '2026-12-24');
    const sameDay = new Date('2026-12-24T12:00:00');
    const nextDay = new Date('2026-12-25T12:00:00');

    const matchesSame = doesEventOccurOnDate(event, sameDay);
    const matchesNext = doesEventOccurOnDate(event, nextDay);

    expect(matchesSame).toBe(true);
    expect(matchesNext).toBe(false);
  });

  it('matches every day after start when repeat is daily', () => {
    const event = makeEvent('daily', '2026-12-24');
    const laterDate = new Date('2026-12-27T12:00:00');

    const result = doesEventOccurOnDate(event, laterDate);

    expect(result).toBe(true);
  });

  it('matches same weekday when repeat is weekly', () => {
    const event = makeEvent('weekly', '2026-12-24');
    const nextThursday = new Date('2026-12-31T12:00:00');
    const nextFriday = new Date('2027-01-01T12:00:00');

    const matchesThursday = doesEventOccurOnDate(event, nextThursday);
    const matchesFriday = doesEventOccurOnDate(event, nextFriday);

    expect(matchesThursday).toBe(true);
    expect(matchesFriday).toBe(false);
  });

  it('matches same day of month when repeat is monthly', () => {
    const event = makeEvent('monthly', '2026-12-24');
    const nextMonthSameDay = new Date('2027-01-24T12:00:00');
    const nextMonthOtherDay = new Date('2027-01-25T12:00:00');

    const matchesSame = doesEventOccurOnDate(event, nextMonthSameDay);
    const matchesOther = doesEventOccurOnDate(event, nextMonthOtherDay);

    expect(matchesSame).toBe(true);
    expect(matchesOther).toBe(false);
  });

  it('moves monthly event on the 31st to the last day of shorter months', () => {
    const event = makeEvent('monthly', '2027-01-31');
    const febLastDay = new Date('2027-02-28T12:00:00');
    const aprLastDay = new Date('2027-04-30T12:00:00');

    const matchesFeb = doesEventOccurOnDate(event, febLastDay);
    const matchesApr = doesEventOccurOnDate(event, aprLastDay);

    expect(matchesFeb).toBe(true);
    expect(matchesApr).toBe(true);
  });

  it('matches same month and day when repeat is annually', () => {
    const event = makeEvent('annually', '2026-12-24');
    const nextYearSameDay = new Date('2027-12-24T12:00:00');
    const nextYearOtherDay = new Date('2027-11-24T12:00:00');

    const matchesSame = doesEventOccurOnDate(event, nextYearSameDay);
    const matchesOther = doesEventOccurOnDate(event, nextYearOtherDay);

    expect(matchesSame).toBe(true);
    expect(matchesOther).toBe(false);
  });

  it('matches only Monday to Friday when repeat is weekdays', () => {
    const event = makeEvent('weekdays', '2026-12-24');
    const friday = new Date('2026-12-25T12:00:00');
    const saturday = new Date('2026-12-26T12:00:00');

    const matchesFriday = doesEventOccurOnDate(event, friday);
    const matchesSaturday = doesEventOccurOnDate(event, saturday);

    expect(matchesFriday).toBe(true);
    expect(matchesSaturday).toBe(false);
  });
});
