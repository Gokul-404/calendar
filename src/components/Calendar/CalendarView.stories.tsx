import type { Meta, StoryObj } from '@storybook/react';
import { CalendarView } from './CalendarView';
import { CalendarEvent } from './CalendarView.types';
import { addDays, setHours, setMinutes, startOfMonth } from 'date-fns';

const meta: Meta<typeof CalendarView> = {
  title: 'Components/CalendarView',
  component: CalendarView,
  parameters: {
    layout: 'fullscreen',
  },
  tags: ['autodocs'],
};

export default meta;
type Story = StoryObj<typeof CalendarView>;

// Sample events for stories
const today = new Date();
const monthStart = startOfMonth(today);

const createEvent = (
  id: string,
  title: string,
  daysOffset: number,
  startHour: number,
  duration: number,
  color?: string,
  category?: string
): CalendarEvent => ({
  id,
  title,
  description: `Description for ${title}`,
  startDate: setMinutes(setHours(addDays(monthStart, daysOffset), startHour), 0),
  endDate: setMinutes(setHours(addDays(monthStart, daysOffset), startHour + duration), 0),
  color,
  category,
});

const defaultEvents: CalendarEvent[] = [
  createEvent('1', 'Team Meeting', 5, 10, 1, '#0ea5e9', 'meeting'),
  createEvent('2', 'Project Deadline', 8, 14, 2, '#ef4444', 'work'),
  createEvent('3', 'Lunch Break', 5, 12, 1, '#10b981', 'personal'),
  createEvent('4', 'Client Call', 12, 15, 1, '#f59e0b', 'meeting'),
  createEvent('5', 'Code Review', 15, 11, 2, '#0ea5e9', 'work'),
];

const manyEvents: CalendarEvent[] = Array.from({ length: 25 }, (_, i) =>
  createEvent(
    `event-${i}`,
    `Event ${i + 1}`,
    Math.floor(i / 3) + 1,
    9 + (i % 8),
    1 + (i % 3),
    ['#0ea5e9', '#8b5cf6', '#f59e0b', '#10b981', '#ef4444'][i % 5],
    ['work', 'personal', 'meeting', 'reminder'][i % 4]
  )
);

// Story 1: Default - Current month with events
export const Default: Story = {
  args: {
    events: defaultEvents,
    onEventAdd: (event) => console.log('Add event:', event),
    onEventUpdate: (id, updates) => console.log('Update event:', id, updates),
    onEventDelete: (id) => console.log('Delete event:', id),
    initialView: 'month',
    initialDate: today,
  },
};

// Story 2: Empty - No events
export const Empty: Story = {
  args: {
    events: [],
    onEventAdd: (event) => console.log('Add event:', event),
    onEventUpdate: (id, updates) => console.log('Update event:', id, updates),
    onEventDelete: (id) => console.log('Delete event:', id),
    initialView: 'month',
    initialDate: today,
  },
};

// Story 3: Week View - Week mode demo
export const WeekView: Story = {
  args: {
    events: defaultEvents,
    onEventAdd: (event) => console.log('Add event:', event),
    onEventUpdate: (id, updates) => console.log('Update event:', id, updates),
    onEventDelete: (id) => console.log('Delete event:', id),
    initialView: 'week',
    initialDate: today,
  },
};

// Story 4: Many Events - 20+ events
export const ManyEvents: Story = {
  args: {
    events: manyEvents,
    onEventAdd: (event) => console.log('Add event:', event),
    onEventUpdate: (id, updates) => console.log('Update event:', id, updates),
    onEventDelete: (id) => console.log('Delete event:', id),
    initialView: 'month',
    initialDate: monthStart,
  },
};

// Story 5: Interactive - Event creation/edit demo
export const Interactive: Story = {
  render: () => {
    const [events, setEvents] = React.useState<CalendarEvent[]>(defaultEvents);

    const handleEventAdd = (event: CalendarEvent) => {
      setEvents([...events, { ...event, id: `new-${Date.now()}` }]);
    };

    const handleEventUpdate = (id: string, updates: Partial<CalendarEvent>) => {
      setEvents(
        events.map((e) => (e.id === id ? { ...e, ...updates } : e))
      );
    };

    const handleEventDelete = (id: string) => {
      setEvents(events.filter((e) => e.id !== id));
    };

    return (
      <div style={{ height: '100vh' }}>
        <CalendarView
          events={events}
          onEventAdd={handleEventAdd}
          onEventUpdate={handleEventUpdate}
          onEventDelete={handleEventDelete}
          initialView="month"
          initialDate={today}
        />
      </div>
    );
  },
};

// Story 6: Accessibility - Keyboard navigation showcase
export const Accessibility: Story = {
  args: {
    events: defaultEvents,
    onEventAdd: (event) => console.log('Add event:', event),
    onEventUpdate: (id, updates) => console.log('Update event:', id, updates),
    onEventDelete: (id) => console.log('Delete event:', id),
    initialView: 'month',
    initialDate: today,
  },
  parameters: {
    docs: {
      description: {
        story: `
### Keyboard Navigation

This calendar supports full keyboard navigation:

- **Arrow Keys (← →)**: Navigate between months/weeks
- **T**: Go to Today
- **M**: Switch to Month view
- **W**: Switch to Week view
- **Tab**: Navigate between interactive elements
- **Enter/Space**: Activate buttons and select dates
- **Escape**: Close modal dialogs

All interactive elements have proper ARIA labels and roles for screen reader compatibility.
        `,
      },
    },
  },
};

// Add React import for Interactive story
import React from 'react';
