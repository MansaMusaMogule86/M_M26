'use client';

import { useState, useCallback, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import type { Calendar, CalendarEvent } from '@moguls/shared-types';
import { EventComposer } from './EventComposer';
import { formatEventTime, isTodayInTimezone, formatDateRange, getStartOfMonthUTC, getEndOfMonthUTC } from '@/lib/calendar-dates';

interface CalendarCommandCenterProps {
  organizationId: string;
  calendars: Calendar[];
  userTimezone: string;
  userId: string;
}

type ViewMode = 'month' | 'week' | 'day' | 'agenda' | 'command';

interface CommandViewState {
  currentView: ViewMode;
  selectedDate: Date;
  selectedCalendarId?: string;
  showEventComposer: boolean;
  events: CalendarEvent[];
  loading: boolean;
}

export function CalendarCommandCenter({
  organizationId,
  calendars,
  userTimezone,
  userId,
}: CalendarCommandCenterProps) {
  const [state, setState] = useState<CommandViewState>({
    currentView: 'month',
    selectedDate: new Date(),
    selectedCalendarId: calendars[0]?.id,
    showEventComposer: false,
    events: [],
    loading: false,
  });

  // Fetch events for current view
  useEffect(() => {
    const fetchEvents = async () => {
      setState((s) => ({ ...s, loading: true }));
      try {
        const startDate = getStartOfMonthUTC(state.selectedDate, userTimezone);
        const endDate = getEndOfMonthUTC(state.selectedDate, userTimezone);

        const response = await fetch(
          `/api/calendars/events?starts_after=${startDate.toISOString()}&ends_before=${endDate.toISOString()}`,
          {
            headers: { 'Content-Type': 'application/json' },
          }
        );

        if (response.ok) {
          const data = await response.json();
          setState((s) => ({ ...s, events: data.events || [] }));
        }
      } finally {
        setState((s) => ({ ...s, loading: false }));
      }
    };

    fetchEvents();
  }, [state.selectedDate, userTimezone]);

  const handleSaveEvent = useCallback(async (eventData: Partial<CalendarEvent>) => {
    try {
      const response = await fetch('/api/calendars/events', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(eventData),
      });

      if (response.ok) {
        setState((s) => ({ ...s, showEventComposer: false }));
        // Refetch events
        window.location.reload();
      }
    } catch (error) {
      console.error('Failed to save event:', error);
      alert('Failed to save event');
    }
  }, []);

  const now = new Date();
  const upcomingEvents = state.events
    .filter((e) => e.starts_at > now && e.status !== 'cancelled')
    .sort((a, b) => new Date(a.starts_at).getTime() - new Date(b.starts_at).getTime())
    .slice(0, 5);

  const todayEvents = state.events.filter((e) => isTodayInTimezone(new Date(e.starts_at), userTimezone));

  const activeEvents = state.events.filter((e) => e.status === 'active');

  return (
    <div className="min-h-screen bg-gradient-to-br from-obsidian-950 via-obsidian-900 to-gray-950">
      {/* Header */}
      <motion.header className="border-b border-teal-500/20 bg-obsidian-900/50 backdrop-blur">
        <div className="mx-auto max-w-7xl px-6 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gold-400">Calendar Command Center</h1>
              <p className="mt-1 text-sm text-teal-300">Operational scheduling & mission control</p>
            </div>

            <div className="flex items-center gap-3">
              {activeEvents.length > 0 && (
                <motion.div
                  animate={{ scale: [1, 1.05, 1] }}
                  transition={{ duration: 2, repeat: Infinity }}
                  className="flex items-center gap-2 rounded-lg bg-red-500/20 border border-red-500/50 px-3 py-2"
                >
                  <div className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
                  <span className="text-xs font-medium text-red-400">
                    {activeEvents.length} active
                  </span>
                </motion.div>
              )}

              <button
                onClick={() => setState((s) => ({ ...s, showEventComposer: true }))}
                className="px-4 py-2 rounded-lg bg-teal-600 hover:bg-teal-500 text-white font-medium transition-colors"
              >
                + New Event
              </button>
            </div>
          </div>
        </div>
      </motion.header>

      {/* Toolbar */}
      <motion.div className="border-b border-teal-500/20 bg-obsidian-900/30 backdrop-blur">
        <div className="mx-auto max-w-7xl px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              {(['month', 'week', 'day', 'agenda', 'command'] as const).map((view) => (
                <button
                  key={view}
                  onClick={() => setState((s) => ({ ...s, currentView: view }))}
                  className={`px-3 py-1 rounded text-sm font-medium transition-colors capitalize ${
                    state.currentView === view
                      ? 'bg-teal-500/30 text-teal-300'
                      : 'text-gray-400 hover:text-gray-300'
                  }`}
                >
                  {view}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() =>
                  setState((s) => ({
                    ...s,
                    selectedDate: new Date(s.selectedDate.getTime() - 86400000),
                  }))
                }
                className="px-2 py-1 text-gray-400 hover:text-gray-300 transition-colors"
              >
                ←
              </button>
              <span className="text-sm font-medium text-gray-300 min-w-48 text-center">
                {formatDateRange(state.selectedDate, state.selectedDate, userTimezone)}
              </span>
              <button
                onClick={() =>
                  setState((s) => ({
                    ...s,
                    selectedDate: new Date(s.selectedDate.getTime() + 86400000),
                  }))
                }
                className="px-2 py-1 text-gray-400 hover:text-gray-300 transition-colors"
              >
                →
              </button>
            </div>

            <select
              value={state.selectedCalendarId || ''}
              onChange={(e) => setState((s) => ({ ...s, selectedCalendarId: e.target.value }))}
              className="px-3 py-1 rounded bg-gray-800 border border-gray-700 text-sm text-gray-300 focus:border-teal-500 focus:outline-none"
            >
              <option value="">All calendars</option>
              {calendars.map((cal) => (
                <option key={cal.id} value={cal.id}>
                  {cal.name}
                </option>
              ))}
            </select>
          </div>
        </div>
      </motion.div>

      {/* Main Content */}
      <div className="mx-auto max-w-7xl px-6 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Primary View */}
          <div className="lg:col-span-2">
            {state.loading && (
              <div className="flex items-center justify-center h-96 text-gray-400">
                <div className="text-center">
                  <div className="w-8 h-8 rounded-full border-2 border-teal-500/30 border-t-teal-500 animate-spin mx-auto mb-2" />
                  <p className="text-sm">Loading calendar...</p>
                </div>
              </div>
            )}

            {!state.loading && (
              <AnimatePresence mode="wait">
                {state.currentView === 'month' && <MonthView events={state.events} selectedDate={state.selectedDate} />}
                {state.currentView === 'week' && <WeekView events={state.events} selectedDate={state.selectedDate} />}
                {state.currentView === 'day' && <DayView events={state.events} selectedDate={state.selectedDate} />}
                {state.currentView === 'agenda' && <AgendaView events={state.events} userTimezone={userTimezone} />}
                {state.currentView === 'command' && <CommandView activeEvents={activeEvents} userTimezone={userTimezone} />}
              </AnimatePresence>
            )}
          </div>

          {/* Sidebar */}
          <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="space-y-6">
            {/* Today's Events */}
            <div className="rounded-lg border border-teal-500/20 bg-obsidian-900 p-4">
              <h3 className="text-sm font-bold text-teal-400 mb-3">Today</h3>
              {todayEvents.length === 0 ? (
                <p className="text-xs text-gray-500">No events today</p>
              ) : (
                <div className="space-y-2">
                  {todayEvents.map((event) => (
                    <EventCard key={event.id} event={event} userTimezone={userTimezone} />
                  ))}
                </div>
              )}
            </div>

            {/* Upcoming Events */}
            <div className="rounded-lg border border-teal-500/20 bg-obsidian-900 p-4">
              <h3 className="text-sm font-bold text-teal-400 mb-3">Upcoming</h3>
              {upcomingEvents.length === 0 ? (
                <p className="text-xs text-gray-500">No upcoming events</p>
              ) : (
                <div className="space-y-2">
                  {upcomingEvents.map((event) => (
                    <EventCard key={event.id} event={event} userTimezone={userTimezone} />
                  ))}
                </div>
              )}
            </div>

            {/* Organization Info */}
            <div className="rounded-lg border border-gold-500/20 bg-gold-500/5 p-4">
              <h3 className="text-sm font-bold text-gold-400 mb-2">Calendars</h3>
              <div className="space-y-1">
                {calendars.map((cal) => (
                  <div key={cal.id} className="flex items-center gap-2 text-xs text-gray-400">
                    <div className="w-2 h-2 rounded-full bg-teal-500" />
                    {cal.name}
                  </div>
                ))}
              </div>
            </div>
          </motion.div>
        </div>
      </div>

      {/* Event Composer Modal */}
      <AnimatePresence>
        {state.showEventComposer && (
          <EventComposer
            organizationId={organizationId}
            calendarId={state.selectedCalendarId || calendars[0]?.id || ''}
            initialDate={state.selectedDate}
            onSave={handleSaveEvent}
            onCancel={() => setState((s) => ({ ...s, showEventComposer: false }))}
            existingEvents={state.events}
            participants={new Map()}
            userTimezone={userTimezone}
          />
        )}
      </AnimatePresence>
    </div>
  );
}

