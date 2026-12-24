import { create } from "zustand";
import { calendarApi } from "../api/calendarApi";
import type {
  Calendar,
  CreateCalendarDto,
  UpdateCalendarDto,
  ViewMode,
} from "./types";

interface CalendarState {
  calendars: Calendar[];
  selectedDate: Date;
  viewMode: ViewMode;
  isLoading: boolean;
  error: string | null;

  setSelectedDate: (date: Date) => void;
  setViewMode: (mode: ViewMode) => void;
  fetchCalendars: () => Promise<void>;
  addCalendar: (dto: CreateCalendarDto) => Promise<Calendar>;
  editCalendar: (id: string, dto: UpdateCalendarDto) => Promise<void>;
  toggleCalendarVisibility: (id: string) => Promise<void>;
  removeCalendar: (id: string) => Promise<void>;
}

export const useCalendarStore = create<CalendarState>((set, get) => ({
  calendars: [],
  selectedDate: new Date(),
  viewMode: "day",
  isLoading: false,
  error: null,

  setSelectedDate: (selectedDate) => set({ selectedDate }),
  setViewMode: (viewMode) => set({ viewMode }),

  fetchCalendars: async () => {
    set({ isLoading: true, error: null });
    try {
      const calendars = await calendarApi.getAll();
      set({ calendars, isLoading: false });
    } catch {
      set({ error: "Failed to load calendars", isLoading: false });
    }
  },

  addCalendar: async (dto) => {
    const created = await calendarApi.create(dto);
    set((state) => ({ calendars: [...state.calendars, created] }));
    return created;
  },

  editCalendar: async (id, dto) => {
    const updated = await calendarApi.update(id, dto);
    set((state) => ({
      calendars: state.calendars.map((cal) => (cal.id === id ? updated : cal)),
    }));
  },

  toggleCalendarVisibility: async (id) => {
    const target = get().calendars.find((cal) => cal.id === id);
    if (!target) return;

    const updated = await calendarApi.update(id, {
      isVisible: !target.isVisible,
    });
    set((state) => ({
      calendars: state.calendars.map((cal) => (cal.id === id ? updated : cal)),
    }));
  },

  removeCalendar: async (id) => {
    await calendarApi.delete(id);
    set((state) => ({
      calendars: state.calendars.filter((cal) => cal.id !== id),
    }));
  },
}));
