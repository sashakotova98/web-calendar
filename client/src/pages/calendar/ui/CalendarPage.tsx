import { useEffect, useState } from 'react';
import { Button, Toast } from 'ui-kit';
import { useCalendarStore } from '@/entities/calendar/model/calendarStore';
import { useEventStore } from '@/entities/event/model/eventStore';
import type { CalendarEvent } from '@/entities/event/model/types';
import { EventDetailsModal } from '@/features/event-details/ui/EventDetailsModal';
import { EventModal } from '@/features/event-form/ui/EventModal';
import { DayView } from '@/widgets/calendar-grid/ui/DayView';
import { WeekView } from '@/widgets/calendar-grid/ui/WeekView';
import { Header } from '@/widgets/header/ui/Header';
import { Sidebar } from '@/widgets/sidebar/ui/Sidebar';

export function CalendarPage() {
  const viewMode = useCalendarStore((s) => s.viewMode);
  const isCalendarsLoading = useCalendarStore((s) => s.isLoading);
  const calendarsError = useCalendarStore((s) => s.error);
  const fetchCalendars = useCalendarStore((s) => s.fetchCalendars);
  const clearCalendarsError = useCalendarStore((s) => s.clearError);

  const isEventsLoading = useEventStore((s) => s.isLoading);
  const eventsError = useEventStore((s) => s.error);
  const fetchEvents = useEventStore((s) => s.fetchEvents);
  const clearEventsError = useEventStore((s) => s.clearError);

  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isEventModalOpen, setIsEventModalOpen] = useState(false);
  const [editingEvent, setEditingEvent] = useState<CalendarEvent | null>(null);
  const [selectedEvent, setSelectedEvent] = useState<CalendarEvent | null>(null);
  const [selectedEventDate, setSelectedEventDate] = useState<Date | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [slotPreset, setSlotPreset] = useState<{
    date?: Date;
    startTime?: string;
    endTime?: string;
  }>({});

  useEffect(() => {
    fetchCalendars();
    fetchEvents();
  }, [fetchCalendars, fetchEvents]);

  useEffect(() => {
    if (!toastMessage) return;
    const timer = setTimeout(() => setToastMessage(null), 2000);
    return () => clearTimeout(timer);
  }, [toastMessage]);

  const isLoading = isCalendarsLoading || isEventsLoading;
  const errorMessage = calendarsError || eventsError;

  const handleClearErrors = () => {
    clearCalendarsError();
    clearEventsError();
  };

  const handleRetry = () => {
    handleClearErrors();
    fetchCalendars();
    fetchEvents();
  };

  const handleOpenCreate = () => {
    setEditingEvent(null);
    setSlotPreset({});
    setIsEventModalOpen(true);
  };

  const handleSelectSlot = (date: Date, startTime: string, endTime: string) => {
    setEditingEvent(null);
    setSlotPreset({ date, startTime, endTime });
    setIsEventModalOpen(true);
  };

  const handleSelectEvent = (event: CalendarEvent, occurrenceDate: Date) => {
    setSelectedEvent(event);
    setSelectedEventDate(occurrenceDate);
  };

  const handleEditFromDetails = (event: CalendarEvent) => {
    setSelectedEvent(null);
    setSelectedEventDate(null);
    setEditingEvent(event);
    setIsEventModalOpen(true);
  };

  return (
    <div className="h-screen flex flex-col bg-gray-50 overflow-hidden">
      <Header onToggleSidebar={() => setIsSidebarOpen((prev) => !prev)} />

      <div className="flex flex-1 min-h-0">
        <Sidebar
          isOpen={isSidebarOpen}
          onClose={() => setIsSidebarOpen(false)}
          onCreateEvent={handleOpenCreate}
          onCalendarDeleted={() => setToastMessage('Calendar deleted')}
        />

        <main className="flex-1 min-w-0 p-3 sm:p-5 h-full flex flex-col gap-3">
          {errorMessage && (
            <div
              role="alert"
              className="rounded-lg border border-red-200 bg-red-50 px-4 py-2.5 flex flex-wrap items-center justify-between gap-3 text-sm text-red-700"
            >
              <span>{errorMessage}</span>
              <Button variant="secondary" onClick={handleRetry}>
                Retry
              </Button>
            </div>
          )}

          {isLoading ? (
            <div className="flex-1 rounded-xl border border-[#eceef2] bg-white flex flex-col items-center justify-center gap-3 text-sm text-[#5b5f6e]">
              <span className="h-7 w-7 rounded-full border-2 border-[#00ae1c] border-t-transparent animate-spin" />
              <span>Loading calendar...</span>
            </div>
          ) : (
            <div className="flex-1 min-h-0">
              {viewMode === 'week' ? (
                <WeekView
                  onSelectEvent={handleSelectEvent}
                  onSelectSlot={handleSelectSlot}
                />
              ) : (
                <DayView
                  onSelectEvent={handleSelectEvent}
                  onSelectSlot={handleSelectSlot}
                />
              )}
            </div>
          )}
        </main>
      </div>

      {(errorMessage || toastMessage) && (
        <div className="fixed bottom-8 left-1/2 -translate-x-1/2 z-50 scale-110 sm:scale-125 origin-bottom">
          <Toast
            message={errorMessage ?? toastMessage ?? ''}
            onClose={() => {
              if (errorMessage) handleClearErrors();
              setToastMessage(null);
            }}
          />
        </div>
      )}

      <EventModal
        isOpen={isEventModalOpen}
        event={editingEvent}
        initialDate={slotPreset.date}
        initialStartTime={slotPreset.startTime}
        initialEndTime={slotPreset.endTime}
        onClose={() => setIsEventModalOpen(false)}
      />

      <EventDetailsModal
        event={selectedEvent}
        displayDate={selectedEventDate}
        onClose={() => {
          setSelectedEvent(null);
          setSelectedEventDate(null);
        }}
        onEdit={handleEditFromDetails}
        onDeleted={() => setToastMessage('Event deleted')}
      />
    </div>
  );
}
