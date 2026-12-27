import { type Request, type Response } from "express";
import * as calendarService from "../services/calendar.service";
import {
  validateCreateCalendar,
  validateUpdateCalendar,
} from "../utils/validation";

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
  const dto = validateCreateCalendar(req.body);

  const calendar = await calendarService.createCalendar(userId, dto);
  res.status(201).json(calendar);
}

export async function updateCalendar(
  req: Request,
  res: Response,
): Promise<void> {
  const userId = req.user!.uid;
  const calendarId = String(req.params.id);
  const dto = validateUpdateCalendar(req.body);

  const calendar = await calendarService.updateCalendar(
    userId,
    calendarId,
    dto,
  );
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
