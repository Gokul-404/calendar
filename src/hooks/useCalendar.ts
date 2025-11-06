import { useState, useCallback, useMemo } from 'react';
import {
  getNextMonth,
  getPreviousMonth,
  getNextWeek,
  getPreviousWeek,
  getMonthViewDays,
  getWeekViewDays,
} from '../utils/date.utils';

export type ViewType = 'month' | 'week';

export interface UseCalendarReturn {
  currentDate: Date;
  viewType: ViewType;
  displayDays: Date[];
  goToToday: () => void;
  goToNext: () => void;
  goToPrevious: () => void;
  setViewType: (view: ViewType) => void;
  setCurrentDate: (date: Date) => void;
}

export function useCalendar(
  initialDate: Date = new Date(),
  initialView: ViewType = 'month'
): UseCalendarReturn {
  const [currentDate, setCurrentDate] = useState<Date>(initialDate);
  const [viewType, setViewType] = useState<ViewType>(initialView);

  // Calculate days to display based on view type
  // Month needs 42 days (6 rows), week needs 7
  const displayDays = useMemo(() => {
    return viewType === 'month'
      ? getMonthViewDays(currentDate)
      : getWeekViewDays(currentDate);
  }, [currentDate, viewType]);

  const goToToday = useCallback(() => {
    setCurrentDate(new Date());
  }, []);

  // Navigate forward (next month or week)
  const goToNext = useCallback(() => {
    setCurrentDate(prev =>
      viewType === 'month' ? getNextMonth(prev) : getNextWeek(prev)
    );
  }, [viewType]);

  // Navigate backward (previous month or week)
  const goToPrevious = useCallback(() => {
    setCurrentDate(prev =>
      viewType === 'month' ? getPreviousMonth(prev) : getPreviousWeek(prev)
    );
  }, [viewType]);

  return {
    currentDate,
    viewType,
    displayDays,
    goToToday,
    goToNext,
    goToPrevious,
    setViewType,
    setCurrentDate,
  };
}
