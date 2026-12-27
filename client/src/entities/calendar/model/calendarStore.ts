import { create } from "zustand";
import { getErrorMessage } from "@/shared/api/getErrorMessage";
import { calendarApi } from "../api/calendarApi";
import type {
  Calendar,
  CreateCalendarDto,
  UpdateCalendarDto,
  ViewMode,
} from "./types";

const VIEW_MODE_STORAGE_KEY = "calendar-view-mode";

function loadInitialViewMode(): ViewMode {
  try {
    const saved = localStorage.getItem(VIEW_MODE_STORAGE_KEY);
    return saved === "week" || saved === "day" ? saved : "day";
  } catch {
    return "day";
  }
}

interface CalendarState {
  calendars: Calendar[];
  selectedDate: Date;
  viewMode: ViewMode;
  isLoading: boolean;
  togglingIds: string[];
  error: string | null;

  setSelectedDate: (date: Date) => void;
  setViewMode: (mode: ViewMode) => void;
  clearError: () => void;
  reset: () => void;
  fetchCalendars: () => Promise<void>;
  addCalendar: (dto: CreateCalendarDto) => Promise<Calendar>;
  editCalendar: (id: string, dto: UpdateCalendarDto) => Promise<void>;
  toggleCalendarVisibility: (id: string) => Promise<void>;
  removeCalendar: (id: string) => Promise<boolean>;
}

export const useCalendarStore = create<CalendarState>((set, get) => ({
  calendars: [],
  selectedDate: new Date(),
  viewMode: loadInitialViewMode(),
  isLoading: false,
  togglingIds: [],
  error: null,

  setSelectedDate: (selectedDate) => set({ selectedDate }),
  setViewMode: (viewMode) => {
    try {
      localStorage.setItem(VIEW_MODE_STORAGE_KEY, viewMode);
    } catch {}
    set({ viewMode });
  },
  clearError: () => set({ error: null }),
  reset: () => {
    try {
      localStorage.removeItem(VIEW_MODE_STORAGE_KEY);
    } catch {}
    set({
      calendars: [],
      selectedDate: new Date(),
      viewMode: "day",
      isLoading: false,
      togglingIds: [],
      error: null,
    });
  },

  fetchCalendars: async () => {
    set({ isLoading: true, error: null });
    try {
      const calendars = await calendarApi.getAll();
      set({ calendars, isLoading: false });
    } catch (err) {
      set({
        error: getErrorMessage(
          err,
          "Server is unavailable. Failed to load calendars.",
        ),
        isLoading: false,
      });
    }
  },

  addCalendar: async (dto) => {
    const created = await calendarApi.create(dto);
    set((state) => ({ calendars: [...state.calendars, created], error: null }));
    return created;
  },

  editCalendar: async (id, dto) => {
    const updated = await calendarApi.update(id, dto);
    set((state) => ({
      calendars: state.calendars.map((cal) => (cal.id === id ? updated : cal)),
      error: null,
    }));
  },

  toggleCalendarVisibility: async (id) => {
    const { calendars, togglingIds } = get();
    if (togglingIds.includes(id)) return;

    const target = calendars.find((cal) => cal.id === id);
    if (!target) return;

    const nextVisible = !target.isVisible;

    set((state) => ({
      togglingIds: [...state.togglingIds, id],
      calendars: state.calendars.map((cal) =>
        cal.id === id ? { ...cal, isVisible: nextVisible } : cal,
      ),
      error: null,
    }));

    try {
      const updated = await calendarApi.update(id, { isVisible: nextVisible });
      set((state) => ({
        calendars: state.calendars.map((cal) => (cal.id === id ? updated : cal)),
      }));
    } catch (err) {
      set((state) => ({
        calendars: state.calendars.map((cal) =>
          cal.id === id ? { ...cal, isVisible: target.isVisible } : cal,
        ),
        error: getErrorMessage(
          err,
          "Server is unavailable. Failed to update calendar.",
        ),
      }));
    } finally {
      set((state) => ({
        togglingIds: state.togglingIds.filter((item) => item !== id),
      }));
    }
  },

  removeCalendar: async (id) => {
    try {
      await calendarApi.delete(id);
      set((state) => ({
        calendars: state.calendars.filter((cal) => cal.id !== id),
        error: null,
      }));
      return true;
    } catch (err) {
      set({
        error: getErrorMessage(
          err,
          "Server is unavailable. Failed to delete calendar.",
        ),
      });
      return false;
    }
  },
}));
