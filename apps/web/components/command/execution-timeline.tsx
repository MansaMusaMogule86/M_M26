'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { relativeTime, statusBadgeClass, missionStatusTone, statusLabel } from './format';

export type TimelineMission = {
  id: string;
  title: string;
  status: string | null;
  createdAt: string | null;
};

export type TimelineEvent = {
  id: string;
  eventType: string;
  message: string;
  createdAt: string | null;
  payloadJson: string | null;
};

const ACTIVE_STATUSES = new Set(['planning', 'running', 'awaiting_approval', 'approved']);
const POLL_INTERVAL_MS = 5000;

function mapEvent(raw: unknown): TimelineEvent | null {
  if (typeof raw !== 'object' || raw === null) return null;
  const record = raw as Record<string, unknown>;
  if (typeof record.id !== 'string' || typeof record.event_type !== 'string') return null;
  const message = typeof record.message === 'string' ? record.message : record.event_type;
  let payloadJson: string | null = null;
  if (record.payload !== undefined && record.payload !== null) {
    try {
      payloadJson = JSON.stringify(record.payload, null, 2);
    } catch {
      payloadJson = null;
    }
  }
  return {
    id: record.id,
    eventType: record.event_type,
    message,
    createdAt: typeof record.created_at === 'string' ? record.created_at : null,
    payloadJson,
  };
}

export function ExecutionTimeline({
  missions,
  initialMissionId,
  initialEvents,
}: {
  missions: TimelineMission[];
  initialMissionId: string | null;
  initialEvents: TimelineEvent[] | null;
}) {
  const [selectedId, setSelectedId] = useState<string | null>(initialMissionId ?? missions[0]?.id ?? null);
  const [events, setEvents] = useState<TimelineEvent[]>(initialEvents ?? []);
  const [filter, setFilter] = useState<string>('all');
  const [expanded, setExpanded] = useState<ReadonlySet<string>>(new Set());
  const [feedNote, setFeedNote] = useState<string | null>(
    initialEvents === null && initialMissionId !== null ? 'Live feed unreachable — retrying.' : null,
  );
  const loadedFor = useRef<string | null>(initialEvents === null ? null : initialMissionId);

  const selectedMission = missions.find((m) => m.id === selectedId) ?? null;
  const isActive = selectedMission !== null && ACTIVE_STATUSES.has(selectedMission.status ?? '');

  const load = useCallback(async (missionId: string) => {
    try {
      const response = await fetch(`/api/events/${encodeURIComponent(missionId)}`, { cache: 'no-store' });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const body: unknown = await response.json();
      const rawEvents =
        typeof body === 'object' && body !== null && Array.isArray((body as { events?: unknown }).events)
          ? ((body as { events: unknown[] }).events as unknown[])
          : [];
      setEvents(rawEvents.map(mapEvent).filter((e): e is TimelineEvent => e !== null));
      loadedFor.current = missionId;
      setFeedNote(null);
    } catch {
      setFeedNote('Live feed unreachable — the orchestrator may be offline.');
      if (loadedFor.current !== missionId) setEvents([]);
    }
  }, []);

  // Fetch when the selection changes to a mission we have not loaded yet.
  useEffect(() => {
    if (selectedId && loadedFor.current !== selectedId) void load(selectedId);
  }, [selectedId, load]);

  // Poll only while the selected mission is still in flight.
  useEffect(() => {
    if (!selectedId || !isActive) return;
    const timer = setInterval(() => void load(selectedId), POLL_INTERVAL_MS);
    return () => clearInterval(timer);
  }, [selectedId, isActive, load]);

  const eventTypes = [...new Set(events.map((e) => e.eventType))];
  const visibleEvents = (filter === 'all' ? events : events.filter((e) => e.eventType === filter))
    .slice()
    .reverse();

  function toggleExpanded(id: string) {
    setExpanded((current) => {
      const next = new Set(current);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  if (missions.length === 0) {
    return (
      <section className="panel" aria-labelledby="timeline-title">
        <div className="section-head-row">
          <h2 id="timeline-title">Live execution timeline</h2>
        </div>
        <p className="no-signal">
          No execution events yet — launch a mission in shadow mode from the composer above and its planning
          events will stream here.
        </p>
      </section>
    );
  }

  return (
    <section className="panel" aria-labelledby="timeline-title">
      <div className="section-head-row">
        <h2 id="timeline-title">Live execution timeline</h2>
        {isActive && (
          <span className="timeline-live-note">
            <span className="status-dot" aria-hidden="true" />
            Live — refreshing every 5s
          </span>
        )}
      </div>
      <div className="timeline-layout">
        <div className="timeline-missions" role="list" aria-label="Recent missions">
          {missions.map((mission) => (
            <button
              key={mission.id}
              type="button"
              className="timeline-mission"
              aria-current={mission.id === selectedId}
              onClick={() => {
                setSelectedId(mission.id);
                setFilter('all');
              }}
            >
              <span className="timeline-mission-title">{mission.title}</span>
              <span className="timeline-mission-meta">
                <span className={statusBadgeClass(missionStatusTone(mission.status))}>
                  {statusLabel(mission.status)}
                </span>
                <time suppressHydrationWarning>{relativeTime(mission.createdAt)}</time>
              </span>
            </button>
          ))}
        </div>

        <div>
          {eventTypes.length > 1 && (
            <div className="timeline-filters" role="group" aria-label="Filter events by type">
              <button
                type="button"
                className="filter-chip"
                aria-pressed={filter === 'all'}
                onClick={() => setFilter('all')}
              >
                All
              </button>
              {eventTypes.map((type) => (
                <button
                  key={type}
                  type="button"
                  className="filter-chip"
                  aria-pressed={filter === type}
                  onClick={() => setFilter(type)}
                >
                  {type}
                </button>
              ))}
            </div>
          )}

          {feedNote && (
            <p className="no-signal" role="status">
              {feedNote}
            </p>
          )}

          {visibleEvents.length === 0 && !feedNote ? (
            <p className="no-signal">No events recorded for this mission yet.</p>
          ) : (
            <ol className="timeline-events" aria-live="polite" aria-label="Mission events">
              {visibleEvents.map((event) => (
                <li key={event.id} className="timeline-event">
                  <div className="timeline-event-head">
                    <span className="mm-chip">{event.eventType}</span>
                    <span className="timeline-event-message">{event.message}</span>
                    <time dateTime={event.createdAt ?? undefined} suppressHydrationWarning>
                      {relativeTime(event.createdAt)}
                    </time>
                  </div>
                  {event.payloadJson !== null && (
                    <>
                      <button
                        type="button"
                        className="timeline-toggle"
                        aria-expanded={expanded.has(event.id)}
                        onClick={() => toggleExpanded(event.id)}
                      >
                        {expanded.has(event.id) ? 'Hide payload' : 'View payload'}
                      </button>
                      {expanded.has(event.id) && <pre className="timeline-payload">{event.payloadJson}</pre>}
                    </>
                  )}
                </li>
              ))}
            </ol>
          )}
        </div>
      </div>
    </section>
  );
}
