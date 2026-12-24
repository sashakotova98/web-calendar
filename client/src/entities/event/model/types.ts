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
  date: string; // "YYYY-MM-DD"
  startTime: string; // "HH:mm" или ISO
  endTime: string;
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
