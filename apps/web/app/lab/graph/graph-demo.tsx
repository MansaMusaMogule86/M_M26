'use client';

import { useState } from 'react';
import { CompanyGraph, type GraphMogul } from '@/components/company-graph';
import {
  AnimatedCounter,
  LiveEventTicker,
  MagneticButton,
  MotionProvider,
  PageTransition,
  PanelExpansion,
  PulseIndicator,
  SignalPath,
  StaggerReveal,
  TextReveal,
  type PulseTone,
} from '@/components/motion';

type DemoEvent = { id: string; time: string; text: string };

const INITIAL_EVENTS: DemoEvent[] = [
  { id: 'evt-3', time: '09:41', text: 'Griot requested approval for the launch narrative.' },
  { id: 'evt-2', time: '09:38', text: 'Kankou synced 128 new CRM accounts.' },
  { id: 'evt-1', time: '09:32', text: 'Dendi completed the onboarding workflow audit.' },
];

const PULSE_TONES: { tone: PulseTone; label: string }[] = [
  { tone: 'active', label: 'Active' },
  { tone: 'ready', label: 'Ready' },
  { tone: 'blocked', label: 'Blocked' },
  { tone: 'approval', label: 'Approval' },
  { tone: 'live', label: 'Live' },
  { tone: 'demo', label: 'Demo' },
];

export function GraphDemo({ moguls }: { moguls: GraphMogul[] }) {
  const [selectedSlug, setSelectedSlug] = useState<string | null>(null);
  const [events, setEvents] = useState<DemoEvent[]>(INITIAL_EVENTS);
  const [detailsOpen, setDetailsOpen] = useState(false);

  const addEvent = () => {
    const now = new Date();
    const time = now.toTimeString().slice(0, 5);
    setEvents((prev) =>
      [{ id: `evt-${now.getTime()}`, time, text: 'Simulated signal from the demo console.' }, ...prev].slice(
        0,
        5,
      ),
    );
  };

  return (
    <MotionProvider>
      <PageTransition className="page-stack">
        <section className="panel">
          <h2>Living Company Graph</h2>
          <CompanyGraph
            moguls={moguls}
            center={{ label: 'Portfolio Expansion', status: 'Orchestrating', progress: 0.62 }}
            onSelectMogul={setSelectedSlug}
          />
          <p style={{ margin: '14px 0 0', color: 'var(--muted)', fontSize: 12 }}>
            {selectedSlug
              ? `onSelectMogul fired: ${selectedSlug}`
              : 'Tab to a node and press Enter, or click — connections highlight and the inspector updates.'}
          </p>
        </section>

        <section className="panel">
          <h2>Motion primitives</h2>
          <StaggerReveal className="metric-grid" stagger={0.1}>
            <div className="metric-card">
              <span>AnimatedCounter</span>
              <strong>
                <AnimatedCounter value={128400} />
              </strong>
              <small>Revenue events processed</small>
            </div>
            <div className="metric-card">
              <span>AnimatedCounter (decimals)</span>
              <strong className="tone-positive">
                <AnimatedCounter value={99.2} decimals={1} duration={1.8} />
              </strong>
              <small>Fleet uptime percent</small>
            </div>
            <div className="metric-card">
              <span>PulseIndicator tones</span>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px 16px' }}>
                {PULSE_TONES.map(({ tone, label }) => (
                  <span
                    key={tone}
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 7,
                      fontSize: 11,
                      color: 'var(--muted)',
                    }}
                  >
                    <PulseIndicator tone={tone} label={`${label} status`} />
                    {label}
                  </span>
                ))}
              </div>
            </div>
            <div className="metric-card">
              <span>MagneticButton</span>
              <div style={{ display: 'flex', gap: 10, marginTop: 6 }}>
                <MagneticButton className="mm-button" onClick={() => setDetailsOpen((open) => !open)}>
                  Toggle details
                </MagneticButton>
                <MagneticButton className="mm-button mm-button-ghost" strength={4} onClick={addEvent}>
                  Simulate event
                </MagneticButton>
              </div>
            </div>
          </StaggerReveal>

          <PanelExpansion open={detailsOpen} className="command-result" duration={0.4}>
            <p style={{ margin: 0, color: 'var(--muted)', fontSize: 12 }}>
              PanelExpansion animates height and opacity for inline detail surfaces like this one.
            </p>
          </PanelExpansion>
        </section>

        <section className="grid-2">
          <div className="panel">
            <h2>
              <TextReveal as="span" text="LiveEventTicker" />
            </h2>
            <LiveEventTicker
              className="activity-list"
              items={events}
              ariaLabel="Demo event stream"
              renderItem={(event) => (
                <div className="activity">
                  <time>{event.time}</time>
                  <strong>{event.text}</strong>
                </div>
              )}
            />
          </div>
          <div className="panel">
            <h2>SignalPath</h2>
            <svg viewBox="0 0 320 130" style={{ width: '100%', height: 'auto' }} aria-hidden="true">
              <SignalPath d="M 12 40 C 90 4 230 76 308 40" tone="active" duration={3.2} />
              <SignalPath
                d="M 12 96 C 110 132 210 60 308 96"
                tone="approval"
                direction="reverse"
                duration={4.2}
              />
              <SignalPath d="M 12 68 C 120 68 200 68 308 68" tone="idle" showDot={false} />
            </svg>
            <p style={{ margin: '10px 0 0', color: 'var(--muted)', fontSize: 12 }}>
              Forward teal signal, reverse gold signal, static idle path.
            </p>
          </div>
        </section>
      </PageTransition>
    </MotionProvider>
  );
}
