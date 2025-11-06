import React, { useCallback } from 'react';
import { CalendarEvent } from './CalendarView.types';
import { CalendarCell } from './CalendarCell';
import { getEventsForDay } from '../../utils/date.utils';

interface MonthViewProps {
  days: Date[];
  events: CalendarEvent[];
  currentMonth: Date;
  onDayClick: (day: Date) => void;
  onEventClick: (event: CalendarEvent) => void;
}

const WEEK_DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export const MonthView = React.memo<MonthViewProps>(({
  days,
  events,
  currentMonth,
  onDayClick,
  onEventClick,
}) => {
  const getEventsForDayMemo = useCallback(
    (day: Date) => getEventsForDay(events, day),
    [events]
  );

  return (
    <div className="flex flex-col h-full">
      {/* Week day headers */}
      <div className="grid grid-cols-7 bg-gray-100 dark:bg-gray-800 border-b border-gray-300 dark:border-gray-600">
        {WEEK_DAYS.map((day) => (
          <div
            key={day}
            className="px-2 py-3 text-center text-sm font-semibold text-gray-700 dark:text-gray-300"
            role="columnheader"
          >
            <span className="hidden md:inline">{day}</span>
            <span className="md:hidden">{day.charAt(0)}</span>
          </div>
        ))}
      </div>

      {/* Calendar grid */}
      <div className="flex-1 overflow-auto">
        <div className="grid grid-cols-7 auto-rows-fr bg-gray-50 dark:bg-gray-900" role="grid">
          {days.map((day) => {
            const dayEvents = getEventsForDayMemo(day);
            return (
              <CalendarCell
                key={day.toISOString()}
                day={day}
                events={dayEvents}
                currentMonth={currentMonth}
                onDayClick={onDayClick}
                onEventClick={onEventClick}
              />
            );
          })}
        </div>
      </div>
    </div>
  );
});

MonthView.displayName = 'MonthView';
