import { type Request, type Response } from "express";
import * as eventService from "../services/event.service";
import { validateCreateEvent, validateUpdateEvent } from "../utils/validation";

export async function getEvents(req: Request, res: Response): Promise<void> {
  const userId = req.user!.uid;
  const from = typeof req.query.from === "string" ? req.query.from : undefined;
  const to = typeof req.query.to === "string" ? req.query.to : undefined;

  const events = await eventService.getUserEvents(userId, from, to);
  res.json(events);
}

export async function createEvent(req: Request, res: Response): Promise<void> {
  const userId = req.user!.uid;
  const dto = validateCreateEvent(req.body);

  const event = await eventService.createEvent(userId, dto);
  res.status(201).json(event);
}

export async function updateEvent(req: Request, res: Response): Promise<void> {
  const userId = req.user!.uid;
  const eventId = String(req.params.id);
  const dto = validateUpdateEvent(req.body);

  const event = await eventService.updateEvent(userId, eventId, dto);
  res.json(event);
}

export async function deleteEvent(req: Request, res: Response): Promise<void> {
  const userId = req.user!.uid;
  const eventId = String(req.params.id);

  await eventService.deleteEvent(userId, eventId);
  res.status(204).send();
}
