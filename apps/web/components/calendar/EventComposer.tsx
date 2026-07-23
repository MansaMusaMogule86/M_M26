'use client';

import { useState, useCallback, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import type { CalendarEvent, CalendarConflict, EventParticipant } from '@moguls/shared-types';
import {
  formatEventTime,
  toUTC,
  toUserTimezone,
  getDurationMinutes,
  formatDuration,
  addMinutesInTimezone,
  eventsOverlap,
  isOvernightEvent,
} from '@/lib/calendar-dates';
import { detectConflicts } from '@/lib/calendar-conflicts';

interface EventComposerProps {
  organizationId: string;
  calendarId: string;
  initialDate?: Date;
  onSave: (event: Partial<CalendarEvent>) => Promise<void>;
  onCancel: () => void;
  existingEvents: CalendarEvent[];
  participants: Map<string, EventParticipant[]>;
  userTimezone: string;
}

type ComposerStep = 'basic' | 'participants' | 'resources' | 'advanced' | 'review';

interface ComposerState {
  title: string;
  type: CalendarEvent['type'];
  startsAt: Date;
  endsAt: Date;
  description: string;
  participants: string[];
  agentId?: string;
  missionId?: string;
  estimatedCostUsd: number;
  requiresApproval: boolean;
  isAllDay: boolean;
  recurrenceRule?: string;
  conflicts: CalendarConflict[];
}

const INITIAL_STATE: ComposerState = {
  title: '',
  type: 'meeting',
  startsAt: new Date(),
  endsAt: new Date(Date.now() + 3600000),
  description: '',
  participants: [],
  estimatedCostUsd: 0,
  requiresApproval: false,
  isAllDay: false,
  conflicts: [],
};

const STEPS: ComposerStep[] = ['basic', 'participants', 'resources', 'advanced', 'review'];

export function EventComposer({
  organizationId,
  calendarId,
  initialDate,
  onSave,
  onCancel,
  existingEvents,
  participants: allParticipants,
  userTimezone,
}: EventComposerProps) {
  const [currentStep, setCurrentStep] = useState<ComposerStep>('basic');
  const [state, setState] = useState<ComposerState>(() => ({
    ...INITIAL_STATE,
    startsAt: initialDate || new Date(),
    endsAt: initialDate ? new Date(initialDate.getTime() + 3600000) : new Date(Date.now() + 3600000),
  }));
  const [saving, setSaving] = useState(false);

  const stepIndex = STEPS.indexOf(currentStep);
  const isFirstStep = stepIndex === 0;
  const isLastStep = stepIndex === STEPS.length - 1;

  const handleNext = useCallback(async () => {
    if (currentStep === 'basic') {
      if (!state.title.trim()) {
        alert('Please enter an event title');
        return;
      }
      if (state.endsAt <= state.startsAt) {
        alert('End time must be after start time');
        return;
      }
    }

    if (currentStep === 'review') {
      handleSave();
      return;
    }

    const nextIdx = (stepIndex + 1) % STEPS.length;
    setCurrentStep(STEPS[nextIdx]);
  }, [currentStep, stepIndex, state.title, state.startsAt, state.endsAt]);

  const handlePrev = useCallback(() => {
    if (!isFirstStep) {
      const prevIdx = stepIndex - 1;
      setCurrentStep(STEPS[prevIdx]);
    }
  }, [isFirstStep, stepIndex]);

  const handleSave = useCallback(async () => {
    try {
      setSaving(true);
      const utcStartsAt = toUTC(state.startsAt, userTimezone);
      const utcEndsAt = toUTC(state.endsAt, userTimezone);

      const eventData: Partial<CalendarEvent> = {
        calendar_id: calendarId,
        organization_id: organizationId,
        title: state.title,
        type: state.type,
        description: state.description,
        starts_at: utcStartsAt,
        ends_at: utcEndsAt,
        all_day: state.isAllDay,
        agent_id: state.agentId,
        mission_id: state.missionId,
        estimated_cost_usd: state.estimatedCostUsd,
        requires_approval: state.requiresApproval,
        status: 'draft',
        recurrence_rule: state.recurrenceRule,
      };

      await onSave(eventData);
    } finally {
      setSaving(false);
    }
  }, [state, calendarId, organizationId, userTimezone, onSave]);

  // Detect conflicts when state changes
  useMemo(() => {
    const testEvent: CalendarEvent = {
      id: 'test',
      calendar_id: calendarId,
      organization_id: organizationId,
      title: state.title,
      type: state.type,
      description: state.description,
      starts_at: state.startsAt,
      ends_at: state.endsAt,
      all_day: state.isAllDay,
      agent_id: state.agentId,
      mission_id: state.missionId,
      estimated_cost_usd: state.estimatedCostUsd,
      requires_approval: state.requiresApproval,
      status: 'draft',
      created_by: '',
      created_at: new Date(),
      updated_at: new Date(),
      recurrence_rule: state.recurrenceRule,
    };

    detectConflicts(testEvent, {
      events: existingEvents,
      participants: allParticipants,
      resources: new Map(),
    }).then((conflicts) => {
      setState((prev) => ({ ...prev, conflicts }));
    });
  }, [state.startsAt, state.endsAt, state.title, state.agentId, state.missionId, state.estimatedCostUsd]);

  const durationMinutes = getDurationMinutes(state.startsAt, state.endsAt);
  const hasBlockingConflicts = state.conflicts.some((c) => c.severity === 'blocking');

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
      <motion.div
        initial={{ scale: 0.95, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.95, opacity: 0 }}
        className="w-full max-w-2xl rounded-lg border border-teal-500/30 bg-obsidian-900 p-6 shadow-2xl"
      >
        {/* Header */}
        <div className="mb-6">
          <h2 className="text-2xl font-bold text-gold-400">Create Event</h2>
          <p className="mt-1 text-sm text-teal-300">{STEPS[stepIndex]}</p>
        </div>

        {/* Progress Steps */}
        <div className="mb-8 flex gap-2">
          {STEPS.map((step, idx) => (
            <div
              key={step}
              className={`flex-1 h-1 rounded transition-colors ${
                idx <= stepIndex ? 'bg-teal-500' : 'bg-gray-700'
              }`}
            />
          ))}
        </div>

        {/* Step Content */}
        <AnimatePresence mode="wait">
          {currentStep === 'basic' && (
            <BasicStep state={state} setState={setState} userTimezone={userTimezone} />
          )}
          {currentStep === 'participants' && (
            <ParticipantsStep state={state} setState={setState} />
          )}
          {currentStep === 'resources' && (
            <ResourcesStep state={state} setState={setState} />
          )}
          {currentStep === 'advanced' && (
            <AdvancedStep state={state} setState={setState} userTimezone={userTimezone} />
          )}
          {currentStep === 'review' && (
            <ReviewStep state={state} userTimezone={userTimezone} conflicts={state.conflicts} />
          )}
        </AnimatePresence>

        {/* Conflict Alert */}
        {state.conflicts.length > 0 && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            className="mb-4 rounded-lg border border-yellow-500/30 bg-yellow-500/10 p-4"
          >
            <p className="text-sm font-medium text-yellow-400">
              ⚠️ {state.conflicts.length} conflict{state.conflicts.length > 1 ? 's' : ''} detected
            </p>
            {hasBlockingConflicts && (
              <p className="mt-1 text-xs text-red-400">Blocking conflicts must be resolved before saving</p>
            )}
          </motion.div>
        )}

        {/* Footer Actions */}
        <div className="mt-8 flex justify-between">
          <button
            onClick={onCancel}
            className="px-4 py-2 text-sm font-medium text-gray-300 hover:text-white transition-colors"
          >
            Cancel
          </button>
          <div className="flex gap-3">
            <button
              onClick={handlePrev}
              disabled={isFirstStep}
              className="px-4 py-2 text-sm font-medium text-teal-400 hover:text-teal-300 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              Back
            </button>
            <button
              onClick={handleNext}
              disabled={saving || hasBlockingConflicts}
              className="px-4 py-2 text-sm font-medium rounded bg-teal-600 hover:bg-teal-500 disabled:opacity-50 disabled:cursor-not-allowed text-white transition-colors"
            >
              {isLastStep ? (saving ? 'Saving...' : 'Save Event') : 'Next'}
            </button>
          </div>
        </div>
      </motion.div>
    </div>
  );
}

