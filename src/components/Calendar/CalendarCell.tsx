import React, { useCallback, useMemo } from 'react';
import { CalendarEvent } from './CalendarView.types';
import { formatDate, isCurrentDay, isCurrentMonth } from '../../utils/date.utils';

interface CalendarCellProps {
  day: Date;
  events: CalendarEvent[];
  currentMonth: Date;
  onDayClick: (day: Date) => void;
  onEventClick: (event: CalendarEvent) => void;
  maxEventsToShow?: number;
}

export const CalendarCell = React.memo<CalendarCellProps>(({
  day,
  events,
  currentMonth,
  onDayClick,
  onEventClick,
  maxEventsToShow = 3,
}) => {
  const isToday = isCurrentDay(day);
  const isInCurrentMonth = isCurrentMonth(day, currentMonth);
  const hasMoreEvents = events.length > maxEventsToShow;
  const visibleEvents = events.slice(0, maxEventsToShow);
  const moreCount = events.length - maxEventsToShow;

  const handleDayClick = useCallback(() => {
    onDayClick(day);
  }, [day, onDayClick]);

  const handleEventClick = useCallback(
    (e: React.MouseEvent, event: CalendarEvent) => {
      e.stopPropagation();
      onEventClick(event);
    },
    [onEventClick]
  );

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        handleDayClick();
      }
    },
    [handleDayClick]
  );

  const cellStyles = useMemo(() => {
    const base = 'min-h-[100px] md:min-h-[120px] p-2 border border-gray-200 dark:border-gray-700 cursor-pointer transition-all duration-200';
    const monthStyle = isInCurrentMonth ? 'bg-white dark:bg-gray-800 hover:bg-gray-50 dark:hover:bg-gray-700 hover:shadow-md' : 'bg-gray-50 dark:bg-gray-900 hover:bg-gray-100 dark:hover:bg-gray-800';
    const focusStyle = 'focus:outline-none focus:ring-2 focus:ring-inset focus:ring-primary-500';

    return `${base} ${monthStyle} ${focusStyle}`;
  }, [isInCurrentMonth]);

  const dayNumberStyles = useMemo(() => {
    const base = 'inline-flex items-center justify-center w-8 h-8 text-sm font-semibold rounded-full transition-all duration-200';
    const colorStyle = isInCurrentMonth ? 'text-gray-900 dark:text-gray-100' : 'text-gray-400 dark:text-gray-600';
    const todayStyle = isToday ? 'bg-primary-500 text-white shadow-md scale-110' : '';

    return `${base} ${colorStyle} ${todayStyle}`;
  }, [isInCurrentMonth, isToday]);

  return (
    <div
      className={cellStyles}
      onClick={handleDayClick}
      onKeyDown={handleKeyDown}
      tabIndex={0}
      role="button"
      aria-label={`${formatDate(day, 'MMMM d, yyyy')}, ${events.length} event${events.length !== 1 ? 's' : ''}`}
    >
      <div className="flex flex-col h-full">
        <div className="flex justify-end mb-1">
          <span className={dayNumberStyles}>
            {formatDate(day, 'd')}
          </span>
        </div>

        <div className="flex-1 space-y-1 overflow-hidden">
          {visibleEvents.map(event => (
            <div
              key={event.id}
              className="px-2 py-1 text-xs font-medium text-white rounded truncate cursor-pointer hover:opacity-90 hover:scale-105 hover:shadow-md focus:outline-none focus:ring-2 focus:ring-primary-500 transition-all duration-150"
              style={{
                backgroundColor: event.color || '#0ea5e9'
              }}
              onClick={(e) => handleEventClick(e, event)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  e.stopPropagation();
                  onEventClick(event);
                }
              }}
              tabIndex={0}
              role="button"
              aria-label={`Event: ${event.title}`}
            >
              {event.title}
            </div>
          ))}

          {hasMoreEvents && (
            <div className="px-2 py-1 text-xs font-medium text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300 transition-colors">
              +{moreCount} more
            </div>
          )}
        </div>
      </div>
    </div>
  );
});

CalendarCell.displayName = 'CalendarCell';
