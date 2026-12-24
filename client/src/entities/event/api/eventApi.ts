import { api } from "@/shared/api/axios";
import type {
  CalendarEvent,
  CreateEventDto,
  UpdateEventDto,
} from "../model/types";

export const eventApi = {
  async getAll(from?: string, to?: string): Promise<CalendarEvent[]> {
    const { data } = await api.get<CalendarEvent[]>("/events", {
      params: { from, to },
    });
    return data;
  },

  async create(dto: CreateEventDto): Promise<CalendarEvent> {
    const { data } = await api.post<CalendarEvent>("/events", dto);
    return data;
  },

  async update(id: string, dto: UpdateEventDto): Promise<CalendarEvent> {
    const { data } = await api.patch<CalendarEvent>(`/events/${id}`, dto);
    return data;
  },

  async delete(id: string): Promise<void> {
    await api.delete(`/events/${id}`);
  },
};