function BasicStep({
  state,
  setState,
  userTimezone,
}: {
  state: ComposerState;
  setState: (s: ComposerState | ((prev: ComposerState) => ComposerState)) => void;
  userTimezone: string;
}) {
  const displayStart = toUserTimezone(state.startsAt, userTimezone);
  const displayEnd = toUserTimezone(state.endsAt, userTimezone);
  const duration = getDurationMinutes(state.startsAt, state.endsAt);
  const isOvernight = isOvernightEvent(state.startsAt, state.endsAt, userTimezone);

  return (
    <motion.div
      key="basic"
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      className="space-y-4"
    >
      <div>
        <label className="block text-sm font-medium text-gray-300 mb-2">Event Title *</label>
        <input
          type="text"
          value={state.title}
          onChange={(e) => setState((s) => ({ ...s, title: e.target.value }))}
          placeholder="Mission briefing, team sync, etc."
          className="w-full px-3 py-2 rounded bg-gray-800 border border-gray-700 focus:border-teal-500 focus:outline-none text-white placeholder-gray-500"
        />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-300 mb-2">Type</label>
          <select
            value={state.type}
            onChange={(e) => setState((s) => ({ ...s, type: e.target.value as CalendarEvent['type'] }))}
            className="w-full px-3 py-2 rounded bg-gray-800 border border-gray-700 focus:border-teal-500 focus:outline-none text-white"
          >
            <option value="meeting">Meeting</option>
            <option value="mission_execution">Mission Execution</option>
            <option value="approval_deadline">Approval Deadline</option>
            <option value="reminder">Reminder</option>
            <option value="other">Other</option>
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-300 mb-2">
            Duration: {formatDuration(duration)}
          </label>
          <input
            type="number"
            value={duration}
            onChange={(e) => {
              const newDuration = Math.max(15, parseInt(e.target.value) || 0);
              const newEnd = addMinutesInTimezone(state.startsAt, newDuration, userTimezone);
              setState((s) => ({ ...s, endsAt: newEnd }));
            }}
            min="15"
            step="15"
            className="w-full px-3 py-2 rounded bg-gray-800 border border-gray-700 focus:border-teal-500 focus:outline-none text-white"
          />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-300 mb-2">Start Date/Time</label>
          <input
            type="datetime-local"
            value={displayStart.toISOString().slice(0, 16)}
            onChange={(e) => {
              const date = new Date(e.target.value);
              const newStart = toUTC(date, userTimezone);
              const duration = getDurationMinutes(state.startsAt, state.endsAt);
              const newEnd = addMinutesInTimezone(newStart, duration, userTimezone);
              setState((s) => ({ ...s, startsAt: newStart, endsAt: newEnd }));
            }}
            className="w-full px-3 py-2 rounded bg-gray-800 border border-gray-700 focus:border-teal-500 focus:outline-none text-white"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-300 mb-2">End Date/Time</label>
          <input
            type="datetime-local"
            value={displayEnd.toISOString().slice(0, 16)}
            onChange={(e) => {
              const date = new Date(e.target.value);
              setState((s) => ({ ...s, endsAt: toUTC(date, userTimezone) }));
            }}
            className="w-full px-3 py-2 rounded bg-gray-800 border border-gray-700 focus:border-teal-500 focus:outline-none text-white"
          />
        </div>
      </div>

      {isOvernight && (
        <div className="rounded-lg border border-blue-500/30 bg-blue-500/10 p-3">
          <p className="text-xs text-blue-300">ℹ️ This event spans multiple days in your timezone</p>
        </div>
      )}

      <div className="flex items-center gap-3">
        <input
          type="checkbox"
          id="allDay"
          checked={state.isAllDay}
          onChange={(e) => setState((s) => ({ ...s, isAllDay: e.target.checked }))}
          className="rounded border-gray-600"
        />
        <label htmlFor="allDay" className="text-sm text-gray-300">
          All-day event
        </label>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-300 mb-2">Description</label>
        <textarea
          value={state.description}
          onChange={(e) => setState((s) => ({ ...s, description: e.target.value }))}
          placeholder="Event details, agenda, notes..."
          rows={3}
          className="w-full px-3 py-2 rounded bg-gray-800 border border-gray-700 focus:border-teal-500 focus:outline-none text-white placeholder-gray-500 resize-none"
        />
      </div>
    </motion.div>
  );
}

