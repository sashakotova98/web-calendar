import { useEffect, useRef, useState, type FormEvent } from 'react';
import { format, parseISO } from 'date-fns';
import {
  AlignLeft,
  Calendar as CalendarIcon,
  ChevronDown,
  Clock,
  Type,
} from 'lucide-react';
import { Button, Checkbox, DatePicker, Input, Modal, Textarea } from 'ui-kit';
import { useCalendarStore } from '@/entities/calendar/model/calendarStore';
import { useEventStore } from '@/entities/event/model/eventStore';
import type { CalendarEvent, RepeatType } from '@/entities/event/model/types';
import { getErrorMessage } from '@/shared/api/getErrorMessage';


function formatTime12h(time24: string): string {
  const [hStr, mStr] = time24.split(':');
  const h = Number(hStr ?? 0);
  const m = mStr ?? '00';
  const period = h >= 12 ? 'pm' : 'am';
  const hour12 = h % 12 === 0 ? 12 : h % 12;
  return `${hour12}:${m} ${period}`;
}

const TIME_OPTIONS = Array.from({ length: 96 }, (_, index) => {
  const hours = String(Math.floor(index / 4)).padStart(2, '0');
  const minutes = String((index % 4) * 15).padStart(2, '0');
  const value = `${hours}:${minutes}`;
  return { value, label: formatTime12h(value) };
});

interface EventModalProps {
  isOpen: boolean;
  event?: CalendarEvent | null;
  initialDate?: Date;
  initialStartTime?: string;
  initialEndTime?: string;
  onClose: () => void;
}

type OpenDropdown = 'date' | 'start' | 'end' | 'repeat' | 'calendar' | null;

