import { type Request, type Response } from "express";
import { AppError } from "../middlewares/error.middleware";
import * as eventService from "../services/event.service";

export async function getEvents(req: Request, res: Response): Promise<void> {
  const userId = req.user!.uid;
  const from = typeof req.query.from === "string" ? req.query.from : undefined;
  const to = typeof req.query.to === "string" ? req.query.to : undefined;

  const events = await eventService.getUserEvents(userId, from, to);
  res.json(events);
}

export async function createEvent(req: Request, res: Response): Promise<void> {
  const userId = req.user!.uid;
  const {
    calendarId,
    title,
    description,
    date,
    startTime,
    endTime,
    isAllDay,
    repeat,
  } = req.body;

  if (!calendarId || !title || !date) {
    throw new AppError(400, "calendarId, title and date are required");
  }

  if (!isAllDay && (!startTime || !endTime)) {
    throw new AppError(
      400,
      "startTime and endTime are required when isAllDay is false",
    );
  }

  const event = await eventService.createEvent(userId, {
    calendarId,
    title,
    description,
    date,
    startTime,
    endTime,
    isAllDay,
    repeat,
  });

  res.status(201).json(event);
}

export async function updateEvent(req: Request, res: Response): Promise<void> {
  const userId = req.user!.uid;
  const eventId = String(req.params.id);

  const event = await eventService.updateEvent(userId, eventId, req.body);
  res.json(event);
}

export async function deleteEvent(req: Request, res: Response): Promise<void> {
  const userId = req.user!.uid;
  const eventId = String(req.params.id);

  await eventService.deleteEvent(userId, eventId);
  res.status(204).send();
}