function ParticipantsStep({
  state,
  setState,
}: {
  state: ComposerState;
  setState: (s: ComposerState | ((prev: ComposerState) => ComposerState)) => void;
}) {
  const [searchTerm, setSearchTerm] = useState('');

  const mockParticipants = [
    { id: 'user-1', name: 'Alice Smith' },
    { id: 'user-2', name: 'Bob Johnson' },
    { id: 'user-3', name: 'Carol Williams' },
  ];

  const filtered = mockParticipants.filter((p) =>
    p.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <motion.div
      key="participants"
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      className="space-y-4"
    >
      <div>
        <label className="block text-sm font-medium text-gray-300 mb-2">Add Participants</label>
        <input
          type="text"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          placeholder="Search participants..."
          className="w-full px-3 py-2 rounded bg-gray-800 border border-gray-700 focus:border-teal-500 focus:outline-none text-white placeholder-gray-500"
        />
      </div>

      <div className="grid gap-2">
        {filtered.map((participant) => (
          <label key={participant.id} className="flex items-center gap-3 p-2 rounded hover:bg-gray-700/50 cursor-pointer">
            <input
              type="checkbox"
              checked={state.participants.includes(participant.id)}
              onChange={(e) => {
                setState((s) => ({
                  ...s,
                  participants: e.target.checked
                    ? [...s.participants, participant.id]
                    : s.participants.filter((p) => p !== participant.id),
                }));
              }}
              className="rounded border-gray-600"
            />
            <span className="text-sm text-gray-300">{participant.name}</span>
          </label>
        ))}
      </div>

      {state.participants.length > 0 && (
        <div className="rounded-lg border border-teal-500/30 bg-teal-500/10 p-3">
          <p className="text-xs text-teal-300">
            {state.participants.length} participant{state.participants.length > 1 ? 's' : ''} added
          </p>
        </div>
      )}
    </motion.div>
  );
}