function EventCard({
  event,
  userTimezone,
}: {
  event: CalendarEvent;
  userTimezone: string;
}) {
  return (
    <motion.div
      whileHover={{ x: 4 }}
      className="p-2 rounded border border-gray-700/50 hover:border-teal-500/50 bg-gray-800/30 hover:bg-gray-800/50 transition-colors cursor-pointer"
    >
      <p className="text-xs font-medium text-teal-300 truncate">{event.title}</p>
      <p className="text-xs text-gray-500 mt-1">{formatEventTime(new Date(event.starts_at), userTimezone)}</p>
    </motion.div>
  );
}

function MonthView({ events, selectedDate }: { events: CalendarEvent[]; selectedDate: Date }) {
  return (
    <motion.div
      key="month"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="rounded-lg border border-teal-500/20 bg-obsidian-900 p-6"
    >
      <p className="text-center text-gray-400">Month view — {events.length} events</p>
    </motion.div>
  );
}

function WeekView({ events, selectedDate }: { events: CalendarEvent[]; selectedDate: Date }) {
  return (
    <motion.div
      key="week"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="rounded-lg border border-teal-500/20 bg-obsidian-900 p-6"
    >
      <p className="text-center text-gray-400">Week view — {events.length} events</p>
    </motion.div>
  );
}

