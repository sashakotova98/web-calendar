import { useEffect, useState, type FormEvent } from 'react';
import { format, parseISO } from 'date-fns';
import {
  AlignLeft,
  Calendar as CalendarIcon,
  Clock,
  Type,
} from 'lucide-react';
import { Button, Checkbox, DatePicker, Input, Modal, Textarea } from 'ui-kit';
import { useCalendarStore } from '@/entities/calendar/model/calendarStore';
import { useEventStore } from '@/entities/event/model/eventStore';
import type { CalendarEvent, RepeatType } from '@/entities/event/model/types';
import { getErrorMessage } from '@/shared/api/getErrorMessage';
import { formatTime12h } from '@/shared/lib/time';
import { FormSelect } from '@/shared/ui/FormSelect';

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

  const parsedDate = parseISO(date);
  const formattedDateLabel = format(parsedDate, 'EEEE, MMMM d');

  const repeatOptions: { value: RepeatType; label: string }[] = [
    { value: 'none', label: 'Does not repeat' },
    { value: 'daily', label: 'Daily' },
    { value: 'weekly', label: `Weekly on ${format(parsedDate, 'EEEE')}` },
    { value: 'monthly', label: 'Monthly' },
    { value: 'annually', label: `Annually on ${format(parsedDate, 'MMMM d')}` },
    { value: 'weekdays', label: 'Every weekday (Mon–Fri)' },
  ];

  const calendarOptions = calendars.map((cal) => ({
    value: cal.id,
    label: cal.title,
    color: cal.color,
  }));

  const toggleDropdown = (name: Exclude<OpenDropdown, null>) => {
    setOpenDropdown((prev) => (prev === name ? null : name));
  };

  const closeDropdown = () => setOpenDropdown(null);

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
      <form onSubmit={handleSubmit} className="flex flex-col gap-5 pt-1">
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
                        closeDropdown();
                      }}
                    />
                  </div>
                )}
              </div>

              <div className={isAllDay ? 'opacity-40 pointer-events-none' : ''}>
                <span className="block text-[11px] font-bold text-[#323749]">Time</span>
                <div className="flex items-end gap-2">
                  <FormSelect
                    options={TIME_OPTIONS}
                    value={startTime}
                    onChange={setStartTime}
                    isOpen={openDropdown === 'start'}
                    onToggle={() => toggleDropdown('start')}
                    onClose={closeDropdown}
                    autoScrollSelected
                    triggerClassName="pt-1 pb-2 text-[15px] whitespace-nowrap"
                    menuClassName="left-0 w-28 max-h-48"
                  />

                  <span className="pb-2 text-gray-400">–</span>

                  <FormSelect
                    options={TIME_OPTIONS}
                    value={endTime}
                    onChange={setEndTime}
                    isOpen={openDropdown === 'end'}
                    onToggle={() => toggleDropdown('end')}
                    onClose={closeDropdown}
                    autoScrollSelected
                    triggerClassName="pt-1 pb-2 text-[15px] whitespace-nowrap"
                    menuClassName="right-0 w-28 max-h-48"
                  />
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-5">
              <Checkbox
                label="All day"
                checked={isAllDay}
                onChange={(e) => setIsAllDay(e.target.checked)}
              />

              <div className="min-w-42.5">
                <FormSelect
                  options={repeatOptions}
                  value={repeat}
                  onChange={(v) => setRepeat(v as RepeatType)}
                  isOpen={openDropdown === 'repeat'}
                  onToggle={() => toggleDropdown('repeat')}
                  onClose={closeDropdown}
                  showChevron
                  triggerClassName="pb-1.5 text-sm"
                  menuClassName="left-0 min-w-[210px] max-h-56"
                />
              </div>
            </div>
          </div>
        </div>

        <div className="flex items-start gap-3">
          <CalendarIcon size={16} className="mt-5 shrink-0 text-[#5b5f6e]" />
          <FormSelect
            label="Calendar"
            placeholder="Select calendar"
            options={calendarOptions}
            value={calendarId}
            onChange={setCalendarId}
            isOpen={openDropdown === 'calendar'}
            onToggle={() => toggleDropdown('calendar')}
            onClose={closeDropdown}
            showChevron
          />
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
