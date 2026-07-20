import Link from 'next/link';
import type { Mission } from '@/lib/orchestrator';
import {
  formatDateTime,
  formatUsd,
  missionStatusTone,
  missionTitle,
  readNumber,
  readString,
  statusBadgeClass,
  statusLabel,
} from './format';

const MAX_ROWS = 10;

export function MissionsTable({ missions }: { missions: Mission[] | null }) {
  const rows = missions?.slice(0, MAX_ROWS) ?? [];

  return (
    <section className="panel" aria-labelledby="recent-missions-title">
      <div className="section-head-row">
        <h2 id="recent-missions-title">Recent missions</h2>
        {missions !== null && missions.length > MAX_ROWS && (
          <span className="panel-link">
            Latest {MAX_ROWS} of {missions.length}
          </span>
        )}
      </div>

      {missions === null ? (
        <p className="no-signal">Mission registry offline — start the orchestrator to list missions.</p>
      ) : rows.length === 0 ? (
        <p className="no-signal">No missions yet — launch the first one from the composer above.</p>
      ) : (
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th scope="col">Mission</th>
                <th scope="col">Status</th>
                <th scope="col">Mode</th>
                <th scope="col">Cost</th>
                <th scope="col">Created</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((mission) => {
                const status = readString(mission.status);
                return (
                  <tr key={mission.id}>
                    <td>
                      <Link className="mission-link" href={`/command?mission=${mission.id}`}>
                        {missionTitle(mission)}
                      </Link>
                    </td>
                    <td>
                      <span className={statusBadgeClass(missionStatusTone(status))}>
                        {statusLabel(status)}
                      </span>
                    </td>
                    <td>
                      <span className="mm-chip">{statusLabel(readString(mission.execution_mode))}</span>
                    </td>
                    <td>{formatUsd(readNumber(mission.actual_cost_usd))}</td>
                    <td>{formatDateTime(readString(mission.created_at))}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
