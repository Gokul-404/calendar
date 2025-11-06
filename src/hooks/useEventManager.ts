import { useState, useCallback } from 'react';
import { CalendarEvent } from '../utils/date.utils';
import { generateEventId, validateEvent } from '../utils/event.utils';

export interface UseEventManagerReturn {
  events: CalendarEvent[];
  addEvent: (event: Omit<CalendarEvent, 'id'>) => void;
  updateEvent: (id: string, updates: Partial<CalendarEvent>) => void;
  deleteEvent: (id: string) => void;
  getEventById: (id: string) => CalendarEvent | undefined;
}

export function useEventManager(
  initialEvents: CalendarEvent[] = []
): UseEventManagerReturn {
  const [events, setEvents] = useState<CalendarEvent[]>(initialEvents);

  const addEvent = useCallback((event: Omit<CalendarEvent, 'id'>) => {
    const validation = validateEvent(event);
    if (!validation.isValid) {
      console.error('Event validation failed:', validation.errors);
      return;
    }

    const newEvent: CalendarEvent = {
      ...event,
      id: generateEventId(),
    };

    setEvents(prev => [...prev, newEvent]);
  }, []);

  const updateEvent = useCallback(
    (id: string, updates: Partial<CalendarEvent>) => {
      setEvents(prev =>
        prev.map(event => {
          if (event.id === id) {
            const updatedEvent = { ...event, ...updates };
            const validation = validateEvent(updatedEvent);

            if (!validation.isValid) {
              console.error('Event validation failed:', validation.errors);
              return event;
            }

            return updatedEvent;
          }
          return event;
        })
      );
    },
    []
  );

  const deleteEvent = useCallback((id: string) => {
    setEvents(prev => prev.filter(event => event.id !== id));
  }, []);

  const getEventById = useCallback(
    (id: string) => {
      return events.find(event => event.id === id);
    },
    [events]
  );

  return {
    events,
    addEvent,
    updateEvent,
    deleteEvent,
    getEventById,
  };
}
