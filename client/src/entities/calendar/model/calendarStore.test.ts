import { beforeEach, describe, expect, it, vi } from 'vitest';
import { calendarApi } from '../api/calendarApi';
import { useCalendarStore } from './calendarStore';
import type { Calendar } from './types';

vi.mock('../api/calendarApi', () => ({
  calendarApi: {
    getAll: vi.fn(),
    create: vi.fn(),
    update: vi.fn(),
    delete: vi.fn(),
  },
}));

const mockCalendar: Calendar = {
  id: 'cal-1',
  userId: 'user-1',
  title: 'My Calendar',
  color: '#1A73E8',
  isDefault: true,
  isVisible: true,
  createdAt: '2026-12-24T00:00:00.000Z',
};

describe('useCalendarStore', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    useCalendarStore.setState({
      calendars: [],
      selectedDate: new Date('2026-12-24T12:00:00'),
      viewMode: 'day',
      isLoading: false,
      error: null,
    });
  });

  it('loads calendars into store on fetchCalendars', async () => {
    vi.mocked(calendarApi.getAll).mockResolvedValue([mockCalendar]);

    await useCalendarStore.getState().fetchCalendars();

    expect(useCalendarStore.getState().calendars).toEqual([mockCalendar]);
    expect(useCalendarStore.getState().isLoading).toBe(false);
  });

  it('adds a new calendar on addCalendar', async () => {
    const created: Calendar = { ...mockCalendar, id: 'cal-2', title: 'Work', isDefault: false };
    vi.mocked(calendarApi.create).mockResolvedValue(created);

    await useCalendarStore.getState().addCalendar({ title: 'Work', color: '#E25D33' });

    expect(useCalendarStore.getState().calendars).toContainEqual(created);
  });

  it('toggles calendar visibility on toggleCalendarVisibility', async () => {
    useCalendarStore.setState({ calendars: [mockCalendar] });
    vi.mocked(calendarApi.update).mockResolvedValue({ ...mockCalendar, isVisible: false });

    await useCalendarStore.getState().toggleCalendarVisibility('cal-1');

    expect(calendarApi.update).toHaveBeenCalledWith('cal-1', { isVisible: false });
    expect(useCalendarStore.getState().calendars[0].isVisible).toBe(false);
  });

  it('removes calendar from store on removeCalendar', async () => {
    const customCal: Calendar = { ...mockCalendar, id: 'cal-2', isDefault: false };
    useCalendarStore.setState({ calendars: [mockCalendar, customCal] });
    vi.mocked(calendarApi.delete).mockResolvedValue();

    await useCalendarStore.getState().removeCalendar('cal-2');

    expect(useCalendarStore.getState().calendars).toEqual([mockCalendar]);
  });
});
