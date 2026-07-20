'use client';

import { useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

export type ComposerProject = {
  id: string;
  name: string;
  companyId: string | null;
  status: string | null;
  demo: boolean;
};

export type ComposerMogul = {
  slug: string;
  name: string;
  role: string;
  glyph: string;
};

type ExecutionMode = 'shadow' | 'advisory' | 'approval_required';

const MODES: { value: ExecutionMode; label: string; hint: string }[] = [
  { value: 'shadow', label: 'Shadow', hint: 'Plans and simulates — nothing executes against live systems.' },
  {
    value: 'advisory',
    label: 'Advisory',
    hint: 'Produces recommendations only; a human decides every step.',
  },
  {
    value: 'approval_required',
    label: 'Controlled',
    hint: 'May execute, but only after each gated action is approved in the Trust Center.',
  },
];

const MIN_INTENT_LENGTH = 10; // matches createMissionSchema intent minimum

function autoGrow(textarea: HTMLTextAreaElement | null) {
  if (!textarea) return;
  textarea.style.height = 'auto';
  textarea.style.height = `${textarea.scrollHeight}px`;
}

export function CommandComposer({
  projects,
  moguls,
  defaultCompanyId,
}: {
  projects: ComposerProject[];
  moguls: ComposerMogul[];
  defaultCompanyId: string;
}) {
  const router = useRouter();
  const [intent, setIntent] = useState('');
  const [projectId, setProjectId] = useState('');
  const [selectedMoguls, setSelectedMoguls] = useState<string[]>([]);
  const [mode, setMode] = useState<ExecutionMode>('shadow');
  const [budget, setBudget] = useState('10');
  const [deadline, setDeadline] = useState('');
  const [phase, setPhase] = useState<'idle' | 'submitting' | 'success' | 'error'>('idle');
  const [feedback, setFeedback] = useState('');
  const [createdMissionId, setCreatedMissionId] = useState<string | null>(null);

  const trimmed = intent.trim();
  const canSubmit = trimmed.length >= MIN_INTENT_LENGTH && phase !== 'submitting';
  const activeMode = MODES.find((m) => m.value === mode) ?? MODES[0];

  function toggleMogul(slug: string) {
    setSelectedMoguls((current) =>
      current.includes(slug) ? current.filter((s) => s !== slug) : [...current, slug],
    );
  }

  async function submit() {
    if (!canSubmit) return;
    setPhase('submitting');
    setFeedback('');
    setCreatedMissionId(null);

    const selectedProject = projects.find((p) => p.id === projectId);
    const parsedBudget = Number(budget);
    const body: Record<string, unknown> = {
      companyId: selectedProject?.companyId ?? defaultCompanyId,
      intent: trimmed,
      executionMode: mode,
      requestedMoguls: selectedMoguls,
      maxCostUsd: Number.isFinite(parsedBudget) && parsedBudget >= 0 ? parsedBudget : 10,
    };
    if (selectedProject) body.projectId = selectedProject.id;
    if (deadline) {
      const deadlineAt = new Date(deadline);
      if (!Number.isNaN(deadlineAt.getTime())) body.deadlineAt = deadlineAt.toISOString();
    }

    try {
      const response = await fetch('/api/missions', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify(body),
      });
      const result: unknown = await response.json().catch(() => null);
      if (!response.ok) {
        const message =
          typeof result === 'object' && result !== null && 'error' in result
            ? String((result as { error: unknown }).error)
            : `Mission creation failed (HTTP ${response.status})`;
        throw new Error(message);
      }
      const id =
        typeof result === 'object' && result !== null && 'id' in result
          ? String((result as { id: unknown }).id)
          : null;
      setPhase('success');
      setCreatedMissionId(id);
      setFeedback('Mission accepted — it entered planning in the orchestrator.');
      setIntent('');
      router.refresh();
    } catch (error) {
      setPhase('error');
      setFeedback(error instanceof Error ? error.message : String(error));
    }
  }

  return (
    <section className="composer" aria-labelledby="command-composer-title">
      <div className="composer-head">
        <span className="eyebrow">Command Intelligence</span>
        <h2 id="command-composer-title">Issue a governed mission</h2>
        <p>
          Describe the outcome. The planner decomposes it across the Moguls, Gbara evaluates policy, and
          nothing executes without the right approvals.
        </p>
      </div>

      <div className="composer-field">
        <label className="composer-label" htmlFor="composer-intent">
          Mission intent
        </label>
        <textarea
          id="composer-intent"
          className="composer-textarea"
          value={intent}
          placeholder="Example: Audit the RIT Employer Relations CRM and prepare a prioritized remediation plan."
          onChange={(event) => {
            setIntent(event.target.value);
            autoGrow(event.target);
          }}
          onKeyDown={(event) => {
            if ((event.metaKey || event.ctrlKey) && event.key === 'Enter') {
              event.preventDefault();
              void submit();
            }
          }}
          ref={(el) => autoGrow(el)}
          aria-describedby="composer-intent-hint"
        />
        <div className="composer-hints" id="composer-intent-hint">
          <span>Slash hints:</span>
          <kbd>/plan</kbd>
          <kbd>/audit</kbd>
          <kbd>/research</kbd>
          <span aria-hidden="true">·</span>
          <span>Cmd/Ctrl + Enter to submit · {MIN_INTENT_LENGTH} characters minimum</span>
        </div>
      </div>

      <div className="composer-controls">
        <div className="composer-field">
          <label className="composer-label" htmlFor="composer-project">
            Project
          </label>
          <select
            id="composer-project"
            className="composer-select"
            value={projectId}
            onChange={(event) => setProjectId(event.target.value)}
          >
            <option value="">No project — company level</option>
            {projects.map((project) => (
              <option key={project.id} value={project.id}>
                {project.demo ? '[DEMO] ' : ''}
                {project.name}
              </option>
            ))}
          </select>
        </div>

        <div className="composer-field">
          <span className="composer-label" id="composer-mode-label">
            Execution mode
          </span>
          <div className="mode-pill-group" role="group" aria-labelledby="composer-mode-label">
            {MODES.map((m) => (
              <button
                key={m.value}
                type="button"
                className="mode-pill"
                aria-pressed={mode === m.value}
                onClick={() => setMode(m.value)}
              >
                {m.label}
              </button>
            ))}
          </div>
          <p className="mode-hint">{activeMode?.hint ?? ''}</p>
        </div>
      </div>

      <div className="composer-field">
        <span className="composer-label" id="composer-moguls-label">
          Requested Moguls
        </span>
        <div className="chip-row" role="group" aria-labelledby="composer-moguls-label">
          <button
            type="button"
            className="mogul-chip"
            aria-pressed={selectedMoguls.length === 0}
            onClick={() => setSelectedMoguls([])}
          >
            Auto-assign
          </button>
          {moguls.map((mogul) => (
            <button
              key={mogul.slug}
              type="button"
              className="mogul-chip"
              aria-pressed={selectedMoguls.includes(mogul.slug)}
              onClick={() => toggleMogul(mogul.slug)}
              title={mogul.role}
            >
              <span className="mogul-chip-glyph" aria-hidden="true">
                {mogul.glyph}
              </span>
              {mogul.name}
            </button>
          ))}
        </div>
      </div>

      <details className="composer-options">
        <summary>Options — budget and deadline</summary>
        <div className="composer-options-grid">
          <div className="composer-field">
            <label className="composer-label" htmlFor="composer-budget">
              Budget cap (USD)
            </label>
            <input
              id="composer-budget"
              className="composer-input"
              type="number"
              min="0"
              step="0.5"
              value={budget}
              onChange={(event) => setBudget(event.target.value)}
            />
          </div>
          <div className="composer-field">
            <label className="composer-label" htmlFor="composer-deadline">
              Deadline
            </label>
            <input
              id="composer-deadline"
              className="composer-input"
              type="datetime-local"
              value={deadline}
              onChange={(event) => setDeadline(event.target.value)}
            />
          </div>
        </div>
      </details>

      <div className="composer-footer">
        <span className="composer-hints">
          {selectedMoguls.length === 0
            ? 'The planner routes across all eight Moguls.'
            : `Routing to ${selectedMoguls.length} Mogul${selectedMoguls.length === 1 ? '' : 's'}.`}
        </span>
        <button type="button" className="mm-button" onClick={() => void submit()} disabled={!canSubmit}>
          {phase === 'submitting' ? 'Planning…' : 'Launch mission'}
        </button>
      </div>

      {phase === 'success' && (
        <p className="command-result complete" role="status">
          {feedback}{' '}
          {createdMissionId && (
            <Link className="composer-result-link" href={`/command?mission=${createdMissionId}`}>
              Follow it in the execution timeline
            </Link>
          )}
        </p>
      )}
      {phase === 'error' && (
        <p className="command-result error" role="alert">
          {feedback}
        </p>
      )}
    </section>
  );
}
