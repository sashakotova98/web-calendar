import { useEffect, useRef, useState } from 'react';
import { addDays, format, subDays } from 'date-fns';
import { signOut } from 'firebase/auth';
import { ChevronLeft, ChevronRight, LogOut, Menu } from 'lucide-react';
import { Button, Dropdown } from 'ui-kit';
import logoIcon from '@/assets/home/HomePage.svg';
import { useCalendarStore } from '@/entities/calendar/model/calendarStore';
import type { ViewMode } from '@/entities/calendar/model/types';
import { useEventStore } from '@/entities/event/model/eventStore';
import { useUserStore } from '@/entities/user/model/userStore';
import { auth } from '@/shared/config/firebase';

const VIEW_OPTIONS = [
  { value: 'day', label: 'Day' },
  { value: 'week', label: 'Week' },
] as const;

interface HeaderProps {
  onToggleSidebar: () => void;
}

export function Header({ onToggleSidebar }: HeaderProps) {
  const user = useUserStore((s) => s.user);
  const selectedDate = useCalendarStore((s) => s.selectedDate);
  const viewMode = useCalendarStore((s) => s.viewMode);
  const setSelectedDate = useCalendarStore((s) => s.setSelectedDate);
  const setViewMode = useCalendarStore((s) => s.setViewMode);

  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
  const userMenuRef = useRef<HTMLDivElement>(null);

  const step = viewMode === 'week' ? 7 : 1;
  const displayName = user?.displayName || user?.email || 'User';
  const avatarLetter = displayName.charAt(0).toUpperCase();

  useEffect(() => {
    if (!isUserMenuOpen) return;

    const handleClickOutside = (event: MouseEvent) => {
      if (userMenuRef.current && !userMenuRef.current.contains(event.target as Node)) {
        setIsUserMenuOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isUserMenuOpen]);

  const handlePrev = () => setSelectedDate(subDays(selectedDate, step));
  const handleNext = () => setSelectedDate(addDays(selectedDate, step));
  const handleToday = () => setSelectedDate(new Date());
  const handleLogout = async () => {
    setIsUserMenuOpen(false);
    await signOut(auth);
    useUserStore.getState().setUser(null);
    useCalendarStore.getState().reset();
    useEventStore.getState().reset();
  };

  return (
    <header className="relative z-30 h-16 lg:h-20 bg-white px-3 sm:px-6 lg:px-8 border-b border-[#eceef2] shadow-[0_2px_8px_rgba(0,0,0,0.05)] flex items-center justify-between gap-2 sm:gap-4 lg:gap-6">
      <div className="flex items-center gap-2 sm:gap-4 lg:gap-6 min-w-0">
        <button
          type="button"
          onClick={onToggleSidebar}
          aria-label="Toggle sidebar"
          className="lg:hidden h-9 w-9 shrink-0 rounded-lg border border-[#dedfe5] bg-white text-[#323749] flex items-center justify-center hover:bg-[#f5f5f5] cursor-pointer"
        >
          <Menu size={18} />
        </button>

        <div className="hidden sm:flex items-center gap-2 lg:pr-4 shrink-0">
          <img src={logoIcon} alt="" className="h-7 lg:h-8 w-auto" aria-hidden="true" />
          <span className="hidden md:inline text-[22px] font-normal text-[#323749] tracking-tight">
            WebCalendar
          </span>
        </div>

        <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
          <Button variant="primary" onClick={handleToday}>
            Today
          </Button>

          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={handlePrev}
              aria-label="Previous"
              className="h-8 w-8 sm:h-9 sm:w-9 rounded-lg border border-[#dedfe5] bg-white text-[#323749] shadow-[0_1px_2px_rgba(0,0,0,0.06)] flex items-center justify-center hover:bg-[#f5f5f5] transition-colors cursor-pointer"
            >
              <ChevronLeft size={16} />
            </button>
            <button
              type="button"
              onClick={handleNext}
              aria-label="Next"
              className="h-8 w-8 sm:h-9 sm:w-9 rounded-lg border border-[#dedfe5] bg-white text-[#323749] shadow-[0_1px_2px_rgba(0,0,0,0.06)] flex items-center justify-center hover:bg-[#f5f5f5] transition-colors cursor-pointer"
            >
              <ChevronRight size={16} />
            </button>
          </div>
        </div>

        <h2 className="truncate text-sm sm:text-lg lg:text-[20px] font-bold text-[#323749]">
          <span className="sm:hidden">
            {format(selectedDate, viewMode === 'day' ? 'MMM d, yyyy' : 'MMM yyyy')}
          </span>
          <span className="hidden sm:inline">
            {format(selectedDate, viewMode === 'day' ? 'MMMM d, yyyy' : 'MMMM yyyy')}
          </span>
        </h2>
      </div>

      <div className="flex items-center gap-2 sm:gap-4 lg:gap-6 shrink-0">
        <div className="w-21 sm:w-23">
          <Dropdown
            key={viewMode}
            label="View"
            options={VIEW_OPTIONS}
            defaultValue={viewMode}
            onValueChange={(value) => setViewMode(value as ViewMode)}
          />
        </div>

        <div ref={userMenuRef} className="relative">
          <button
            type="button"
            onClick={() => setIsUserMenuOpen((prev) => !prev)}
            className="flex items-center gap-2 sm:gap-3 rounded-full py-1 sm:pl-2 pr-1 hover:bg-gray-50 transition-colors cursor-pointer"
          >
            <span className="hidden sm:inline text-sm font-medium text-[#323749]">
              {displayName}
            </span>
            {user?.photoURL ? (
              <img
                src={user.photoURL}
                alt={displayName}
                className="h-8 w-8 sm:h-9 sm:w-9 rounded-full object-cover"
              />
            ) : (
              <span className="h-8 w-8 sm:h-9 sm:w-9 rounded-full bg-[#67d576] text-white text-sm font-semibold flex items-center justify-center">
                {avatarLetter}
              </span>
            )}
          </button>

          {isUserMenuOpen && (
            <div className="absolute right-0 top-full mt-2 z-50">
              <button
                type="button"
                onClick={handleLogout}
                className="flex items-center gap-2 rounded-lg border border-[#dedfe5] bg-white px-4 py-2 text-sm font-medium text-[#323749] shadow-[0_4px_12px_rgba(0,0,0,0.1)] hover:bg-gray-50 whitespace-nowrap cursor-pointer"
              >
                <LogOut size={15} />
                Logout
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
