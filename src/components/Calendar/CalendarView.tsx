import React, { useState, useCallback, useMemo } from 'react';
import { CalendarViewProps, CalendarEvent } from './CalendarView.types';
import { MonthView } from './MonthView';
import { WeekView } from './WeekView';
import { EventModal } from './EventModal';
import { Button } from '../primitives/Button';
import { useCalendar } from '../../hooks/useCalendar';
import { useTheme } from '../../hooks/useTheme';
import { formatDate, createDateTime } from '../../utils/date.utils';

export const CalendarView = React.memo<CalendarViewProps>(({
  events,
  onEventAdd,
  onEventUpdate,
  onEventDelete,
  initialView = 'month',
  initialDate = new Date(),
}) => {
  const {
    currentDate,
    viewType,
    displayDays,
    goToToday,
    goToNext,
    goToPrevious,
    setViewType,
  } = useCalendar(initialDate, initialView);

  const { theme, toggleTheme } = useTheme();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedEvent, setSelectedEvent] = useState<CalendarEvent | undefined>();
  const [selectedDate, setSelectedDate] = useState<Date | undefined>();

  const handleDayClick = useCallback((day: Date) => {
    setSelectedDate(day);
    setSelectedEvent(undefined);
    setIsModalOpen(true);
  }, []);

  const handleTimeSlotClick = useCallback((day: Date, hour: number) => {
    setSelectedDate(createDateTime(day, hour, 0));
    setSelectedEvent(undefined);
    setIsModalOpen(true);
  }, []);

  const handleEventClick = useCallback((event: CalendarEvent) => {
    setSelectedEvent(event);
    setSelectedDate(undefined);
    setIsModalOpen(true);
  }, []);

  const handleModalClose = useCallback(() => {
    setIsModalOpen(false);
    setSelectedEvent(undefined);
    setSelectedDate(undefined);
  }, []);

  const handleEventSave = useCallback(
    (event: CalendarEvent | Omit<CalendarEvent, 'id'>) => {
      if ('id' in event) {
        onEventUpdate(event.id, event);
      } else {
        onEventAdd(event as CalendarEvent);
      }
    },
    [onEventAdd, onEventUpdate]
  );

  const handleEventDelete = useCallback(() => {
    if (selectedEvent) {
      onEventDelete(selectedEvent.id);
    }
  }, [selectedEvent, onEventDelete]);

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (e.target !== e.currentTarget) return;

      switch (e.key) {
        case 'ArrowLeft':
          e.preventDefault();
          goToPrevious();
          break;
        case 'ArrowRight':
          e.preventDefault();
          goToNext();
          break;
        case 't':
        case 'T':
          e.preventDefault();
          goToToday();
          break;
        case 'm':
        case 'M':
          e.preventDefault();
          setViewType('month');
          break;
        case 'w':
        case 'W':
          e.preventDefault();
          setViewType('week');
          break;
      }
    },
    [goToPrevious, goToNext, goToToday, setViewType]
  );

  const headerTitle = useMemo(() => {
    if (viewType === 'month') {
      return formatDate(currentDate, 'MMMM yyyy');
    } else {
      const firstDay = displayDays[0];
      const lastDay = displayDays[6];
      if (firstDay.getMonth() === lastDay.getMonth()) {
        return formatDate(firstDay, 'MMMM yyyy');
      } else {
        return `${formatDate(firstDay, 'MMM d')} - ${formatDate(lastDay, 'MMM d, yyyy')}`;
      }
    }
  }, [currentDate, viewType, displayDays]);

  return (
    <div
      className="flex flex-col h-full max-w-7xl w-full bg-white dark:bg-gray-800 rounded-xl overflow-hidden shadow-lg animate-slideUp transition-colors duration-300"
      onKeyDown={handleKeyDown}
      tabIndex={0}
      role="application"
      aria-label="Calendar application"
    >
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-6 border-b border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900">
        <div className="flex items-center gap-4">
          <h1 className="text-2xl md:text-3xl font-bold text-gray-900 dark:text-white">{headerTitle}</h1>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Dark mode toggle */}
          <button
            onClick={toggleTheme}
            className="p-2 text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700 rounded-lg transition-all duration-200 hover:scale-110"
            aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
          >
            {theme === 'light' ? (
              <svg className="w-5 h-5" fill="none" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" viewBox="0 0 24 24" stroke="currentColor">
                <path d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" />
              </svg>
            ) : (
              <svg className="w-5 h-5" fill="none" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" viewBox="0 0 24 24" stroke="currentColor">
                <path d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" />
              </svg>
            )}
          </button>

          {/* View toggles */}
          <div className="flex gap-1 bg-gray-200 dark:bg-gray-700 rounded-lg p-1">
            <button
              onClick={() => setViewType('month')}
              className={`px-3 py-1.5 text-sm font-medium rounded-md transition-all duration-200 ${
                viewType === 'month'
                  ? 'bg-white dark:bg-gray-600 text-gray-900 dark:text-white shadow-sm scale-105'
                  : 'text-gray-700 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white hover:bg-gray-50 dark:hover:bg-gray-600'
              }`}
              aria-label="Month view"
              aria-pressed={viewType === 'month'}
            >
              Month
            </button>
            <button
              onClick={() => setViewType('week')}
              className={`px-3 py-1.5 text-sm font-medium rounded-md transition-all duration-200 ${
                viewType === 'week'
                  ? 'bg-white dark:bg-gray-600 text-gray-900 dark:text-white shadow-sm scale-105'
                  : 'text-gray-700 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white hover:bg-gray-50 dark:hover:bg-gray-600'
              }`}
              aria-label="Week view"
              aria-pressed={viewType === 'week'}
            >
              Week
            </button>
          </div>

          {/* Navigation */}
          <div className="flex items-center gap-2">
            <Button
              onClick={goToPrevious}
              variant="ghost"
              size="sm"
              aria-label={`Previous ${viewType}`}
            >
              <svg
                className="w-5 h-5"
                fill="none"
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path d="M15 19l-7-7 7-7" />
              </svg>
            </Button>

            <Button onClick={goToToday} variant="secondary" size="sm">
              Today
            </Button>

            <Button
              onClick={goToNext}
              variant="ghost"
              size="sm"
              aria-label={`Next ${viewType}`}
            >
              <svg
                className="w-5 h-5"
                fill="none"
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path d="M9 5l7 7-7 7" />
              </svg>
            </Button>
          </div>
        </div>
      </div>

      {/* Calendar view */}
      <div className="flex-1 overflow-hidden">
        {viewType === 'month' ? (
          <MonthView
            days={displayDays}
            events={events}
            currentMonth={currentDate}
            onDayClick={handleDayClick}
            onEventClick={handleEventClick}
          />
        ) : (
          <WeekView
            days={displayDays}
            events={events}
            onEventClick={handleEventClick}
            onEventUpdate={onEventUpdate}
            onTimeSlotClick={handleTimeSlotClick}
          />
        )}
      </div>

      {/* Event modal */}
      <EventModal
        isOpen={isModalOpen}
        onClose={handleModalClose}
        onSave={handleEventSave}
        onDelete={selectedEvent ? handleEventDelete : undefined}
        event={selectedEvent}
        initialDate={selectedDate}
      />

      {/* Keyboard shortcuts hint */}
      <div className="hidden md:block absolute bottom-8 right-8 bg-gray-800 text-white text-xs px-4 py-3 rounded-lg shadow-lg animate-fadeIn hover:scale-105 transition-transform duration-200">
        <div className="font-semibold mb-1">⌨️ Keyboard Shortcuts</div>
        <div className="text-gray-300">← → Navigate | T Today | M Month | W Week</div>
      </div>
    </div>
  );
});

CalendarView.displayName = 'CalendarView';
