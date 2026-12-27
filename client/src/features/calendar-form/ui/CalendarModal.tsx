import { useEffect, useState, type FormEvent } from 'react';
import { Palette, Type } from 'lucide-react';
import { Button, ColourPicker, Input, ModalContent } from 'ui-kit';
import { useCalendarStore } from '@/entities/calendar/model/calendarStore';
import type { Calendar } from '@/entities/calendar/model/types';
import { getErrorMessage } from '@/shared/api/getErrorMessage';

const CALENDAR_COLORS = [
  { label: 'Purple', value: '#9F2957' },
  { label: 'Red', value: '#D90056' },
  { label: 'Orange', value: '#E25D33' },
  { label: 'Yellow', value: '#DFC45A' },
  { label: 'Green', value: '#B8C42F' },
  { label: 'Mint', value: '#16AF6E' },
  { label: 'Teal', value: '#429488' },
  { label: 'Cyan', value: '#397E49' },
  { label: 'Blue', value: '#439BDF' },
  { label: 'Indigo', value: '#4254AF' },
  { label: 'Violet', value: '#6C7AC4' },
  { label: 'Plum', value: '#8332A4' },
] as const;

interface CalendarModalProps {
  isOpen: boolean;
  calendar?: Calendar | null;
  onClose: () => void;
}

export function CalendarModal({ isOpen, calendar, onClose }: CalendarModalProps) {
  const addCalendar = useCalendarStore((s) => s.addCalendar);
  const editCalendar = useCalendarStore((s) => s.editCalendar);

  const [title, setTitle] = useState('');
  const [color, setColor] = useState<string>(CALENDAR_COLORS[8].value);
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setTitle(calendar?.title ?? '');
      setColor(calendar?.color ?? CALENDAR_COLORS[8].value);
      setError(null);
    }
  }, [isOpen, calendar]);

  if (!isOpen) return null;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      setError('Enter calendar title');
      return;
    }

    setIsSubmitting(true);
    try {
      if (calendar) {
        await editCalendar(calendar.id, { title: title.trim(), color });
      } else {
        await addCalendar({ title: title.trim(), color });
      }
      onClose();
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to save calendar'));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="mt-2 rounded-xl bg-white shadow-[0_8px_24px_rgba(0,0,0,0.12)] border border-gray-100">
      <ModalContent
        title={calendar ? 'Edit calendar' : 'Create calendar'}
        onClose={onClose}
      >
        <form onSubmit={handleSubmit} className="flex flex-col gap-5">
          <div className="flex items-start gap-3">
            <Type size={16} className="mt-5 shrink-0 text-[#5b5f6e]" aria-hidden="true" />
            <div className="flex-1 min-w-0">
              <Input
                label="Title"
                placeholder="Enter title"
                value={title}
                onChange={(e) => {
                  setTitle(e.target.value);
                  if (error) setError(null);
                }}
                error={error ?? undefined}
              />
            </div>
          </div>

          <div className="flex items-start gap-3">
            <Palette size={16} className="mt-5 shrink-0 text-[#5b5f6e]" aria-hidden="true" />
            <div className="flex-1 min-w-0">
              <ColourPicker
                key={calendar?.id ?? 'new'}
                label="Colour"
                colours={CALENDAR_COLORS}
                defaultValue={color}
                onColourChange={setColor}
              />
            </div>
          </div>

          <div className="flex justify-end pt-1">
            <Button type="submit" variant="primary" disabled={isSubmitting}>
              {isSubmitting ? 'Saving...' : 'Save'}
            </Button>
          </div>
        </form>
      </ModalContent>
    </div>
  );
}
