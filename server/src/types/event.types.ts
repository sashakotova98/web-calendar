export type RepeatType =
  | "none"
  | "daily"
  | "weekly"
  | "monthly"
  | "annually"
  | "weekdays";

export interface CalendarEvent {
  id: string;
  userId: string;
  calendarId: string;
  title: string;
  description?: string;
  date: string;
  startTime: string; //ISO "2026-12-22T09:00:00.000Z"
  endTime: string; //
  isAllDay: boolean;
  repeat: RepeatType;
  createdAt: string;
}

export interface CreateEventDto {
  calendarId: string;
  title: string;
  description?: string;
  date: string;
  startTime?: string;
  endTime?: string;
  isAllDay?: boolean;
  repeat?: RepeatType;
}

export interface UpdateEventDto {
  calendarId?: string;
  title?: string;
  description?: string;
  date?: string;
  startTime?: string;
  endTime?: string;
  isAllDay?: boolean;
  repeat?: RepeatType;
}
