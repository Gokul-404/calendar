# Calendar View Component

A production-ready, fully interactive Calendar View UI Component built from scratch using React, TypeScript, Tailwind CSS, and Storybook.

## 🔗 Live Storybook

[Deploy your Storybook and add the link here]

## 🚀 Installation

```bash
# Install dependencies
npm install

# Run development server
npm run dev

# Run Storybook
npm run storybook

# Build for production
npm run build

# Build Storybook
npm run build-storybook
```

## 🏗️ Architecture

The calendar component is built with a modular architecture focusing on separation of concerns, reusability, and performance:

### Component Structure

```
src/
├── components/
│   ├── Calendar/           # Main calendar components
│   │   ├── CalendarView.tsx          # Main container component
│   │   ├── MonthView.tsx             # Month grid view
│   │   ├── WeekView.tsx              # Week timeline view
│   │   ├── CalendarCell.tsx          # Individual day cell
│   │   ├── EventModal.tsx            # Event create/edit modal
│   │   ├── CalendarView.types.ts     # TypeScript interfaces
│   │   └── CalendarView.stories.tsx  # Storybook stories
│   └── primitives/         # Reusable UI components
│       ├── Button.tsx
│       ├── Modal.tsx
│       ├── Input.tsx
│       ├── Textarea.tsx
│       └── Select.tsx
├── hooks/                  # Custom React hooks
│   ├── useCalendar.ts                # Calendar state management
│   └── useEventManager.ts            # Event CRUD operations
├── utils/                  # Utility functions
│   ├── date.utils.ts                 # Date manipulation helpers
│   └── event.utils.ts                # Event validation & helpers
└── styles/
    └── globals.css                   # Global styles with Tailwind
```

### Key Design Patterns

1. **Compound Components**: CalendarView acts as a container, composing MonthView, WeekView, and EventModal
2. **Custom Hooks**: Encapsulate complex logic (useCalendar for view state, useEventManager for event operations)
3. **Memoization**: React.memo on all components to prevent unnecessary re-renders
4. **Accessibility First**: Full keyboard navigation, ARIA attributes, and semantic HTML
5. **Responsive Design**: Mobile-first approach with breakpoints for tablet and desktop

## ✨ Features

### Core Functionality

- [x] **Month View**: 42-cell grid (6 weeks × 7 days) with overflow days
- [x] **Week View**: Hourly timeline (00:00-23:00) with 7-day columns
- [x] **Event Management**: Add, edit, delete events with validation
- [x] **Event Display**: Up to 3 events per cell + "+more" indicator
- [x] **Navigation**: Previous/Next month/week, Today button
- [x] **View Toggle**: Switch between Month and Week views
- [x] **Drag and Drop**: Move events in Week view by dragging
- [x] **Click to Create**: Click empty day/time slot to add event
- [x] **Click to Edit**: Click existing event to edit

### Event Modal

- Required fields: Title, Start Date/Time, End Date/Time
- Optional fields: Description, Color, Category
- Validation:
  - Title: Max 100 characters (required)
  - Description: Max 500 characters (optional)
  - End date must be after start date
- Pre-filled data when editing existing events
- Delete button for existing events

### Accessibility (WCAG 2.1 AA Compliant)

- [x] Full keyboard navigation
  - `Tab`: Navigate between elements
  - `Arrow Keys (← →)`: Navigate months/weeks
  - `Enter/Space`: Activate buttons and select items
  - `Escape`: Close modals
  - `T`: Jump to Today
  - `M`: Switch to Month view
  - `W`: Switch to Week view
- [x] Proper ARIA labels and roles
- [x] Screen reader compatible
- [x] Visible focus indicators (:focus-visible)
- [x] Color contrast ratio ≥ 4.5:1
- [x] Semantic HTML structure

### Responsive Design

| Device  | Breakpoint | Layout                              |
|---------|------------|-------------------------------------|
| Mobile  | < 640px    | Compact view, single letter day names |
| Tablet  | 640-1024px | Full calendar grid, scrollable       |
| Desktop | > 1024px   | Full 7-column grid, optimal spacing  |

### Performance Optimizations

