import React, { useState, useCallback, useRef } from 'react';
import { CalendarEvent } from './CalendarView.types';
import {
  getEventsForDay,
  getHoursOfDay,
  formatDate,
  getEventPositionAndHeight,
  sortEventsByStartTime,
} from '../../utils/date.utils';

interface WeekViewProps {
  days: Date[];
  events: CalendarEvent[];
  onEventClick: (event: CalendarEvent) => void;
  onEventUpdate: (id: string, updates: Partial<CalendarEvent>) => void;
  onTimeSlotClick: (day: Date, hour: number) => void;
}

const WEEK_DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const HOURS = getHoursOfDay();
const HOUR_HEIGHT = 60; // pixels per hour

interface DragState {
  eventId: string;
  startY: number;
  startDay: Date;
  originalStart: Date;
  originalEnd: Date;
}

export const WeekView = React.memo<WeekViewProps>(({
  days,
  events,
  onEventClick,
  onEventUpdate,
  onTimeSlotClick,
}) => {
  const [dragState, setDragState] = useState<DragState | null>(null);
  const [creatingEvent, setCreatingEvent] = useState<{
    day: Date;
    startHour: number;
    currentHour: number;
  } | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const handleTimeSlotMouseDown = useCallback(
    (day: Date, hour: number, e: React.MouseEvent) => {
      if (e.button !== 0) return; // Only left click
      setCreatingEvent({ day, startHour: hour, currentHour: hour });
    },
    []
  );

  const handleTimeSlotMouseMove = useCallback(
    (day: Date, hour: number) => {
      if (creatingEvent && creatingEvent.day.getTime() === day.getTime()) {
        setCreatingEvent(prev => prev ? { ...prev, currentHour: hour } : null);
      }
    },
    [creatingEvent]
  );

  const handleTimeSlotMouseUp = useCallback(
    (day: Date, hour: number) => {
      if (creatingEvent && creatingEvent.day.getTime() === day.getTime()) {
        const startHour = Math.min(creatingEvent.startHour, hour);
        onTimeSlotClick(day, startHour);
        setCreatingEvent(null);
      }
    },
    [creatingEvent, onTimeSlotClick]
  );

  const handleEventMouseDown = useCallback(
    (event: CalendarEvent, day: Date, e: React.MouseEvent) => {
      e.stopPropagation();
      if (e.button !== 0) return;

      setDragState({
        eventId: event.id,
        startY: e.clientY,
        startDay: day,
        originalStart: event.startDate,
        originalEnd: event.endDate,
      });
    },
    []
  );

  const handleMouseMove = useCallback(
    (e: MouseEvent) => {
      if (!dragState) return;

      const deltaY = e.clientY - dragState.startY;
      const deltaHours = Math.round(deltaY / HOUR_HEIGHT);

      if (deltaHours !== 0) {
        const duration =
          dragState.originalEnd.getTime() - dragState.originalStart.getTime();
        const newStart = new Date(
          dragState.originalStart.getTime() + deltaHours * 60 * 60 * 1000
        );
        const newEnd = new Date(newStart.getTime() + duration);

        onEventUpdate(dragState.eventId, {
          startDate: newStart,
          endDate: newEnd,
        });
      }
    },
    [dragState, onEventUpdate]
  );

  const handleMouseUp = useCallback(() => {
    setDragState(null);
  }, []);

  React.useEffect(() => {
    if (dragState) {
      document.addEventListener('mousemove', handleMouseMove);
      document.addEventListener('mouseup', handleMouseUp);
      return () => {
        document.removeEventListener('mousemove', handleMouseMove);
        document.removeEventListener('mouseup', handleMouseUp);
      };
    }
  }, [dragState, handleMouseMove, handleMouseUp]);

  const getEventsForDayMemo = useCallback(
    (day: Date) => {
      const dayEvents = getEventsForDay(events, day);
      return sortEventsByStartTime(dayEvents);
    },
    [events]
  );

  return (
    <div
      ref={containerRef}
      className="flex flex-col h-full overflow-hidden"
    >
      {/* Day headers */}
      <div className="flex bg-gray-100 dark:bg-gray-800 border-b border-gray-300 dark:border-gray-600 sticky top-0 z-10">
        <div className="w-16 flex-shrink-0 border-r border-gray-300 dark:border-gray-600" />
        {days.map((day, index) => (
          <div
            key={day.toISOString()}
            className="flex-1 min-w-0 px-2 py-3 text-center border-r border-gray-200 dark:border-gray-700 last:border-r-0"
          >
            <div className="text-xs font-medium text-gray-600 dark:text-gray-400">
              {WEEK_DAYS[index]}
            </div>
            <div className="text-sm font-semibold text-gray-900 dark:text-gray-100 mt-1">
              {formatDate(day, 'd')}
            </div>
          </div>
        ))}
      </div>

      {/* Time grid */}
      <div className="flex-1 overflow-auto">
        <div className="flex relative">
          {/* Time labels */}
          <div className="w-16 flex-shrink-0 border-r border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-900">
            {HOURS.map((hour) => (
              <div
                key={hour}
                className="relative border-b border-gray-200 dark:border-gray-700"
                style={{ height: `${HOUR_HEIGHT}px` }}
              >
                <span className="absolute -top-2 right-2 text-xs text-gray-500 dark:text-gray-400">
                  {hour.toString().padStart(2, '0')}:00
                </span>
              </div>
            ))}
          </div>

          {/* Day columns */}
          <div className="flex-1 flex">
            {days.map((day) => {
              const dayEvents = getEventsForDayMemo(day);

              return (
                <div
                  key={day.toISOString()}
                  className="flex-1 relative border-r border-gray-200 dark:border-gray-700 last:border-r-0"
                >
                  {/* Hour slots */}
                  {HOURS.map((hour) => (
                    <div
                      key={hour}
                      className="border-b border-gray-200 dark:border-gray-700 hover:bg-gray-100 dark:hover:bg-gray-800 cursor-pointer transition-all duration-150"
                      style={{ height: `${HOUR_HEIGHT}px` }}
                      onMouseDown={(e) => handleTimeSlotMouseDown(day, hour, e)}
                      onMouseMove={() => handleTimeSlotMouseMove(day, hour)}
                      onMouseUp={() => handleTimeSlotMouseUp(day, hour)}
                      role="button"
                      tabIndex={0}
                      aria-label={`${formatDate(day, 'EEEE, MMMM d')} at ${hour}:00`}
                    />
                  ))}

                  {/* Events */}
                  <div className="absolute inset-0 pointer-events-none">
                    {dayEvents.map((event) => {
                      const { top, height } = getEventPositionAndHeight(event, day);
                      const isDragging = dragState?.eventId === event.id;

                      return (
                        <div
                          key={event.id}
                          className={`absolute left-1 right-1 rounded px-2 py-1 text-xs text-white overflow-hidden pointer-events-auto cursor-move transition-all duration-200 ${
                            isDragging ? 'opacity-50 scale-95' : 'hover:opacity-90 hover:shadow-lg'
                          }`}
                          style={{
                            top: `${top * HOUR_HEIGHT}px`,
                            height: `${height * HOUR_HEIGHT - 2}px`,
                            backgroundColor: event.color || '#0ea5e9',
                          }}
                          onMouseDown={(e) => handleEventMouseDown(event, day, e)}
                          onClick={() => !isDragging && onEventClick(event)}
                          role="button"
                          tabIndex={0}
                          aria-label={`Event: ${event.title}`}
                        >
                          <div className="font-medium truncate">{event.title}</div>
                          {height >= 1 && event.description && (
                            <div className="text-xs opacity-90 truncate mt-0.5">
                              {event.description}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>

                  {/* Creating event overlay */}
                  {creatingEvent && creatingEvent.day.getTime() === day.getTime() && (
                    <div
                      className="absolute left-1 right-1 bg-primary-500 opacity-30 rounded pointer-events-none"
                      style={{
                        top: `${Math.min(creatingEvent.startHour, creatingEvent.currentHour) * HOUR_HEIGHT}px`,
                        height: `${(Math.abs(creatingEvent.currentHour - creatingEvent.startHour) + 1) * HOUR_HEIGHT}px`,
                      }}
                    />
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
});

WeekView.displayName = 'WeekView';
