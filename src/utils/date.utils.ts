import {
  startOfMonth,
  endOfMonth,
  startOfWeek,
  endOfWeek,
  eachDayOfInterval,
  format,
  addMonths,
  subMonths,
  addWeeks,
  subWeeks,
  isSameDay,
  isSameMonth,
  isToday,
  startOfDay,
  endOfDay,
  addDays,
  setHours,
  setMinutes,
  getHours,
  getMinutes,
  areIntervalsOverlapping,
} from 'date-fns';

export interface CalendarEvent {
  id: string;
  title: string;
  description?: string;
  startDate: Date;
  endDate: Date;
  color?: string;
  category?: string;
}

/**
 * Get all days to display in month view (42 cells: 6 weeks × 7 days)
 */
export function getMonthViewDays(date: Date): Date[] {
  const monthStart = startOfMonth(date);
  const monthEnd = endOfMonth(date);
  const calendarStart = startOfWeek(monthStart, { weekStartsOn: 0 });
  const calendarEnd = endOfWeek(monthEnd, { weekStartsOn: 0 });

  return eachDayOfInterval({ start: calendarStart, end: calendarEnd });
}

/**
 * Get all days to display in week view (7 days)
 */
export function getWeekViewDays(date: Date): Date[] {
  const weekStart = startOfWeek(date, { weekStartsOn: 0 });
  const weekEnd = endOfWeek(date, { weekStartsOn: 0 });

  return eachDayOfInterval({ start: weekStart, end: weekEnd });
}

/**
 * Get hours for week view (0-23)
 */
export function getHoursOfDay(): number[] {
  return Array.from({ length: 24 }, (_, i) => i);
}

/**
 * Check if a day is in the current month
 */
export function isCurrentMonth(day: Date, currentDate: Date): boolean {
  return isSameMonth(day, currentDate);
}

/**
 * Check if a day is today
 */
export function isCurrentDay(day: Date): boolean {
  return isToday(day);
}

/**
 * Format date for display
 */
export function formatDate(date: Date, formatStr: string): string {
  return format(date, formatStr);
}

/**
 * Navigate to next month
 */
export function getNextMonth(date: Date): Date {
  return addMonths(date, 1);
}

/**
 * Navigate to previous month
 */
export function getPreviousMonth(date: Date): Date {
  return subMonths(date, 1);
}

/**
 * Navigate to next week
 */
export function getNextWeek(date: Date): Date {
  return addWeeks(date, 1);
}

/**
 * Navigate to previous week
 */
export function getPreviousWeek(date: Date): Date {
  return subWeeks(date, 1);
}

/**
 * Get events for a specific day
 */
export function getEventsForDay(events: CalendarEvent[], day: Date): CalendarEvent[] {
  const dayStart = startOfDay(day);
  const dayEnd = endOfDay(day);

  return events.filter(event => {
    return areIntervalsOverlapping(
      { start: event.startDate, end: event.endDate },
      { start: dayStart, end: dayEnd },
      { inclusive: true }
    );
  });
}

/**
 * Get events for a specific hour on a specific day
 */
export function getEventsForHour(
  events: CalendarEvent[],
  day: Date,
  hour: number
): CalendarEvent[] {
  const hourStart = setMinutes(setHours(day, hour), 0);
  const hourEnd = setMinutes(setHours(day, hour), 59);

  return events.filter(event => {
    return areIntervalsOverlapping(
      { start: event.startDate, end: event.endDate },
      { start: hourStart, end: hourEnd },
      { inclusive: true }
    );
  });
}

/**
 * Check if an event spans multiple days
 */
export function isMultiDayEvent(event: CalendarEvent): boolean {
  return !isSameDay(event.startDate, event.endDate);
}

/**
 * Get time string from date
 */
export function getTimeString(date: Date): string {
  return format(date, 'HH:mm');
}

/**
 * Create a date with specific hour and minute
 */
export function createDateTime(date: Date, hours: number, minutes: number): Date {
  return setMinutes(setHours(startOfDay(date), hours), minutes);
}

/**
 * Sort events by start time
 */
export function sortEventsByStartTime(events: CalendarEvent[]): CalendarEvent[] {
  return [...events].sort((a, b) => a.startDate.getTime() - b.startDate.getTime());
}

/**
 * Calculate event position and height for week view
 */
export function getEventPositionAndHeight(event: CalendarEvent, day: Date): {
  top: number;
  height: number;
} {
  const dayStart = startOfDay(day);
  const eventStart = event.startDate > dayStart ? event.startDate : dayStart;
  const eventEnd = event.endDate < addDays(dayStart, 1) ? event.endDate : addDays(dayStart, 1);

  const startHour = getHours(eventStart);
  const startMinute = getMinutes(eventStart);
  const endHour = getHours(eventEnd);
  const endMinute = getMinutes(eventEnd);

  const top = startHour + startMinute / 60;
  const bottom = endHour + endMinute / 60;
  const height = bottom - top;

  return { top, height };
}

/**
 * Get overlapping events for positioning
 */
export function getOverlappingGroups(events: CalendarEvent[]): CalendarEvent[][] {
  const sorted = sortEventsByStartTime(events);
  const groups: CalendarEvent[][] = [];

  sorted.forEach(event => {
    let placed = false;

    for (const group of groups) {
      const hasOverlap = group.some(groupEvent =>
        areIntervalsOverlapping(
          { start: event.startDate, end: event.endDate },
          { start: groupEvent.startDate, end: groupEvent.endDate },
          { inclusive: true }
        )
      );

      if (hasOverlap) {
        group.push(event);
        placed = true;
        break;
      }
    }

    if (!placed) {
      groups.push([event]);
    }
  });

  return groups;
}
