import { AppError } from "../middlewares/error.middleware";
import type {
  CreateCalendarDto,
  UpdateCalendarDto,
} from "../types/calendar.types";
import type {
  CreateEventDto,
  RepeatType,
  UpdateEventDto,
} from "../types/event.types";

const HEX_COLOR_REGEX = /^#[0-9A-Fa-f]{6}$/;
const DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;
const TIME_REGEX = /^([01]\d|2[0-3]):[0-5]\d$/;
const VALID_REPEATS: readonly RepeatType[] = [
  "none",
  "daily",
  "weekly",
  "monthly",
  "annually",
  "weekdays",
];

function assertObject(body: unknown): Record<string, unknown> {
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    throw new AppError(400, "Request body must be a JSON object");
  }
  return body as Record<string, unknown>;
}

function validateNonEmptyString(
  value: unknown,
  fieldName: string,
  maxLength = 200,
): string {
  if (typeof value !== "string" || !value.trim()) {
    throw new AppError(400, `${fieldName} must be a non-empty string`);
  }
  const trimmed = value.trim();
  if (trimmed.length > maxLength) {
    throw new AppError(400, `${fieldName} must be at most ${maxLength} characters`);
  }
  return trimmed;
}

function validateHexColor(value: unknown): string {
  if (typeof value !== "string" || !HEX_COLOR_REGEX.test(value)) {
    throw new AppError(400, "color must be a valid hex color (e.g. #1A73E8)");
  }
  return value;
}

function validateDateString(value: unknown): string {
  if (typeof value !== "string" || !DATE_REGEX.test(value)) {
    throw new AppError(400, "date must be in YYYY-MM-DD format");
  }
  const [year, month, day] = value.split("-").map(Number);
  const parsed = new Date(Date.UTC(year, month - 1, day));
  if (
    parsed.getUTCFullYear() !== year ||
    parsed.getUTCMonth() !== month - 1 ||
    parsed.getUTCDate() !== day
  ) {
    throw new AppError(400, "date is not a valid calendar date");
  }
  return value;
}

function validateTimeString(value: unknown, fieldName: string): string {
  if (typeof value !== "string" || !TIME_REGEX.test(value)) {
    throw new AppError(400, `${fieldName} must be in HH:mm format (00:00–23:59)`);
  }
  return value;
}

function validateRepeat(value: unknown): RepeatType {
  if (
    typeof value !== "string" ||
    !VALID_REPEATS.includes(value as RepeatType)
  ) {
    throw new AppError(
      400,
      `repeat must be one of: ${VALID_REPEATS.join(", ")}`,
    );
  }
  return value as RepeatType;
}

export function validateCreateCalendar(body: unknown): CreateCalendarDto {
  const data = assertObject(body);

  return {
    title: validateNonEmptyString(data.title, "title", 100),
    color: validateHexColor(data.color),
  };
}

export function validateUpdateCalendar(body: unknown): UpdateCalendarDto {
  const data = assertObject(body);
  const dto: UpdateCalendarDto = {};

  if (data.title !== undefined) {
    dto.title = validateNonEmptyString(data.title, "title", 100);
  }
  if (data.color !== undefined) {
    dto.color = validateHexColor(data.color);
  }
  if (data.isVisible !== undefined) {
    if (typeof data.isVisible !== "boolean") {
      throw new AppError(400, "isVisible must be a boolean");
    }
    dto.isVisible = data.isVisible;
  }

  return dto;
}

export function validateCreateEvent(body: unknown): CreateEventDto {
  const data = assertObject(body);

  const calendarId = validateNonEmptyString(data.calendarId, "calendarId", 128);
  const title = validateNonEmptyString(data.title, "title", 200);
  const date = validateDateString(data.date);

  let isAllDay = false;
  if (data.isAllDay !== undefined) {
    if (typeof data.isAllDay !== "boolean") {
      throw new AppError(400, "isAllDay must be a boolean");
    }
    isAllDay = data.isAllDay;
  }

  let startTime: string | undefined;
  let endTime: string | undefined;

  if (!isAllDay) {
    startTime = validateTimeString(data.startTime, "startTime");
    endTime = validateTimeString(data.endTime, "endTime");
    if (startTime >= endTime) {
      throw new AppError(400, "endTime must be after startTime");
    }
  }

  let description: string | undefined;
  if (data.description !== undefined) {
    if (typeof data.description !== "string") {
      throw new AppError(400, "description must be a string");
    }
    if (data.description.trim().length > 2000) {
      throw new AppError(400, "description must be at most 2000 characters");
    }
    description = data.description.trim();
  }

  const repeat =
    data.repeat !== undefined ? validateRepeat(data.repeat) : "none";

  return {
    calendarId,
    title,
    description,
    date,
    startTime,
    endTime,
    isAllDay,
    repeat,
  };
}

export function validateUpdateEvent(body: unknown): UpdateEventDto {
  const data = assertObject(body);
  const dto: UpdateEventDto = {};

  if (data.calendarId !== undefined) {
    dto.calendarId = validateNonEmptyString(data.calendarId, "calendarId", 128);
  }
  if (data.title !== undefined) {
    dto.title = validateNonEmptyString(data.title, "title", 200);
  }
  if (data.description !== undefined) {
    if (typeof data.description !== "string") {
      throw new AppError(400, "description must be a string");
    }
    if (data.description.trim().length > 2000) {
      throw new AppError(400, "description must be at most 2000 characters");
    }
    dto.description = data.description.trim();
  }
  if (data.date !== undefined) {
    dto.date = validateDateString(data.date);
  }
  if (data.isAllDay !== undefined) {
    if (typeof data.isAllDay !== "boolean") {
      throw new AppError(400, "isAllDay must be a boolean");
    }
    dto.isAllDay = data.isAllDay;
  }
  if (data.startTime !== undefined && data.startTime !== "") {
    dto.startTime = validateTimeString(data.startTime, "startTime");
  } else if (data.startTime === "") {
    dto.startTime = "";
  }
  if (data.endTime !== undefined && data.endTime !== "") {
    dto.endTime = validateTimeString(data.endTime, "endTime");
  } else if (data.endTime === "") {
    dto.endTime = "";
  }
  if (data.repeat !== undefined) {
    dto.repeat = validateRepeat(data.repeat);
  }

  return dto;
}