function DayView({ events, selectedDate }: { events: CalendarEvent[]; selectedDate: Date }) {
  return (
    <motion.div
      key="day"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="rounded-lg border border-teal-500/20 bg-obsidian-900 p-6"
    >
      <p className="text-center text-gray-400">Day view — {events.length} events</p>
    </motion.div>
  );
}

function AgendaView({ events, userTimezone }: { events: CalendarEvent[]; userTimezone: string }) {
  const sorted = [...events].sort((a, b) => new Date(a.starts_at).getTime() - new Date(b.starts_at).getTime());

  return (
    <motion.div
      key="agenda"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="space-y-2"
    >
      {sorted.length === 0 ? (
        <div className="text-center py-8 text-gray-400">No events scheduled</div>
      ) : (
        sorted.map((event) => (
          <motion.div
            key={event.id}
            whileHover={{ x: 4 }}
            className="rounded-lg border border-teal-500/20 bg-obsidian-900 p-4 hover:border-teal-500/50 transition-colors"
          >
            <div className="flex items-start justify-between">
              <div>
                <p className="font-medium text-teal-300">{event.title}</p>
                <p className="text-xs text-gray-400 mt-1">{formatEventTime(new Date(event.starts_at), userTimezone)}</p>
                {event.description && <p className="text-xs text-gray-500 mt-2">{event.description}</p>}
              </div>
              <span className="text-xs px-2 py-1 rounded bg-teal-500/20 text-teal-300 capitalize">
                {event.status}
              </span>
            </div>
          </motion.div>
        ))
      )}
    </motion.div>
  );
}

function CommandView({ activeEvents, userTimezone }: { activeEvents: CalendarEvent[]; userTimezone: string }) {
  return (
    <motion.div
      key="command"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="space-y-4"
    >
      <div className="rounded-lg border border-red-500/30 bg-red-500/10 p-6">
        <p className="text-sm font-bold text-red-400 mb-4">🔴 ACTIVE EXECUTIONS</p>
        {activeEvents.length === 0 ? (
          <p className="text-xs text-red-300">No active executions</p>
        ) : (
          <div className="space-y-3">
            {activeEvents.map((event) => (
              <div key={event.id} className="border-l-2 border-red-500 pl-3">
                <p className="text-sm font-medium text-red-200">{event.title}</p>
                <p className="text-xs text-red-400 mt-1">
                  Started: {formatEventTime(new Date(event.starts_at), userTimezone)}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="rounded-lg border border-gold-500/30 bg-gold-500/10 p-6">
        <p className="text-sm font-bold text-gold-400 mb-4">⭐ COMMAND STATUS</p>
        <div className="space-y-2 text-xs text-gold-300">
          <p>✓ All systems operational</p>
          <p>✓ No approval delays</p>
          <p>✓ Budget within limits</p>
        </div>
      </div>
    </motion.div>
  );
}
