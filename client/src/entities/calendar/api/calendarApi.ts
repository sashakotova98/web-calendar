import { api } from "@/shared/api/axios";
import type {
  Calendar,
  CreateCalendarDto,
  UpdateCalendarDto,
} from "../model/types";

export const calendarApi = {
  async getAll(): Promise<Calendar[]> {
    const { data } = await api.get<Calendar[]>("/calendars");
    return data;
  },

  async create(dto: CreateCalendarDto): Promise<Calendar> {
    const { data } = await api.post<Calendar>("/calendars", dto);
    return data;
  },

  async update(id: string, dto: UpdateCalendarDto): Promise<Calendar> {
    const { data } = await api.patch<Calendar>(`/calendars/${id}`, dto);
    return data;
  },

  async delete(id: string): Promise<void> {
    await api.delete(`/calendars/${id}`);
  },
};