function ResourcesStep({
  state,
  setState,
}: {
  state: ComposerState;
  setState: (s: ComposerState | ((prev: ComposerState) => ComposerState)) => void;
}) {
  return (
    <motion.div
      key="resources"
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      className="space-y-4"
    >
      <div>
        <label className="block text-sm font-medium text-gray-300 mb-2">Assigned Agent</label>
        <select
          value={state.agentId || ''}
          onChange={(e) => setState((s) => ({ ...s, agentId: e.target.value || undefined }))}
          className="w-full px-3 py-2 rounded bg-gray-800 border border-gray-700 focus:border-teal-500 focus:outline-none text-white"
        >
          <option value="">Select agent (optional)</option>
          <option value="agent-1">Agent-1 (Validator)</option>
          <option value="agent-2">Agent-2 (Executor)</option>
          <option value="agent-3">Agent-3 (Monitor)</option>
        </select>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-300 mb-2">Related Mission</label>
        <select
          value={state.missionId || ''}
          onChange={(e) => setState((s) => ({ ...s, missionId: e.target.value || undefined }))}
          className="w-full px-3 py-2 rounded bg-gray-800 border border-gray-700 focus:border-teal-500 focus:outline-none text-white"
        >
          <option value="">Link to mission (optional)</option>
          <option value="mission-1">Mission: Acquire Assets</option>
          <option value="mission-2">Mission: Validate Portfolio</option>
          <option value="mission-3">Mission: Generate Returns</option>
        </select>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-300 mb-2">Estimated Cost (USD)</label>
        <input
          type="number"
          value={state.estimatedCostUsd}
          onChange={(e) => setState((s) => ({ ...s, estimatedCostUsd: parseFloat(e.target.value) || 0 }))}
          min="0"
          step="100"
          placeholder="0"
          className="w-full px-3 py-2 rounded bg-gray-800 border border-gray-700 focus:border-teal-500 focus:outline-none text-white placeholder-gray-500"
        />
      </div>

      <div className="flex items-center gap-3">
        <input
          type="checkbox"
          id="requiresApproval"
          checked={state.requiresApproval}
          onChange={(e) => setState((s) => ({ ...s, requiresApproval: e.target.checked }))}
          className="rounded border-gray-600"
        />
        <label htmlFor="requiresApproval" className="text-sm text-gray-300">
          Requires founder approval
        </label>
      </div>
    </motion.div>
  );
}

