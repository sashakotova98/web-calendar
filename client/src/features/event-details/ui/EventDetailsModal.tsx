import { useEffect, useState } from 'react';
import { format, parseISO } from 'date-fns';
import {
  AlignLeft,
  Calendar as CalendarIcon,
  Clock,
  Pencil,
  Trash2,
  Type,
  X,
} from 'lucide-react';
import { Button, Modal } from 'ui-kit';
import { useCalendarStore } from '@/entities/calendar/model/calendarStore';
import { useEventStore } from '@/entities/event/model/eventStore';
import type { CalendarEvent, RepeatType } from '@/entities/event/model/types';

function formatTime12h(time24: string): string {
  const [hStr, mStr] = time24.split(':');
  const h = Number(hStr ?? 0);
  const m = mStr ?? '00';
  const period = h >= 12 ? 'pm' : 'am';
  const hour12 = h % 12 === 0 ? 12 : h % 12;
  return `${hour12}:${m} ${period}`;
}

function getRepeatLabel(repeat: RepeatType, date: Date): string | null {
  switch (repeat) {
    case 'daily':
      return 'Daily';
    case 'weekly':
      return `Weekly on ${format(date, 'EEEE')}`;
    case 'monthly':
      return 'Monthly';
    case 'annually':
      return `Annually on ${format(date, 'MMMM d')}`;
    case 'weekdays':
      return 'Every weekday (Mon–Fri)';
    default:
      return null;
  }
}

interface EventDetailsModalProps {
  event: CalendarEvent | null;
  displayDate?: Date | null;
  onClose: () => void;
  onEdit: (event: CalendarEvent) => void;
  onDeleted?: () => void;
}

export function EventDetailsModal({
  event,
  displayDate,
  onClose,
  onEdit,
  onDeleted,
}: EventDetailsModalProps) {
  const calendars = useCalendarStore((s) => s.calendars);
  const removeEvent = useEventStore((s) => s.removeEvent);

  const [isConfirmDeleteOpen, setIsConfirmDeleteOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    setIsConfirmDeleteOpen(false);
  }, [event]);

  useEffect(() => {
    if (!event || isConfirmDeleteOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [event, isConfirmDeleteOpen, onClose]);

  if (!event) return null;

  const calendar = calendars.find((c) => c.id === event.calendarId);
  const parsedDate = displayDate ?? parseISO(event.date);
  const formattedDate = format(parsedDate, 'EEEE, MMMM d');

  const timeRange =
    event.startTime && event.endTime
      ? `${formatTime12h(event.startTime)} - ${formatTime12h(event.endTime)}`
      : null;

  const repeatLabel = getRepeatLabel(event.repeat, parsedDate);
  const metaParts = [
    event.isAllDay ? 'All day' : null,
    repeatLabel,
  ].filter(Boolean);

  const handleConfirmDelete = async () => {
    setIsDeleting(true);
    try {
      const deleted = await removeEvent(event.id);
      if (deleted) {
        setIsConfirmDeleteOpen(false);
        onDeleted?.();
        onClose();
      }
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <>
      {!isConfirmDeleteOpen && (
        <div
          onClick={onClose}
          className="fixed inset-0 z-50 bg-black/20 flex items-center justify-center p-4"
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="event-info-title"
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-130 max-h-[90vh] overflow-y-auto rounded-[10px] bg-white p-4 sm:p-5 shadow-[0_18px_40px_rgba(0,0,0,0.24)] text-[#323749]"
          >
            <header className="flex items-center justify-between gap-4 pb-3 border-b border-[#dedfe5]">
              <h3
                id="event-info-title"
                className="m-0 text-xl sm:text-2xl font-bold text-[#323749]"
              >
                Event information
              </h3>

              <div className="flex items-center gap-1 shrink-0">
                <button
                  type="button"
                  onClick={() => onEdit(event)}
                  aria-label="Edit event"
                  className="h-8 w-8 rounded-md flex items-center justify-center text-[#323749] hover:bg-gray-100 transition-colors cursor-pointer"
                >
                  <Pencil size={16} />
                </button>
                <button
                  type="button"
                  onClick={() => setIsConfirmDeleteOpen(true)}
                  aria-label="Delete event"
                  className="h-8 w-8 rounded-md flex items-center justify-center text-[#323749] hover:bg-red-50 hover:text-red-600 transition-colors cursor-pointer"
                >
                  <Trash2 size={16} />
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close"
                  className="h-8 w-8 rounded-md flex items-center justify-center text-[#323749] hover:bg-gray-100 transition-colors cursor-pointer"
                >
                  <X size={18} />
                </button>
              </div>
            </header>

            <div className="pt-4 flex flex-col gap-4 text-sm sm:text-[15px]">
              <div className="flex items-start gap-3.5">
                <Type size={16} className="mt-1.5 shrink-0 text-[#5b5f6e]" />
                <h4 className="m-0 text-xl sm:text-2xl font-normal text-[#323749] wrap-break-word min-w-0">
                  {event.title}
                </h4>
              </div>

              <div className="flex items-start gap-3.5">
                <Clock size={16} className="mt-1 shrink-0 text-[#5b5f6e]" />
                <div className="flex flex-col gap-0.5 min-w-0">
                  <span className="text-[#323749]">
                    {formattedDate}
                    {timeRange ? `, ${timeRange}` : ''}
                  </span>
                  {metaParts.length > 0 && (
                    <span className="text-[#323749]">{metaParts.join(', ')}</span>
                  )}
                </div>
              </div>

              {calendar && (
                <div className="flex items-center gap-3.5">
                  <CalendarIcon size={16} className="shrink-0 text-[#5b5f6e]" />
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span
                      className="h-3.5 w-3.5 shrink-0 rounded-[3px]"
                      style={{ backgroundColor: calendar.color }}
                    />
                    <span className="truncate text-[#323749]">{calendar.title}</span>
                  </div>
                </div>
              )}

              {event.description && (
                <div className="flex items-start gap-3.5">
                  <AlignLeft size={16} className="mt-1 shrink-0 text-[#5b5f6e]" />
                  <p className="m-0 text-[#323749] whitespace-pre-wrap wrap-break-word min-w-0">
                    {event.description}
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      <Modal
        title="Delete event"
        isOpen={isConfirmDeleteOpen}
        onClose={() => setIsConfirmDeleteOpen(false)}
      >
        <div className="flex flex-col gap-6 pt-1">
          <p className="text-sm sm:text-[15px] leading-relaxed text-[#323749] wrap-break-word">
            Are you sure you want to delete <strong>{event.title}</strong>? You&apos;ll
            no longer have access to it.
          </p>

          <div className="flex flex-wrap justify-end gap-2.5">
            <Button
              variant="secondary"
              onClick={() => setIsConfirmDeleteOpen(false)}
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
      </Modal>
    </>
  );
}