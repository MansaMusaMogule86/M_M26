'use client';
import { useState } from 'react';

export function MissionCommand() {
  const [intent, setIntent] = useState('Audit MOGULS OS and create a prioritized remediation plan.');
  const [state, setState] = useState('idle');
  const [result, setResult] = useState('');
  async function submit() {
    setState('running');
    setResult('');
    try {
      const response = await fetch('/api/missions', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          companyId: '00000000-0000-0000-0000-000000000101',
          intent,
          executionMode: 'shadow',
        }),
      });
      const body = await response.json();
      if (!response.ok) throw new Error(body.error ?? 'Mission creation failed');
      setResult(`Mission ${body.id ?? body.mission?.id ?? 'created'} entered planning.`);
      setState('complete');
    } catch (error) {
      setResult(error instanceof Error ? error.message : String(error));
      setState('error');
    }
  }
  return (
    <section className="command-box">
      <div>
        <span className="eyebrow">Founder command</span>
        <h2>Issue a governed mission</h2>
      </div>
      <textarea value={intent} onChange={(e) => setIntent(e.target.value)} />
      <div className="command-row">
        <span>Mode: Shadow</span>
        <button onClick={submit} disabled={state === 'running'}>
          {state === 'running' ? 'Planning…' : 'Execute mission'}
        </button>
      </div>
      {result && <p className={`command-result ${state}`}>{result}</p>}
    </section>
  );
}