- [x] React.memo() on all components
- [x] useCallback for event handlers
- [x] useMemo for computed values
- [x] Efficient event filtering algorithms
- [x] Optimized re-render logic
- Build size: < 200kb gzipped (target)

## 🧩 Storybook Stories

The component includes 6 comprehensive Storybook stories:

1. **Default**: Current month with sample events
2. **Empty**: Calendar with no events
3. **Week View**: Demonstrates week mode with hourly timeline
4. **Many Events**: Stress test with 20+ events
5. **Interactive**: Fully functional event creation/editing
6. **Accessibility**: Keyboard navigation showcase with documentation

## 🛠️ Technologies

- **Framework**: React 18.2+ with TypeScript (strict mode)
- **Styling**: Tailwind CSS 3.4+
- **Build Tool**: Vite 5.0+
- **Documentation**: Storybook 7.6+
- **Date Library**: date-fns 3.0+
- **State Management**: Built-in React hooks (useState, useCallback, useMemo)

## 📋 Usage Example

```tsx
import { CalendarView } from './components/Calendar/CalendarView';
import { CalendarEvent } from './components/Calendar/CalendarView.types';
import { useState } from 'react';

function App() {
  const [events, setEvents] = useState<CalendarEvent[]>([
    {
      id: '1',
      title: 'Team Meeting',
      description: 'Weekly sync',
      startDate: new Date('2025-01-15T10:00:00'),
      endDate: new Date('2025-01-15T11:00:00'),
      color: '#0ea5e9',
      category: 'meeting',
    },
  ]);

  const handleEventAdd = (event: CalendarEvent) => {
    setEvents([...events, { ...event, id: `new-${Date.now()}` }]);
  };

  const handleEventUpdate = (id: string, updates: Partial<CalendarEvent>) => {
    setEvents(events.map(e => (e.id === id ? { ...e, ...updates } : e)));
  };

  const handleEventDelete = (id: string) => {
    setEvents(events.filter(e => e.id !== id));
  };

  return (
    <div style={{ height: '100vh' }}>
      <CalendarView
        events={events}
        onEventAdd={handleEventAdd}
        onEventUpdate={handleEventUpdate}
        onEventDelete={handleEventDelete}
        initialView="month"
        initialDate={new Date()}
      />
    </div>
  );
}
```

## 🎨 Customization

### Colors

Colors are defined in `tailwind.config.js` and can be customized:

```js
theme: {
  extend: {
    colors: {
      primary: {
        500: '#0ea5e9', // Main brand color
        600: '#0284c7',
        700: '#0369a1',
      },
    },
  },
}
```

### Event Categories

Default categories and colors can be modified in `src/utils/event.utils.ts`:

```ts
const colorMap: Record<string, string> = {
  work: '#0ea5e9',
  personal: '#8b5cf6',
  meeting: '#f59e0b',
  reminder: '#10b981',
  default: '#6b7280',
};
```

## 🧪 Testing Recommendations

While not implemented in this version, here are recommended testing approaches:

1. **Unit Tests**: Test utility functions (date.utils.ts, event.utils.ts)
2. **Component Tests**: Test individual components with React Testing Library
3. **Integration Tests**: Test CalendarView with user interactions
4. **E2E Tests**: Test full user flows with Cypress or Playwright
5. **Accessibility Tests**: Use axe-core or similar tools

## 📦 Build Information

```bash
# Development build
npm run dev

# Production build
npm run build

# Preview production build
npm run preview

# Build Storybook for deployment
npm run build-storybook
```

## 🌐 Deployment

### Storybook Deployment Options

1. **Vercel**: Connect your GitHub repo and deploy
2. **Netlify**: Drag & drop the `storybook-static` folder
3. **Chromatic**: `npx chromatic --project-token=<token>`
4. **GitHub Pages**: Use GitHub Actions to deploy

## 📄 License

This project is created as part of the Uzence Frontend Developer Hiring Challenge.

## 📬 Contact

[Your Name]
[Your Email]
[Your GitHub Profile]

---

**Built with ❤️ using React, TypeScript, and Tailwind CSS**
