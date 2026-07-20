import { describe, expect, it, vi } from 'vitest';
import type { PoolClient } from 'pg';
import { listMissions } from './missions.js';
import { decideApproval, listApprovals } from './approvals.js';
import { insertMissionEvent, listMissionEvents } from './events.js';

function mockClient(rows: unknown[] = []) {
  const query = vi.fn().mockResolvedValue({ rows });
  return { client: { query } as unknown as PoolClient, query };
}

describe('listMissions', () => {
  it('filters by status and orders newest first', async () => {
    const { client, query } = mockClient();
    await listMissions(client, { status: 'running', limit: 10 });
    expect(query).toHaveBeenCalledWith(
      expect.stringContaining('where status = $1 order by created_at desc'),
      ['running', 10],
    );
  });

  it('lists without filter when status is omitted', async () => {
    const { client, query } = mockClient();
    await listMissions(client, {});
    const [sql, values] = query.mock.calls[0] as [string, unknown[]];
    expect(sql).not.toContain('status = $1');
    expect(sql).toContain('order by created_at desc');
    expect(values).toEqual([50]);
  });

  it('clamps the limit to 1..200', async () => {
    const { client, query } = mockClient();
    await listMissions(client, { limit: 99999 });
    expect((query.mock.calls[0] as [string, unknown[]])[1]).toEqual([200]);
    await listMissions(client, { limit: 0 });
    expect((query.mock.calls[1] as [string, unknown[]])[1]).toEqual([1]);
  });
});

describe('listApprovals', () => {
  it('filters by state when provided', async () => {
    const { client, query } = mockClient();
    await listApprovals(client, { state: 'pending' });
    expect(query).toHaveBeenCalledWith(expect.stringContaining('where state = $1'), ['pending']);
  });
});

describe('decideApproval', () => {
  it('only resolves pending approvals and stamps the decision', async () => {
    const row = { id: 'a1', state: 'approved' };
    const { client, query } = mockClient([row]);
    const result = await decideApproval(client, 'a1', 'approved', 'user-1', 'looks good');
    const [sql, values] = query.mock.calls[0] as [string, unknown[]];
    expect(sql).toContain("where id = $1 and state = 'pending'");
    expect(sql).toContain('resolved_at = now()');
    expect(values).toEqual(['a1', 'approved', 'user-1', 'looks good']);
    expect(result).toBe(row);
  });

  it('returns null when no pending approval matches', async () => {
    const { client } = mockClient([]);
    await expect(decideApproval(client, 'missing', 'rejected', 'user-1')).resolves.toBeNull();
  });
});

describe('insertMissionEvent', () => {
  it('maps camelCase input to column values with defaults', async () => {
    const { client, query } = mockClient([{ id: 'e1' }]);
    await insertMissionEvent(client, {
      organizationId: 'org-1',
      missionId: 'm-1',
      eventType: 'mission.created',
      message: 'Mission created.',
    });
    const [sql, values] = query.mock.calls[0] as [string, unknown[]];
    expect(sql).toContain('insert into mission_events');
    expect(values).toEqual(['org-1', 'm-1', null, 'mission.created', 'Mission created.', {}]);
  });
});

describe('listMissionEvents', () => {
  it('orders chronologically and caps the limit', async () => {
    const { client, query } = mockClient();
    await listMissionEvents(client, 'm-1', 99999);
    expect(query).toHaveBeenCalledWith(expect.stringContaining('order by created_at asc'), ['m-1', 500]);
  });
});
