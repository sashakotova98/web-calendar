import { useEffect, useRef, useState } from 'react';
import { format, isToday } from 'date-fns';
import { useCalendarStore } from '@/entities/calendar/model/calendarStore';
import { layoutDayEvents } from '@/entities/event/lib/layoutEvents';
import { doesEventOccurOnDate } from '@/entities/event/lib/repeatEvents';
import { useEventStore } from '@/entities/event/model/eventStore';
import type { CalendarEvent } from '@/entities/event/model/types';

const HOURS = Array.from({ length: 24 }, (_, i) => i);
const HOUR_HEIGHT = 60;

function formatHourLabel(hour: number): string {
  if (hour === 0) return '';
  if (hour === 12) return '12 pm';
  return hour < 12 ? `${hour} am` : `${hour - 12} pm`;
}

function formatTime12h(time24: string): string {
  const [hStr, mStr] = time24.split(':');
  const h = Number(hStr ?? 0);
  const m = mStr ?? '00';
  const period = h >= 12 ? 'pm' : 'am';
  const hour12 = h % 12 === 0 ? 12 : h % 12;
  return `${hour12}:${m} ${period}`;
}

interface DayViewProps {
  onSelectEvent: (event: CalendarEvent, occurrenceDate: Date) => void;
  onSelectSlot: (date: Date, startTime: string, endTime: string) => void;
}

export function DayView({ onSelectEvent, onSelectSlot }: DayViewProps) {
  const selectedDate = useCalendarStore((s) => s.selectedDate);
  const calendars = useCalendarStore((s) => s.calendars);
  const events = useEventStore((s) => s.events);

  const [now, setNow] = useState(() => new Date());
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 60_000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollTop = 6 * HOUR_HEIGHT - 24;
    }
  }, []);

  const visibleCalendarMap = new Map(
    calendars.filter((c) => c.isVisible).map((c) => [c.id, c]),
  );

  const dayEvents = events.filter(
    (ev) =>
      doesEventOccurOnDate(ev, selectedDate) &&
      visibleCalendarMap.has(ev.calendarId),
  );
  const allDayEvents = dayEvents.filter((ev) => ev.isAllDay);
  const positionedEvents = layoutDayEvents(dayEvents.filter((ev) => !ev.isAllDay));

  const showToday = isToday(selectedDate);
  const currentMinutes = now.getHours() * 60 + now.getMinutes();

  const handleCellClick = (hour: number) => {
    const start = `${String(hour).padStart(2, '0')}:00`;
    const endHour = Math.min(hour + 1, 23);
    const end = hour === 23 ? '23:30' : `${String(endHour).padStart(2, '0')}:00`;
    onSelectSlot(selectedDate, start, end);
  };

  return (
    <div className="flex flex-col h-full rounded-xl border border-[#eceef2] bg-white shadow-[0_2px_8px_rgba(0,0,0,0.04)] overflow-hidden">
      <div className="border-b border-[#eceef2] flex">
        <div className="w-14 sm:w-20 shrink-0 border-r border-[#eceef2]" />
        <div className="flex-1 pt-2 pb-1.5 flex flex-col items-start gap-2 min-w-0">
          <div className="px-2">
            <div
              className={[
                'w-24 sm:w-28 rounded-lg py-1.5 flex flex-col items-center justify-center',
                showToday ? 'bg-[#dff5e3]' : '',
              ].join(' ')}
            >
              <span className="text-base sm:text-lg font-bold leading-tight text-[#323749]">
                {format(selectedDate, 'd')}
              </span>
              <span className="text-[11px] font-medium uppercase text-[#5b5f6e]">
                {format(selectedDate, 'EEE')}
              </span>
            </div>
          </div>

          {allDayEvents.length > 0 && (
            <div className="w-full flex flex-col gap-1 pr-1">
              {allDayEvents.map((ev) => {
                const color = visibleCalendarMap.get(ev.calendarId)?.color ?? '#439BDF';
                return (
                  <button
                    key={ev.id}
                    type="button"
                    onClick={() => onSelectEvent(ev, selectedDate)}
                    style={{ backgroundColor: `${color}45`, borderLeftColor: color }}
                    className="w-full text-left rounded-r-md border-l-4 px-2.5 py-1 text-xs font-medium text-[#323749] hover:opacity-85 cursor-pointer truncate"
                  >
                    {ev.title}
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>

      <div ref={scrollContainerRef} className="flex-1 overflow-y-auto">
        <div className="flex relative" style={{ height: 24 * HOUR_HEIGHT }}>
          <div className="w-14 sm:w-20 shrink-0 border-r border-[#eceef2]">
            {HOURS.map((hour) => (
              <div
                key={hour}
                style={{ height: HOUR_HEIGHT }}
                className="relative select-none"
              >
                <span className="absolute -top-2 right-2 sm:right-3 text-[11px] sm:text-xs text-[#5b5f6e]">
                  {formatHourLabel(hour)}
                </span>
              </div>
            ))}
          </div>

          <div className="relative flex-1 min-w-0">
            {HOURS.map((hour) => (
              <div
                key={hour}
                onClick={() => handleCellClick(hour)}
                style={{ height: HOUR_HEIGHT }}
                className="border-b border-[#eceef2] hover:bg-gray-50/70 transition-colors cursor-pointer"
              />
            ))}

            {positionedEvents.map(({ event: ev, top, height, leftPercent, widthPercent }) => {
              const color = visibleCalendarMap.get(ev.calendarId)?.color ?? '#439BDF';
              const isCompact = height < 42;

              return (
                <button
                  key={ev.id}
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onSelectEvent(ev, selectedDate);
                  }}
                  style={{
                    top,
                    height,
                    left: `${leftPercent}%`,
                    width: `calc(${widthPercent}% - 4px)`,
                    backgroundColor: `${color}40`,
                    borderLeftColor: color,
                  }}
                  className="absolute rounded-r-md border-l-4 px-2.5 py-1 flex flex-col items-start justify-start text-left overflow-hidden hover:opacity-90 cursor-pointer"
                >
                  {isCompact ? (
                    <div className="text-xs font-medium text-[#323749] truncate leading-tight">
                      {ev.title}, {formatTime12h(ev.startTime)}
                    </div>
                  ) : (
                    <>
                      <div className="text-xs sm:text-sm font-medium text-[#323749] truncate">
                        {ev.title}
                      </div>
                      <div className="text-[11px] text-[#5b5f6e] truncate">
                        {formatTime12h(ev.startTime)} - {formatTime12h(ev.endTime)}
                      </div>
                    </>
                  )}
                </button>
              );
            })}

            {showToday && (
              <div
                style={{ top: currentMinutes }}
                className="pointer-events-none absolute left-0 right-0 z-10 flex items-center"
              >
                <span className="-ml-1.5 h-2.5 w-2.5 rounded-full bg-[#e25d33]" />
                <span className="h-[1.5px] flex-1 bg-[#e25d33]" />
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
