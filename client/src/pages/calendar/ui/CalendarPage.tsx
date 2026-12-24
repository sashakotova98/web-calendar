import { useEffect, useState } from 'react';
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
  const fetchCalendars = useCalendarStore((s) => s.fetchCalendars);
  const fetchEvents = useEventStore((s) => s.fetchEvents);

  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isEventModalOpen, setIsEventModalOpen] = useState(false);
  const [editingEvent, setEditingEvent] = useState<CalendarEvent | null>(null);
  const [selectedEvent, setSelectedEvent] = useState<CalendarEvent | null>(null);
  const [slotPreset, setSlotPreset] = useState<{
    date?: Date;
    startTime?: string;
    endTime?: string;
  }>({});

  useEffect(() => {
    fetchCalendars();
    fetchEvents();
  }, [fetchCalendars, fetchEvents]);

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

  const handleEditFromDetails = (event: CalendarEvent) => {
    setSelectedEvent(null);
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
        />

        <main className="flex-1 min-w-0 p-3 sm:p-5 h-full">
          {viewMode === 'week' ? (
            <WeekView
              onSelectEvent={setSelectedEvent}
              onSelectSlot={handleSelectSlot}
            />
          ) : (
            <DayView
              onSelectEvent={setSelectedEvent}
              onSelectSlot={handleSelectSlot}
            />
          )}
        </main>
      </div>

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
        onClose={() => setSelectedEvent(null)}
        onEdit={handleEditFromDetails}
      />
    </div>
  );
}
