import { create } from "zustand";
import { getErrorMessage } from "@/shared/api/getErrorMessage";
import { eventApi } from "../api/eventApi";
import type { CalendarEvent, CreateEventDto, UpdateEventDto } from "./types";

interface EventState {
  events: CalendarEvent[];
  isLoading: boolean;
  error: string | null;

  clearError: () => void;
  reset: () => void;
  fetchEvents: (from?: string, to?: string) => Promise<void>;
  addEvent: (dto: CreateEventDto) => Promise<CalendarEvent>;
  editEvent: (id: string, dto: UpdateEventDto) => Promise<void>;
  removeEvent: (id: string) => Promise<boolean>;
  removeEventsByCalendarId: (calendarId: string) => void;
}

export const useEventStore = create<EventState>((set) => ({
  events: [],
  isLoading: false,
  error: null,

  clearError: () => set({ error: null }),
  reset: () =>
    set({
      events: [],
      isLoading: false,
      error: null,
    }),

  fetchEvents: async (from, to) => {
    set({ isLoading: true, error: null });
    try {
      const events = await eventApi.getAll(from, to);
      set({ events, isLoading: false });
    } catch (err) {
      set({
        error: getErrorMessage(
          err,
          "Server is unavailable. Failed to load events.",
        ),
        isLoading: false,
      });
    }
  },

  addEvent: async (dto) => {
    const created = await eventApi.create(dto);
    set((state) => ({ events: [...state.events, created], error: null }));
    return created;
  },

  editEvent: async (id, dto) => {
    const updated = await eventApi.update(id, dto);
    set((state) => ({
      events: state.events.map((ev) => (ev.id === id ? updated : ev)),
      error: null,
    }));
  },

  removeEvent: async (id) => {
    try {
      await eventApi.delete(id);
      set((state) => ({
        events: state.events.filter((ev) => ev.id !== id),
        error: null,
      }));
      return true;
    } catch (err) {
      set({
        error: getErrorMessage(
          err,
          "Server is unavailable. Failed to delete event.",
        ),
      });
      return false;
    }
  },

  removeEventsByCalendarId: (calendarId) => {
    set((state) => ({
      events: state.events.filter((ev) => ev.calendarId !== calendarId),
    }));
  },
}));