function AdvancedStep({
  state,
  setState,
  userTimezone,
}: {
  state: ComposerState;
  setState: (s: ComposerState | ((prev: ComposerState) => ComposerState)) => void;
  userTimezone: string;
}) {
  return (
    <motion.div
      key="advanced"
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      className="space-y-4"
    >
      <div>
        <label className="block text-sm font-medium text-gray-300 mb-2">Recurrence Rule (RFC 5545)</label>
        <select
          value={state.recurrenceRule || ''}
          onChange={(e) => setState((s) => ({ ...s, recurrenceRule: e.target.value || undefined }))}
          className="w-full px-3 py-2 rounded bg-gray-800 border border-gray-700 focus:border-teal-500 focus:outline-none text-white"
        >
          <option value="">No recurrence</option>
          <option value="FREQ=DAILY">Daily</option>
          <option value="FREQ=WEEKLY;BYDAY=MO,WE,FR">Weekly (Mon, Wed, Fri)</option>
          <option value="FREQ=MONTHLY;BYMONTHDAY=1">Monthly (1st)</option>
          <option value="FREQ=YEARLY">Yearly</option>
        </select>
      </div>

      <div className="rounded-lg border border-gray-700 p-3 space-y-2">
        <p className="text-xs font-medium text-gray-400">Event Summary</p>
        <p className="text-sm text-gray-300">
          <span className="font-medium text-teal-400">{state.title || '(No title)'}</span>
        </p>
        <p className="text-xs text-gray-400">
          Timezone: <span className="text-teal-300">{userTimezone}</span>
        </p>
      </div>
    </motion.div>
  );
}

function ReviewStep({
  state,
  userTimezone,
  conflicts,
}: {
  state: ComposerState;
  userTimezone: string;
  conflicts: CalendarConflict[];
}) {
  return (
    <motion.div
      key="review"
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      className="space-y-4"
    >
      <div className="rounded-lg border border-gray-700 p-4 space-y-3">
        <div>
          <p className="text-xs text-gray-400">Title</p>
          <p className="text-sm font-medium text-white">{state.title}</p>
        </div>
        <div>
          <p className="text-xs text-gray-400">Type</p>
          <p className="text-sm text-gray-300 capitalize">{state.type.replace('_', ' ')}</p>
        </div>
        <div>
          <p className="text-xs text-gray-400">Time</p>
          <p className="text-sm text-gray-300">
            {formatEventTime(state.startsAt, userTimezone)} → {formatEventTime(state.endsAt, userTimezone)}
          </p>
        </div>
        {state.participants.length > 0 && (
          <div>
            <p className="text-xs text-gray-400">Participants</p>
            <p className="text-sm text-gray-300">{state.participants.length} invited</p>
          </div>
        )}
        {state.estimatedCostUsd > 0 && (
          <div>
            <p className="text-xs text-gray-400">Estimated Cost</p>
            <p className="text-sm text-yellow-400">${state.estimatedCostUsd.toFixed(2)}</p>
          </div>
        )}
      </div>

      {conflicts.length > 0 && (
        <div className="rounded-lg border border-yellow-500/30 bg-yellow-500/10 p-3">
          <p className="text-xs font-medium text-yellow-400 mb-2">Conflicts detected:</p>
          <ul className="text-xs text-yellow-300 space-y-1">
            {conflicts.map((c, i) => (
              <li key={i}>• {c.reason}</li>
            ))}
          </ul>
        </div>
      )}
    </motion.div>
  );
}
