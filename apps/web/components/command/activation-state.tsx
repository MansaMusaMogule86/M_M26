import Link from 'next/link';
import { Database, FolderGit2, Plug, Rocket, Terminal } from 'lucide-react';

const STEPS = [
  {
    icon: Database,
    title: 'Connect Supabase',
    body: 'Point the platform at your Postgres instance and apply the migrations.',
    href: '/settings',
  },
  {
    icon: Plug,
    title: 'Connect a model provider',
    body: 'Add API credentials, or wire a local Ollama runtime for private inference.',
    href: '/integrations',
  },
  {
    icon: FolderGit2,
    title: 'Import your first repository',
    body: 'Bring an existing codebase under governed management.',
    href: '/empire/projects/new',
  },
  {
    icon: Rocket,
    title: 'Create your first project',
    body: 'Define an objective, a budget, and an operating status.',
    href: '/empire/projects/new',
  },
  {
    icon: Terminal,
    title: 'Launch your first mission',
    body: 'Issue a governed intent in shadow mode from the composer below.',
    href: '#command-composer',
  },
] as const;

export function ActivationState({ offline }: { offline: boolean }) {
  return (
    <section className="activation-panel" aria-labelledby="activation-title">
      <div>
        <span className="eyebrow">Activation</span>
        <h2 id="activation-title">Bring the command surface online</h2>
      </div>
      <p>
        {offline
          ? 'The orchestrator is unreachable, so there is no live signal yet. Complete the steps below and this page fills with real missions, approvals, and portfolio telemetry.'
          : 'No missions or projects exist yet. Complete the steps below and this page fills with real missions, approvals, and portfolio telemetry.'}
      </p>
      <div className="activation-grid">
        {STEPS.map((step, index) => (
          <Link key={step.title} href={step.href} className="activation-card">
            <span className="activation-icon">
              <step.icon size={16} aria-hidden="true" />
            </span>
            <span className="activation-step">Step {index + 1}</span>
            <strong>{step.title}</strong>
            <p>{step.body}</p>
          </Link>
        ))}
      </div>
    </section>
  );
}
