// работа с БД (Firestore)
import { db } from "../config/firebase";
import { AppError } from "../middlewares/error.middleware";
import {
  type Calendar,
  type CreateCalendarDto,
  type UpdateCalendarDto,
} from "../types/calendar.types";

const calendarsCol = db.collection("calendars");

//get clients calendars or default
export async function getUserCalendars(userId: string): Promise<Calendar[]> {
  const snapshot = await calendarsCol.where("userId", "==", userId).get();

  if (snapshot.empty) {
    const defaultCalendar = await createCalendar(
      userId,
      { title: "My Calendar", color: "#1A73E8" },
      true,
    );
    return [defaultCalendar];
  }

  return snapshot.docs
    .map((doc) => ({
      id: doc.id,
      ...(doc.data() as Omit<Calendar, "id">),
    }))
    .sort((a, b) => {
      if (a.isDefault !== b.isDefault) {
        return a.isDefault ? -1 : 1;
      }
      return a.createdAt.localeCompare(b.createdAt);
    });
}

export async function createCalendar(
  userId: string,
  dto: CreateCalendarDto,
  isDefault = false,
): Promise<Calendar> {
  const newCalendarData: Omit<Calendar, "id"> = {
    userId,
    title: dto.title.trim(),
    color: dto.color,
    isDefault,
    isVisible: true,
    createdAt: new Date().toISOString(),
  };

  const docRef = await calendarsCol.add(newCalendarData);

  return {
    id: docRef.id,
    ...newCalendarData,
  };
}

export async function updateCalendar(
  userId: string,
  calendarId: string,
  dto: UpdateCalendarDto,
): Promise<Calendar> {
  const docRef = calendarsCol.doc(calendarId);
  const doc = await docRef.get();

  if (!doc.exists) {
    throw new AppError(404, "Calendar not found");
  }

  const existing = doc.data() as Omit<Calendar, "id">;

  if (existing.userId !== userId) {
    throw new AppError(403, "Access denied");
  }

  const updates: Partial<Omit<Calendar, "id">> = {};
  if (dto.title !== undefined) {
    if (!dto.title.trim()) {
      throw new AppError(400, "Title cannot be empty");
    }
    updates.title = dto.title.trim();
  }
  if (dto.color !== undefined) updates.color = dto.color;
  if (dto.isVisible !== undefined) updates.isVisible = dto.isVisible;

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

export async function deleteCalendar(
  userId: string,
  calendarId: string,
): Promise<void> {
  const docRef = calendarsCol.doc(calendarId);
  const doc = await docRef.get();

  if (!doc.exists) {
    throw new AppError(404, "Calendar not found");
  }

  const existing = doc.data() as Omit<Calendar, "id">;
  if (existing.userId !== userId) {
    throw new AppError(403, "Access denied");
  }

  if (existing.isDefault) {
    throw new AppError(400, "Default calendar cannot be deleted");
  }

  const eventsSnapshot = await db
    .collection("events")
    .where("userId", "==", userId)
    .where("calendarId", "==", calendarId)
    .get();

  const batch = db.batch();
  eventsSnapshot.docs.forEach((eventDoc) => batch.delete(eventDoc.ref));
  batch.delete(docRef);
  await batch.commit();
}
