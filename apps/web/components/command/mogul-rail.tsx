import Link from 'next/link';
import type { CSSProperties } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { moguls as staticMoguls } from '@/lib/moguls';
import type { MogulSummary } from '@/lib/orchestrator';
import { readNumber, readString } from './format';

const STAGES = ['Architecture', 'Provisioning', 'Operational'] as const;

/**
 * Honest readiness: the seeded registry ships every Mogul at the Architecture
 * stage. A Mogul only advances to Provisioning once real teams and agents are
 * registered against it — nothing here claims Operational.
 */
function deriveStage(teamCount: number | null, agentCount: number | null): 0 | 1 {
  return teamCount !== null && agentCount !== null && teamCount + agentCount > 0 ? 1 : 0;
}

const STAGE_WIDTH = ['18%', '55%'] as const;

export function MogulRail({ apiMoguls }: { apiMoguls: MogulSummary[] | null }) {
  const bySlug = new Map(
    (apiMoguls ?? [])
      .map((m) => [readString(m.slug), m] as const)
      .filter((entry): entry is readonly [string, MogulSummary] => entry[0] !== null),
  );

  return (
    <details className="rail-section" open>
      <summary>Mogul Readiness</summary>
      <div className="rail-body">
        {apiMoguls === null && (
          <p className="no-signal">Registry offline — showing the static codename registry.</p>
        )}
        <div className="mogul-rail-list">
          {staticMoguls.map((mogul) => {
            const live = bySlug.get(mogul.slug);
            const teamCount = live ? readNumber(live.team_count) : null;
            const agentCount = live ? readNumber(live.agent_count) : null;
            const stage = deriveStage(teamCount, agentCount);
            return (
              <Link key={mogul.slug} href="/moguls" className="mogul-rail-card">
                <span className="mogul-glyph" aria-hidden="true">
                  {mogul.glyph}
                </span>
                <span className="mogul-rail-info">
                  <span className="mogul-rail-name">
                    {mogul.name}
                    <span className="mogul-rail-role">{mogul.role}</span>
                  </span>
                  <span className="mogul-meter" role="img" aria-label={`Readiness: ${STAGES[stage]} stage`}>
                    <span
                      className="mogul-meter-fill"
                      style={{ '--readiness': STAGE_WIDTH[stage] } as CSSProperties}
                    />
                  </span>
                  <span className="mogul-stage-row">
                    <span className="mogul-stage-current">{STAGES[stage]} stage</span>
                    <span>
                      {teamCount !== null && agentCount !== null
                        ? `${teamCount} teams · ${agentCount} agents`
                        : 'Teams and agents not yet provisioned'}
                    </span>
                  </span>
                </span>
              </Link>
            );
          })}
        </div>
        <Link href="/moguls" className="panel-link">
          Open the Mogul directory <ArrowUpRight size={12} aria-hidden="true" />
        </Link>
      </div>
    </details>
  );
}
