import React, { useState, useCallback, useEffect, useMemo } from 'react';
import { Modal } from '../primitives/Modal';
import { Button } from '../primitives/Button';
import { Input } from '../primitives/Input';
import { Textarea } from '../primitives/Textarea';
import { Select } from '../primitives/Select';
import { CalendarEvent } from './CalendarView.types';
import { validateEvent, getEventColor } from '../../utils/event.utils';
import { format } from 'date-fns';

interface EventModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (event: CalendarEvent | Omit<CalendarEvent, 'id'>) => void;
  onDelete?: () => void;
  event?: CalendarEvent;
  initialDate?: Date;
}

export const EventModal = React.memo<EventModalProps>(({
  isOpen,
  onClose,
  onSave,
  onDelete,
  event,
  initialDate,
}) => {
  const isEditMode = !!event;

  const [formData, setFormData] = useState({
    title: '',
    description: '',
    startDate: '',
    startTime: '',
    endDate: '',
    endTime: '',
    color: '',
    category: 'default',
  });

  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (isOpen) {
      if (event) {
        setFormData({
          title: event.title,
          description: event.description || '',
          startDate: format(event.startDate, 'yyyy-MM-dd'),
          startTime: format(event.startDate, 'HH:mm'),
          endDate: format(event.endDate, 'yyyy-MM-dd'),
          endTime: format(event.endDate, 'HH:mm'),
          color: event.color || getEventColor(event.category),
          category: event.category || 'default',
        });
      } else if (initialDate) {
        const dateStr = format(initialDate, 'yyyy-MM-dd');
        setFormData({
          title: '',
          description: '',
          startDate: dateStr,
          startTime: '09:00',
          endDate: dateStr,
          endTime: '10:00',
          color: getEventColor('default'),
          category: 'default',
        });
      }
      setErrors({});
    }
  }, [isOpen, event, initialDate]);

  const handleChange = useCallback((
    field: string,
    value: string
  ) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors(prev => {
        const newErrors = { ...prev };
        delete newErrors[field];
        return newErrors;
      });
    }
  }, [errors]);

  const handleSubmit = useCallback((e: React.FormEvent) => {
    e.preventDefault();

    const startDate = new Date(`${formData.startDate}T${formData.startTime}`);
    const endDate = new Date(`${formData.endDate}T${formData.endTime}`);

    const eventData: Omit<CalendarEvent, 'id'> = {
      title: formData.title.trim(),
      description: formData.description.trim(),
      startDate,
      endDate,
      color: formData.color,
      category: formData.category,
    };

    const validation = validateEvent(eventData);

    if (!validation.isValid) {
      const newErrors: Record<string, string> = {};
      validation.errors.forEach(error => {
        if (error.includes('Title')) newErrors.title = error;
        if (error.includes('Description')) newErrors.description = error;
        if (error.includes('Start')) newErrors.startDate = error;
        if (error.includes('End')) newErrors.endDate = error;
      });
      setErrors(newErrors);
      return;
    }

    if (isEditMode && event) {
      onSave({ ...eventData, id: event.id });
    } else {
      onSave(eventData);
    }

    onClose();
  }, [formData, isEditMode, event, onSave, onClose]);

  const handleDelete = useCallback(() => {
    if (onDelete) {
      onDelete();
      onClose();
    }
  }, [onDelete, onClose]);

  const categoryOptions = useMemo(() => [
    { value: 'default', label: 'Default' },
    { value: 'work', label: 'Work' },
    { value: 'personal', label: 'Personal' },
    { value: 'meeting', label: 'Meeting' },
    { value: 'reminder', label: 'Reminder' },
  ], []);

  const colorOptions = useMemo(() => [
    { value: '#0ea5e9', label: 'Blue' },
    { value: '#8b5cf6', label: 'Purple' },
    { value: '#f59e0b', label: 'Orange' },
    { value: '#10b981', label: 'Green' },
    { value: '#ef4444', label: 'Red' },
    { value: '#6b7280', label: 'Gray' },
  ], []);

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={isEditMode ? 'Edit Event' : 'Add Event'}
      size="md"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <Input
          label="Title *"
          type="text"
          value={formData.title}
          onChange={(e) => handleChange('title', e.target.value)}
          error={errors.title}
          maxLength={100}
          fullWidth
          placeholder="Event title"
          required
        />

        <Textarea
          label="Description"
          value={formData.description}
          onChange={(e) => handleChange('description', e.target.value)}
          error={errors.description}
          maxLength={500}
          rows={3}
          fullWidth
          placeholder="Event description (optional)"
        />

        <div className="grid grid-cols-2 gap-4">
          <Input
            label="Start Date *"
            type="date"
            value={formData.startDate}
            onChange={(e) => handleChange('startDate', e.target.value)}
            error={errors.startDate}
            fullWidth
            required
          />
          <Input
            label="Start Time *"
            type="time"
            value={formData.startTime}
            onChange={(e) => handleChange('startTime', e.target.value)}
            fullWidth
            required
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <Input
            label="End Date *"
            type="date"
            value={formData.endDate}
            onChange={(e) => handleChange('endDate', e.target.value)}
            error={errors.endDate}
            fullWidth
            required
          />
          <Input
            label="End Time *"
            type="time"
            value={formData.endTime}
            onChange={(e) => handleChange('endTime', e.target.value)}
            fullWidth
            required
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <Select
            label="Category"
            options={categoryOptions}
            value={formData.category}
            onChange={(e) => {
              const category = e.target.value;
              handleChange('category', category);
              handleChange('color', getEventColor(category));
            }}
            fullWidth
          />
          <Select
            label="Color"
            options={colorOptions}
            value={formData.color}
            onChange={(e) => handleChange('color', e.target.value)}
            fullWidth
          />
        </div>

        <div className="flex justify-end gap-2 pt-4 border-t border-gray-200">
          {isEditMode && onDelete && (
            <Button
              type="button"
              variant="danger"
              onClick={handleDelete}
            >
              Delete
            </Button>
          )}
          <Button
            type="button"
            variant="ghost"
            onClick={onClose}
          >
            Cancel
          </Button>
          <Button type="submit" variant="primary">
            {isEditMode ? 'Save' : 'Create'}
          </Button>
        </div>
      </form>
    </Modal>
  );
});

EventModal.displayName = 'EventModal';
