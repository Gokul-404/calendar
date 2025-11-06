import { CalendarEvent } from './date.utils';

/**
 * Generate a unique ID for events
 */
export function generateEventId(): string {
  return `event-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
}

/**
 * Validate event data
 */
export function validateEvent(event: Partial<CalendarEvent>): {
  isValid: boolean;
  errors: string[];
} {
  const errors: string[] = [];

  if (!event.title || event.title.trim().length === 0) {
    errors.push('Title is required');
  }

  if (event.title && event.title.length > 100) {
    errors.push('Title must be 100 characters or less');
  }

  if (event.description && event.description.length > 500) {
    errors.push('Description must be 500 characters or less');
  }

  if (!event.startDate) {
    errors.push('Start date is required');
  }

  if (!event.endDate) {
    errors.push('End date is required');
  }

  if (event.startDate && event.endDate && event.endDate < event.startDate) {
    errors.push('End date must be after start date');
  }

  return {
    isValid: errors.length === 0,
    errors,
  };
}

/**
 * Get default event color based on category
 */
export function getEventColor(category?: string): string {
  const colorMap: Record<string, string> = {
    work: '#0ea5e9',
    personal: '#8b5cf6',
    meeting: '#f59e0b',
    reminder: '#10b981',
    default: '#6b7280',
  };

  return colorMap[category || 'default'] || colorMap.default;
}

/**
 * Filter events by category
 */
export function filterEventsByCategory(
  events: CalendarEvent[],
  category: string
): CalendarEvent[] {
  if (!category) return events;
  return events.filter(event => event.category === category);
}

/**
 * Search events by title or description
 */
export function searchEvents(events: CalendarEvent[], query: string): CalendarEvent[] {
  if (!query) return events;

  const lowerQuery = query.toLowerCase();
  return events.filter(
    event =>
      event.title.toLowerCase().includes(lowerQuery) ||
      event.description?.toLowerCase().includes(lowerQuery)
  );
}
