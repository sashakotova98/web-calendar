// отримує дані з req (body, params, user.uid), викликає service, надсилає res.json(...)
import { type Request, type Response } from "express";
import { AppError } from "../middlewares/error.middleware";
import * as calendarService from "../services/calendar.service";

export async function getCalendars(req: Request, res: Response): Promise<void> {
  const userId = req.user!.uid;
  const calendars = await calendarService.getUserCalendars(userId);
  res.json(calendars);
}

export async function createCalendar(
  req: Request,
  res: Response,
): Promise<void> {
  const userId = req.user!.uid;
  const { title, color } = req.body;

  if (!title || !color) {
    throw new AppError(400, "Title and color are required");
  }

  const calendar = await calendarService.createCalendar(userId, {
    title,
    color,
  });
  res.status(201).json(calendar);
}

export async function updateCalendar(
  req: Request,
  res: Response,
): Promise<void> {
  const userId = req.user!.uid;
  const calendarId = String(req.params.id);
  const { title, color, isVisible } = req.body;

  const calendar = await calendarService.updateCalendar(userId, calendarId, {
    title,
    color,
    isVisible,
  });
  res.json(calendar);
}

export async function deleteCalendar(
  req: Request,
  res: Response,
): Promise<void> {
  const userId = req.user!.uid;
  const calendarId = String(req.params.id);

  await calendarService.deleteCalendar(userId, calendarId);
  res.status(204).send();
}
