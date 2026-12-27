import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { useCalendarStore } from "@/entities/calendar/model/calendarStore";
import { useEventStore } from "@/entities/event/model/eventStore";
import type { CalendarEvent } from "@/entities/event/model/types";
import { DayView } from "./DayView";

const visibleEvent: CalendarEvent = {
  id: "ev-1",
  userId: "user-1",
  calendarId: "cal-visible",
  title: "Visible Standup",
  date: "2026-12-24",
  startTime: "09:00",
  endTime: "10:00",
  isAllDay: false,
  repeat: "none",
  createdAt: "2026-12-24T00:00:00.000Z",
};

const hiddenEvent: CalendarEvent = {
  id: "ev-2",
  userId: "user-1",
  calendarId: "cal-hidden",
  title: "Hidden Party",
  date: "2026-12-24",
  startTime: "11:00",
  endTime: "12:00",
  isAllDay: false,
  repeat: "none",
  createdAt: "2026-12-24T00:00:00.000Z",
};

describe("DayView", () => {
  beforeEach(() => {
    useCalendarStore.setState({
      selectedDate: new Date("2026-12-24T12:00:00"),
      calendars: [
        {
          id: "cal-visible",
          userId: "user-1",
          title: "Work",
          color: "#1A73E8",
          isDefault: true,
          isVisible: true,
          createdAt: "2026-12-24T00:00:00.000Z",
        },
        {
          id: "cal-hidden",
          userId: "user-1",
          title: "Personal",
          color: "#E25D33",
          isDefault: false,
          isVisible: false,
          createdAt: "2026-12-24T00:00:00.000Z",
        },
      ],
    });
    useEventStore.setState({ events: [visibleEvent, hiddenEvent] });
  });

  it("renders events from visible calendars and hides events from unchecked calendars", () => {
    render(<DayView onSelectEvent={vi.fn()} onSelectSlot={vi.fn()} />);

    const shown = screen.getByText("Visible Standup");
    const hidden = screen.queryByText("Hidden Party");

    expect(shown).toBeInTheDocument();
    expect(hidden).not.toBeInTheDocument();
  });

  it("calls onSelectEvent when an event card is clicked", async () => {
    const user = userEvent.setup();
    const onSelectEvent = vi.fn();
    render(<DayView onSelectEvent={onSelectEvent} onSelectSlot={vi.fn()} />);

    await user.click(screen.getByText("Visible Standup"));

    expect(onSelectEvent).toHaveBeenCalledWith(visibleEvent, expect.any(Date));
  });
});
