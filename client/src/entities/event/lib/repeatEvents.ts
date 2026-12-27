import {
  getDate,
  getDay,
  getDaysInMonth,
  getMonth,
  isBefore,
  isSameDay,
  parseISO,
  startOfDay,
} from 'date-fns';
import type { CalendarEvent } from '../model/types';

export function doesEventOccurOnDate(
  event: CalendarEvent,
  targetDate: Date,
): boolean {
  const eventStart = startOfDay(parseISO(event.date));
  const target = startOfDay(targetDate);

  if (isBefore(target, eventStart)) {
    return false;
  }

  switch (event.repeat) {
    case 'none':
      return isSameDay(target, eventStart);
    case 'daily':
      return true;
    case 'weekly':
      return getDay(target) === getDay(eventStart);
    case 'monthly': {
      const expectedDay = Math.min(getDate(eventStart), getDaysInMonth(target));
      return getDate(target) === expectedDay;
    }
    case 'annually':
      return (
        getMonth(target) === getMonth(eventStart) &&
        getDate(target) === getDate(eventStart)
      );
    case 'weekdays': {
      const dayOfWeek = getDay(target);
      return dayOfWeek >= 1 && dayOfWeek <= 5;
    }
    default:
      return isSameDay(target, eventStart);
  }
}