export function EventModal({
  isOpen,
  event,
  initialDate,
  initialStartTime = '09:00',
  initialEndTime = '10:00',
  onClose,
}: EventModalProps) {
  const calendars = useCalendarStore((s) => s.calendars);
  const selectedDate = useCalendarStore((s) => s.selectedDate);
  const addEvent = useEventStore((s) => s.addEvent);
  const editEvent = useEventStore((s) => s.editEvent);

  const defaultCalendarId =
    calendars.find((c) => c.isDefault)?.id ?? calendars[0]?.id ?? '';

  const [title, setTitle] = useState('');
  const [date, setDate] = useState(() => format(new Date(), 'yyyy-MM-dd'));
  const [startTime, setStartTime] = useState(initialStartTime);
  const [endTime, setEndTime] = useState(initialEndTime);
  const [isAllDay, setIsAllDay] = useState(false);
  const [repeat, setRepeat] = useState<RepeatType>('none');
  const [calendarId, setCalendarId] = useState(defaultCalendarId);
  const [description, setDescription] = useState('');
  const [openDropdown, setOpenDropdown] = useState<OpenDropdown>(null);
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (!isOpen) return;

    if (event) {
      setTitle(event.title);
      setDate(event.date);
      setStartTime(event.startTime || '09:00');
      setEndTime(event.endTime || '10:00');
      setIsAllDay(event.isAllDay);
      setRepeat(event.repeat);
      setCalendarId(event.calendarId);
      setDescription(event.description ?? '');
    } else {
      setTitle('');
      setDate(format(initialDate ?? selectedDate, 'yyyy-MM-dd'));
      setStartTime(initialStartTime);
      setEndTime(initialEndTime);
      setIsAllDay(false);
      setRepeat('none');
      setCalendarId(defaultCalendarId);
      setDescription('');
    }
    setOpenDropdown(null);
    setError(null);
  }, [
    isOpen,
    event,
    initialDate,
    initialStartTime,
    initialEndTime,
    selectedDate,
    defaultCalendarId,
  ]);

  useEffect(() => {
    if (!openDropdown) return;
    const handlePointerDown = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      if (!target.closest('[data-dropdown-root]')) {
        setOpenDropdown(null);
      }
    };
    document.addEventListener('mousedown', handlePointerDown);
    return () => document.removeEventListener('mousedown', handlePointerDown);
  }, [openDropdown]);

  useEffect(() => {
    if (openDropdown !== 'start' && openDropdown !== 'end') return;
    const selectedBtn = formRef.current?.querySelector<HTMLElement>(
      '[data-selected-time="true"]',
    );
    selectedBtn?.scrollIntoView({ block: 'center' });
  }, [openDropdown]);

  const parsedDate = parseISO(date);
  const formattedDateLabel = format(parsedDate, 'EEEE, MMMM d');
  const weekdayName = format(parsedDate, 'EEEE');
  const monthDayName = format(parsedDate, 'MMMM d');

  const repeatOptions: { value: RepeatType; label: string }[] = [
    { value: 'none', label: 'Does not repeat' },
    { value: 'daily', label: 'Daily' },
    { value: 'weekly', label: `Weekly on ${weekdayName}` },
    { value: 'monthly', label: 'Monthly' },
    { value: 'annually', label: `Annually on ${monthDayName}` },
    { value: 'weekdays', label: 'Every weekday (Mon–Fri)' },
  ];

  const selectedRepeatLabel =
    repeatOptions.find((opt) => opt.value === repeat)?.label ?? 'Does not repeat';
  const selectedCalendar =
    calendars.find((c) => c.id === calendarId) ?? calendars[0];

  const toggleDropdown = (name: Exclude<OpenDropdown, null>) => {
    setOpenDropdown((prev) => (prev === name ? null : name));
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      setError('Enter event title');
      return;
    }
    if (!calendarId) {
      setError('Select a calendar');
      return;
    }
    if (!isAllDay && startTime >= endTime) {
      setError('End time must be after start time');
      return;
    }

    setIsSubmitting(true);
    try {
      const payload = {
        calendarId,
        title: title.trim(),
        description: description.trim(),
        date,
        startTime: isAllDay ? '' : startTime,
        endTime: isAllDay ? '' : endTime,
        isAllDay,
        repeat,
      };

      if (event) {
        await editEvent(event.id, payload);
      } else {
        await addEvent(payload);
      }
      onClose();
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to save event'));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Modal
      title={event ? 'Edit event' : 'Create event'}
      isOpen={isOpen}
      onClose={onClose}
    >
      <form ref={formRef} onSubmit={handleSubmit} className="flex flex-col gap-5 pt-1">
        <div className="flex items-start gap-3">
          <Type size={16} className="mt-5 shrink-0 text-[#5b5f6e]" />
          <div className="flex-1 min-w-0">
            <Input
              label="Title"
              placeholder="Enter title"
              value={title}
              onChange={(e) => {
                setTitle(e.target.value);
                if (error) setError(null);
              }}
            />
          </div>
        </div>

        <div className="flex items-start gap-3">
          <Clock size={16} className="mt-5 shrink-0 text-[#5b5f6e]" />
          <div className="flex-1 flex flex-col gap-4 min-w-0">
            <div className="grid grid-cols-1 sm:grid-cols-[1.15fr_1fr] gap-4 items-end">
              <div className="relative" data-dropdown-root>
                <span className="block text-[11px] font-bold text-[#323749]">Date</span>
                <button
                  type="button"
                  onClick={() => toggleDropdown('date')}
                  className="w-full pt-1 pb-2 border-b border-[#858585] text-left text-[15px] text-[#323749] hover:border-[#323749] cursor-pointer truncate"
                >
                  {formattedDateLabel}
                </button>

                {openDropdown === 'date' && (
                  <div className="absolute left-0 top-full mt-2 z-50">
                    <DatePicker
                      key={date}
                      defaultValue={parsedDate}
                      onDateChange={(picked) => {
                        setDate(format(picked, 'yyyy-MM-dd'));
                        setOpenDropdown(null);
                      }}
                    />
                  </div>
                )}
              </div>

              <div className={isAllDay ? 'opacity-40 pointer-events-none' : ''}>
                <span className="block text-[11px] font-bold text-[#323749]">Time</span>
                <div className="flex items-end gap-2">
                  <div className="relative flex-1" data-dropdown-root>
                    <button
                      type="button"
                      onClick={() => toggleDropdown('start')}
                      className="w-full pt-1 pb-2 border-b border-[#858585] text-left text-[15px] text-[#323749] hover:border-[#323749] cursor-pointer whitespace-nowrap"
                    >
                      {formatTime12h(startTime)}
                    </button>

                    {openDropdown === 'start' && (
                      <ul className="absolute left-0 top-full mt-1 z-50 w-28 max-h-48 overflow-y-auto rounded-lg border border-[#dedfe5] bg-white py-1 shadow-[0_6px_18px_rgba(0,0,0,0.12)]">
                        {TIME_OPTIONS.map((opt) => (
                          <li key={opt.value}>
                            <button
                              type="button"
                              data-selected-time={opt.value === startTime ? 'true' : undefined}
                              onClick={() => {
                                setStartTime(opt.value);
                                setOpenDropdown(null);
                              }}
                              className={[
                                'w-full px-3 py-1.5 text-left text-sm cursor-pointer hover:bg-gray-100',
                                opt.value === startTime ? 'bg-gray-100 font-medium' : '',
                              ].join(' ')}
                            >
                              {opt.label}
                            </button>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>

                  <span className="pb-2 text-gray-400">–</span>

                  <div className="relative flex-1" data-dropdown-root>
                    <button
                      type="button"
                      onClick={() => toggleDropdown('end')}
                      className="w-full pt-1 pb-2 border-b border-[#858585] text-left text-[15px] text-[#323749] hover:border-[#323749] cursor-pointer whitespace-nowrap"
                    >
                      {formatTime12h(endTime)}
                    </button>

                    {openDropdown === 'end' && (
                      <ul className="absolute right-0 top-full mt-1 z-50 w-28 max-h-48 overflow-y-auto rounded-lg border border-[#dedfe5] bg-white py-1 shadow-[0_6px_18px_rgba(0,0,0,0.12)]">
                        {TIME_OPTIONS.map((opt) => (
                          <li key={opt.value}>
                            <button
                              type="button"
                              data-selected-time={opt.value === endTime ? 'true' : undefined}
                              onClick={() => {
                                setEndTime(opt.value);
                                setOpenDropdown(null);
                              }}
                              className={[
                                'w-full px-3 py-1.5 text-left text-sm cursor-pointer hover:bg-gray-100',
                                opt.value === endTime ? 'bg-gray-100 font-medium' : '',
                              ].join(' ')}
                            >
                              {opt.label}
                            </button>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-5">
              <Checkbox
                label="All day"
                checked={isAllDay}
                onChange={(e) => setIsAllDay(e.target.checked)}
              />

              <div className="relative min-w-42.5" data-dropdown-root>
                <button
                  type="button"
                  onClick={() => toggleDropdown('repeat')}
                  className="w-full pb-1.5 border-b border-[#858585] flex items-center justify-between gap-2 text-sm text-[#323749] hover:border-[#323749] cursor-pointer"
                >
                  <span className="truncate">{selectedRepeatLabel}</span>
                  <ChevronDown size={15} className="shrink-0 text-[#5b5f6e]" />
                </button>

                {openDropdown === 'repeat' && (
                  <ul className="absolute left-0 top-full mt-1 z-50 min-w-52.5 rounded-lg border border-[#dedfe5] bg-white py-1 shadow-[0_6px_18px_rgba(0,0,0,0.12)]">
                    {repeatOptions.map((opt) => (
                      <li key={opt.value}>
                        <button
                          type="button"
                          onClick={() => {
                            setRepeat(opt.value);
                            setOpenDropdown(null);
                          }}
                          className={[
                            'w-full px-3 py-2 text-left text-sm cursor-pointer hover:bg-gray-100',
                            opt.value === repeat ? 'bg-gray-100 font-medium' : '',
                          ].join(' ')}
                        >
                          {opt.label}
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          </div>
        </div>

        <div className="flex items-start gap-3">
          <CalendarIcon size={16} className="mt-5 shrink-0 text-[#5b5f6e]" />
          <div className="relative flex-1 min-w-0" data-dropdown-root>
            <span className="block text-[11px] font-bold text-[#323749]">Calendar</span>
            <button
              type="button"
              onClick={() => toggleDropdown('calendar')}
              className="w-full pt-1 pb-2 border-b border-[#858585] flex items-center justify-between gap-2 text-[15px] text-[#323749] hover:border-[#323749] cursor-pointer"
            >
              <span className="flex items-center gap-2.5 min-w-0">
                <span
                  className="h-3.5 w-3.5 shrink-0 rounded-[3px]"
                  style={{ backgroundColor: selectedCalendar?.color ?? '#439BDF' }}
                />
                <span className="truncate">
                  {selectedCalendar?.title ?? 'Select calendar'}
                </span>
              </span>
              <ChevronDown size={16} className="shrink-0 text-[#5b5f6e]" />
            </button>

            {openDropdown === 'calendar' && (
              <ul className="absolute left-0 right-0 top-full mt-1 z-50 max-h-48 overflow-y-auto rounded-lg border border-[#dedfe5] bg-white py-1 shadow-[0_6px_18px_rgba(0,0,0,0.12)]">
                {calendars.map((cal) => (
                  <li key={cal.id}>
                    <button
                      type="button"
                      onClick={() => {
                        setCalendarId(cal.id);
                        setOpenDropdown(null);
                      }}
                      className={[
                        'w-full px-3 py-2 flex items-center gap-2.5 text-left text-sm cursor-pointer hover:bg-gray-100',
                        cal.id === calendarId ? 'bg-gray-100 font-medium' : '',
                      ].join(' ')}
                    >
                      <span
                        className="h-3.5 w-3.5 shrink-0 rounded-[3px]"
                        style={{ backgroundColor: cal.color }}
                      />
                      <span className="truncate">{cal.title}</span>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>

        <div className="flex items-start gap-3">
          <AlignLeft size={16} className="mt-5 shrink-0 text-[#5b5f6e]" />
          <div className="flex-1 min-w-0">
            <Textarea
              label="Description"
              placeholder="Enter description"
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>
        </div>

        {error && <p className="text-sm text-red-600">{error}</p>}

        <div className="flex justify-end pt-1">
          <Button type="submit" variant="primary" disabled={isSubmitting}>
            {isSubmitting ? 'Saving...' : 'Save'}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
