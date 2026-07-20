import type { Metadata } from 'next';
import { readWorkflowDefinitions } from '@/components/empire/data-server';
import { Notice, PageHead, StatusBadge } from '@/components/empire/ui';

export const metadata: Metadata = { title: 'Workflows — MOGULS OS' };

export default async function WorkflowsPage() {
  const workflows = await readWorkflowDefinitions();

  return (
    <div className="page-stack">
      <PageHead
        eyebrow="Orchestration"
        title="Workflows"
        description="Workflow definitions declared in config/workflows. These are the orchestration contracts the runtime executes; run history lands when workflow execution is wired to the UI."
      />

      {workflows === null ? (
        <section className="empty-state">
          <strong>No workflow definitions readable</strong>
          <p>
            config/workflows could not be read from this environment. The definitions live in the repository —
            check the working directory and reload.
          </p>
        </section>
      ) : (
        <>
          <Notice muted title={`${workflows.length} workflow definitions in config`}>
            Read at request time from <span className="ep-mono">config/workflows/*.yaml</span>. Execution mode
            comes from each definition; step counts are parsed from the declared steps block.
          </Notice>
          <div className="ep-grid-3">
            {workflows.map((workflow) => (
              <article className="mm-card" key={workflow.key} aria-label={`Workflow: ${workflow.name}`}>
                <div className="ep-badges">
                  {workflow.executionMode ? (
                    <StatusBadge
                      tone={workflow.executionMode === 'shadow' ? 'demo' : 'approval'}
                      label={`${workflow.executionMode} mode`}
                    />
                  ) : (
                    <span className="mm-chip">mode not declared</span>
                  )}
                </div>
                <h3 style={{ margin: 0, fontSize: 15 }}>{workflow.name}</h3>
                <dl>
                  <div className="ep-kv-row">
                    <dt>Key</dt>
                    <dd className="ep-mono">{workflow.key}</dd>
                  </div>
                  <div className="ep-kv-row">
                    <dt>Steps</dt>
                    <dd>{workflow.stepCount}</dd>
                  </div>
                  <div className="ep-kv-row">
                    <dt>Owner</dt>
                    <dd>{workflow.ownerMogul ?? '—'}</dd>
                  </div>
                </dl>
              </article>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
