import { db } from "../config/firebase";
import { AppError } from "../middlewares/error.middleware";
import {
  type CalendarEvent,
  type CreateEventDto,
  type UpdateEventDto,
} from "../types/event.types";

const eventsCol = db.collection("events");
const calendarsCol = db.collection("calendars");

async function assertCalendarOwnership(
  userId: string,
  calendarId: string,
): Promise<void> {
  const calDoc = await calendarsCol.doc(calendarId).get();

  if (!calDoc.exists) {
    throw new AppError(404, "Calendar not found");
  }

  if (calDoc.data()?.userId !== userId) {
    throw new AppError(403, "Access denied to this calendar");
  }
}

export async function getUserEvents(
  userId: string,
  from?: string,
  to?: string,
): Promise<CalendarEvent[]> {
  const snapshot = await eventsCol.where("userId", "==", userId).get();

  const events: CalendarEvent[] = snapshot.docs.map((doc) => ({
    id: doc.id,
    ...(doc.data() as Omit<CalendarEvent, "id">),
  }));

  if (!from && !to) {
    return events;
  }

  return events.filter((event) => {
    if (event.repeat !== "none") return true;
    if (from && event.date < from) return false;
    if (to && event.date > to) return false;
    return true;
  });
}

export async function createEvent(
  userId: string,
  dto: CreateEventDto,
): Promise<CalendarEvent> {
  await assertCalendarOwnership(userId, dto.calendarId);

  const isAllDay = dto.isAllDay ?? false;
  const startTime = isAllDay ? "" : (dto.startTime ?? "");
  const endTime = isAllDay ? "" : (dto.endTime ?? "");

  if (!isAllDay && (!startTime || !endTime || startTime >= endTime)) {
    throw new AppError(400, "endTime must be after startTime");
  }

  const newEventData: Omit<CalendarEvent, "id"> = {
    userId,
    calendarId: dto.calendarId,
    title: dto.title.trim(),
    description: dto.description?.trim() ?? "",
    date: dto.date,
    startTime,
    endTime,
    isAllDay,
    repeat: dto.repeat ?? "none",
    createdAt: new Date().toISOString(),
  };

  const docRef = await eventsCol.add(newEventData);

  return {
    id: docRef.id,
    ...newEventData,
  };
}

export async function updateEvent(
  userId: string,
  eventId: string,
  dto: UpdateEventDto,
): Promise<CalendarEvent> {
  const docRef = eventsCol.doc(eventId);
  const doc = await docRef.get();

  if (!doc.exists) {
    throw new AppError(404, "Event not found");
  }

  const existing = doc.data() as Omit<CalendarEvent, "id">;
  if (existing.userId !== userId) {
    throw new AppError(403, "Access denied");
  }

  if (dto.calendarId !== undefined && dto.calendarId !== existing.calendarId) {
    await assertCalendarOwnership(userId, dto.calendarId);
  }

  const updates: Partial<Omit<CalendarEvent, "id">> = {};
  if (dto.calendarId !== undefined) updates.calendarId = dto.calendarId;
  if (dto.title !== undefined) {
    if (!dto.title.trim()) throw new AppError(400, "Title cannot be empty");
    updates.title = dto.title.trim();
  }
  if (dto.description !== undefined)
    updates.description = dto.description.trim();
  if (dto.date !== undefined) updates.date = dto.date;
  if (dto.startTime !== undefined) updates.startTime = dto.startTime;
  if (dto.endTime !== undefined) updates.endTime = dto.endTime;
  if (dto.isAllDay !== undefined) updates.isAllDay = dto.isAllDay;
  if (dto.repeat !== undefined) updates.repeat = dto.repeat;

  const finalIsAllDay = updates.isAllDay ?? existing.isAllDay;
  const finalStart = updates.startTime ?? existing.startTime;
  const finalEnd = updates.endTime ?? existing.endTime;

  if (!finalIsAllDay && finalStart >= finalEnd) {
    throw new AppError(400, "endTime must be after startTime");
  }

  if (Object.keys(updates).length === 0) {
    return { id: doc.id, ...existing };
  }

  await docRef.update(updates);

  return {
    id: doc.id,
    ...existing,
    ...updates,
  };
}

export async function deleteEvent(
  userId: string,
  eventId: string,
): Promise<void> {
  const docRef = eventsCol.doc(eventId);
  const doc = await docRef.get();

  if (!doc.exists) {
    throw new AppError(404, "Event not found");
  }

  const existing = doc.data() as Omit<CalendarEvent, "id">;
  if (existing.userId !== userId) {
    throw new AppError(403, "Access denied");
  }

  await docRef.delete();
}
