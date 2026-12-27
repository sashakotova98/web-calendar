import { useState, type CSSProperties } from 'react';
import { format } from 'date-fns';
import { Pencil, Plus, Trash2, X } from 'lucide-react';
import { Button, Checkbox, DatePicker, ModalContent } from 'ui-kit';
import { useCalendarStore } from '@/entities/calendar/model/calendarStore';
import type { Calendar } from '@/entities/calendar/model/types';
import { useEventStore } from '@/entities/event/model/eventStore';
import { CalendarModal } from '@/features/calendar-form/ui/CalendarModal';

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
  onCreateEvent: () => void;
  onCalendarDeleted?: () => void;
}

export function Sidebar({
  isOpen,
  onClose,
  onCreateEvent,
  onCalendarDeleted,
}: SidebarProps) {
  const calendars = useCalendarStore((s) => s.calendars);
  const isCalendarsLoading = useCalendarStore((s) => s.isLoading);
  const togglingIds = useCalendarStore((s) => s.togglingIds);
  const selectedDate = useCalendarStore((s) => s.selectedDate);
  const setSelectedDate = useCalendarStore((s) => s.setSelectedDate);
  const toggleCalendarVisibility = useCalendarStore((s) => s.toggleCalendarVisibility);
  const removeCalendar = useCalendarStore((s) => s.removeCalendar);
  const removeEventsByCalendarId = useEventStore((s) => s.removeEventsByCalendarId);

  const [isCreatingCalendar, setIsCreatingCalendar] = useState(false);
  const [editingCalendar, setEditingCalendar] = useState<Calendar | null>(null);
  const [deletingCalendar, setDeletingCalendar] = useState<Calendar | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const handleOpenCreate = () => {
    setEditingCalendar(null);
    setDeletingCalendar(null);
    setIsCreatingCalendar(true);
  };

  const handleOpenEdit = (calendar: Calendar) => {
    setIsCreatingCalendar(false);
    setDeletingCalendar(null);
    setEditingCalendar(calendar);
  };

  const handleOpenDelete = (calendar: Calendar) => {
    setIsCreatingCalendar(false);
    setEditingCalendar(null);
    setDeletingCalendar(calendar);
  };

  const handleConfirmDelete = async () => {
    if (!deletingCalendar || deletingCalendar.isDefault) return;
    setIsDeleting(true);
    try {
      const deleted = await removeCalendar(deletingCalendar.id);
      if (deleted) {
        removeEventsByCalendarId(deletingCalendar.id);
        setDeletingCalendar(null);
        onCalendarDeleted?.();
      }
    } finally {
      setIsDeleting(false);
    }
  };

  const handleDateChange = (date: Date) => {
    setSelectedDate(date);
    onClose();
  };

  const handleCreateEventClick = () => {
    onCreateEvent();
    onClose();
  };

  return (
    <>
      {isOpen && (
        <div
          onClick={onClose}
          aria-hidden="true"
          className="fixed inset-0 z-30 bg-black/30 lg:hidden"
        />
      )}

      <aside
        className={[
          'fixed inset-y-0 left-0 z-40 w-72.5 max-w-[85vw] shrink-0 border-r border-gray-200 bg-white p-5 flex flex-col gap-5 overflow-y-auto transition-transform duration-200',
          'lg:static lg:z-auto lg:translate-x-0',
          isOpen ? 'translate-x-0 shadow-xl lg:shadow-none' : '-translate-x-full',
        ].join(' ')}
      >
        <div className="flex items-center justify-between lg:hidden">
          <span className="text-base font-semibold text-[#323749]">Menu</span>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close sidebar"
            className="h-8 w-8 rounded-lg flex items-center justify-center text-gray-500 hover:bg-gray-100 cursor-pointer"
          >
            <X size={18} />
          </button>
        </div>

        <Button
          variant="primary"
          onClick={handleCreateEventClick}
          className="w-full justify-center gap-2"
        >
          <Plus size={16} />
          Create
        </Button>

        <DatePicker
          key={format(selectedDate, 'yyyy-MM-dd')}
          defaultValue={selectedDate}
          onDateChange={handleDateChange}
        />

        <section className="rounded-xl border border-gray-100 bg-white p-3.5 shadow-[0_2px_10px_rgba(0,0,0,0.06)]">
          <div className="mb-3 flex items-center justify-between">
            <h3 className="text-sm font-semibold text-[#323749]">My calendars</h3>
            <button
              type="button"
              onClick={handleOpenCreate}
              aria-label="Create calendar"
              className="h-7 w-7 rounded-md flex items-center justify-center text-gray-600 hover:bg-gray-100 cursor-pointer"
            >
              <Plus size={16} />
            </button>
          </div>

          {isCalendarsLoading && calendars.length === 0 ? (
            <p className="text-xs text-[#5b5f6e] py-1">Loading calendars...</p>
          ) : (
            <ul className="flex flex-col gap-1.5">
            {calendars.map((calendar) => {
              const isEditingThis = editingCalendar?.id === calendar.id;
              const isDeletingThis = deletingCalendar?.id === calendar.id;

              return (
                <li key={calendar.id} className="flex flex-col">
                  <div
                    className={[
                      'group flex items-center justify-between gap-2 rounded-lg px-2 py-1.5 transition-colors',
                      isEditingThis || isDeletingThis ? 'bg-gray-100' : 'hover:bg-gray-100',
                    ].join(' ')}
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <Checkbox
                        checked={calendar.isVisible}
                        disabled={togglingIds.includes(calendar.id)}
                        onChange={() => toggleCalendarVisibility(calendar.id)}
                        style={{ '--checkbox-color': calendar.color } as CSSProperties}
                      />
                      <span className="truncate text-sm text-[#323749]">{calendar.title}</span>
                    </div>

                    <div className="flex items-center gap-1 opacity-100 lg:opacity-0 lg:group-hover:opacity-100 transition-opacity">
                      {!calendar.isDefault && (
                        <button
                          type="button"
                          onClick={() => handleOpenDelete(calendar)}
                          aria-label={`Delete ${calendar.title}`}
                          className="p-1 text-[#323749] hover:text-red-600 cursor-pointer"
                        >
                          <Trash2 size={14} />
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => handleOpenEdit(calendar)}
                        aria-label={`Edit ${calendar.title}`}
                        className="p-1 text-[#323749] hover:text-black cursor-pointer"
                      >
                        <Pencil size={14} />
                      </button>
                    </div>
                  </div>

                  {isEditingThis && (
                    <CalendarModal
                      isOpen
                      calendar={editingCalendar}
                      onClose={() => setEditingCalendar(null)}
                    />
                  )}

                  {isDeletingThis && (
                    <div className="mt-2 rounded-xl bg-white shadow-[0_8px_24px_rgba(0,0,0,0.12)] border border-gray-100">
                      <ModalContent
                        title="Delete calendar"
                        onClose={() => setDeletingCalendar(null)}
                      >
                        <div className="flex flex-col gap-4">
                          <p className="text-sm leading-relaxed text-[#323749]">
                            Are you sure you want to delete <strong>{calendar.title}</strong>?
                            You&apos;ll no longer have access to this calendar and its events.
                          </p>
                          <div className="flex justify-end gap-2">
                            <Button
                              variant="secondary"
                              onClick={() => setDeletingCalendar(null)}
                              disabled={isDeleting}
                            >
                              Cancel
                            </Button>
                            <Button
                              variant="primary"
                              onClick={handleConfirmDelete}
                              disabled={isDeleting}
                            >
                              {isDeleting ? 'Deleting...' : 'Delete'}
                            </Button>
                          </div>
                        </div>
                      </ModalContent>
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
          )}

          {isCreatingCalendar && (
            <CalendarModal
              isOpen
              calendar={null}
              onClose={() => setIsCreatingCalendar(false)}
            />
          )}
        </section>
      </aside>
    </>
  );
}
