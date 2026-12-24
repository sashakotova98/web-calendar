import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { useCalendarStore } from "@/entities/calendar/model/calendarStore";
import type { Calendar } from "@/entities/calendar/model/types";
import { Sidebar } from "./Sidebar";

const defaultCalendar: Calendar = {
  id: "cal-1",
  userId: "user-1",
  title: "My Calendar",
  color: "#1A73E8",
  isDefault: true,
  isVisible: true,
  createdAt: "2026-12-24T00:00:00.000Z",
};

const customCalendar: Calendar = {
  id: "cal-2",
  userId: "user-1",
  title: "Work",
  color: "#E25D33",
  isDefault: false,
  isVisible: true,
  createdAt: "2026-12-24T00:00:00.000Z",
};

describe("Sidebar", () => {
  beforeEach(() => {
    useCalendarStore.setState({
      calendars: [defaultCalendar, customCalendar],
      selectedDate: new Date("2026-12-24T12:00:00"),
      toggleCalendarVisibility: vi.fn(),
    });
  });

  it("hides delete button for default calendar and shows it for custom calendar", () => {
    render(<Sidebar isOpen onClose={vi.fn()} onCreateEvent={vi.fn()} />);

    const defaultDeleteBtn = screen.queryByLabelText("Delete My Calendar");
    const customDeleteBtn = screen.getByLabelText("Delete Work");

    expect(defaultDeleteBtn).not.toBeInTheDocument();
    expect(customDeleteBtn).toBeInTheDocument();
  });

  it("calls toggleCalendarVisibility when checkbox is clicked", async () => {
    const user = userEvent.setup();
    const toggleMock = vi.fn();
    useCalendarStore.setState({ toggleCalendarVisibility: toggleMock });
    render(<Sidebar isOpen onClose={vi.fn()} onCreateEvent={vi.fn()} />);

    const checkboxes = screen.getAllByRole("checkbox");
    await user.click(checkboxes[0]);

    expect(toggleMock).toHaveBeenCalledWith("cal-1");
  });

  it("calls onCreateEvent when Create button is clicked", async () => {
    const user = userEvent.setup();
    const onCreateEvent = vi.fn();
    render(<Sidebar isOpen onClose={vi.fn()} onCreateEvent={onCreateEvent} />);

    await user.click(screen.getByRole("button", { name: /create$/i }));

    expect(onCreateEvent).toHaveBeenCalledTimes(1);
  });
});
