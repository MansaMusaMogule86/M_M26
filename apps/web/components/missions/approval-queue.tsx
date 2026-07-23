'use client';

import { useEffect, useState } from 'react';
import type { ApprovalRequest } from '@moguls/shared-types';

interface ApprovalQueueProps {
  autoRefresh?: boolean;
  refreshInterval?: number;
  onApprovalChange?: (approval: ApprovalRequest, approved: boolean) => void;
}

export function ApprovalQueue({
  autoRefresh = true,
  refreshInterval = 5000,
  onApprovalChange,
}: ApprovalQueueProps) {
  const [approvals, setApprovals] = useState<ApprovalRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const [processingId, setProcessingId] = useState<string | null>(null);

  const fetchApprovals = async () => {
    try {
      setRefreshing(true);
      const response = await fetch('/api/missions/approvals');

      if (!response.ok) {
        throw new Error(`Failed to fetch approvals: ${response.statusText}`);
      }

      const data = await response.json();
      setApprovals(data || []);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unknown error');
    } finally {
      setRefreshing(false);
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchApprovals();
  }, []);

  useEffect(() => {
    if (!autoRefresh) return;

    const interval = setInterval(fetchApprovals, refreshInterval);
    return () => clearInterval(interval);
  }, [autoRefresh, refreshInterval]);

  const handleApprove = async (approvalId: string) => {
    await processApproval(approvalId, true);
  };

  const handleReject = async (approvalId: string) => {
    await processApproval(approvalId, false);
  };

  const processApproval = async (approvalId: string, approved: boolean) => {
    setProcessingId(approvalId);

    try {
      const response = await fetch('/api/missions/approvals', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          approvalId,
          approved,
          reason: !approved ? 'Rejected by user' : undefined,
        }),
      });

      if (!response.ok) {
        throw new Error(`Failed to process approval: ${response.statusText}`);
      }

      const updatedApproval = await response.json();

      // Update local state
      setApprovals(
        approvals.map((a) => (a.id === approvalId ? updatedApproval : a))
      );

      // Notify parent
      const approval = approvals.find((a) => a.id === approvalId);
      if (approval && onApprovalChange) {
        onApprovalChange(approval, approved);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to process approval');
    } finally {
      setProcessingId(null);
    }
  };

  if (loading) {
    return (
      <div className="approval-queue loading">
        <div className="spinner" />
        <p>Loading approval requests...</p>
      </div>
    );
  }

  const pendingApprovals = approvals.filter((a) => a.status === 'pending');
  const processedApprovals = approvals.filter((a) => a.status !== 'pending');

  return (
    <div className="approval-queue-container">
      <div className="queue-header">
        <h2>Approval Queue</h2>
        <button
          onClick={fetchApprovals}
          disabled={refreshing}
          className="btn btn-sm btn-secondary"
          title="Refresh approvals"
        >
          {refreshing ? 'Refreshing...' : 'Refresh'}
        </button>
      </div>

      {error && (
        <div className="error-banner" role="alert">
          {error}
        </div>
      )}

      <div className="queue-content">
        <div className="pending-section">
          <div className="section-header">
            <h3>Pending Approvals</h3>
            {pendingApprovals.length > 0 && (
              <span className="badge-count">{pendingApprovals.length}</span>
            )}
          </div>

          {pendingApprovals.length === 0 ? (
            <p className="no-signal">No pending approvals</p>
          ) : (
            <div className="approvals-list">
              {pendingApprovals.map((approval) => (
                <ApprovalCard
                  key={approval.id}
                  approval={approval}
                  onApprove={() => handleApprove(approval.id)}
                  onReject={() => handleReject(approval.id)}
                  isProcessing={processingId === approval.id}
                />
              ))}
            </div>
          )}
        </div>

        {processedApprovals.length > 0 && (
          <div className="processed-section">
            <div className="section-header">
              <h3>Processed Approvals</h3>
              <span className="badge-count">{processedApprovals.length}</span>
            </div>
            <div className="approvals-list">
              {processedApprovals.map((approval) => (
                <ApprovalCard
                  key={approval.id}
                  approval={approval}
                  isProcessed={true}
                />
              ))}
            </div>
          </div>
        )}
      </div>

      <style jsx>{`
        .approval-queue-container {
          display: flex;
          flex-direction: column;
          gap: 16px;
        }

        .queue-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 16px;
          border: 1px solid var(--border-color);
          border-radius: 8px;
          background: var(--background-secondary);
        }

        .queue-header h2 {
          margin: 0;
          font-size: 18px;
        }

        .queue-content {
          display: flex;
          flex-direction: column;
          gap: 20px;
        }

        .pending-section,
        .processed-section {
          border: 1px solid var(--border-color);
          border-radius: 8px;
          padding: 16px;
          background: var(--background-secondary);
        }

        .section-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 12px;
        }

        .section-header h3 {
          margin: 0;
          font-size: 14px;
        }

        .badge-count {
          background: var(--primary-color);
          color: white;
          padding: 2px 8px;
          border-radius: 12px;
          font-size: 12px;
          font-weight: 500;
        }

        .approvals-list {
          display: flex;
          flex-direction: column;
          gap: 8px;
        }

        .no-signal {
          color: var(--text-secondary);
          font-size: 14px;
          padding: 16px;
          text-align: center;
        }

        .loading {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          gap: 12px;
          padding: 40px;
        }

        .spinner {
          width: 32px;
          height: 32px;
          border: 3px solid var(--border-color);
          border-top-color: var(--primary-color);
          border-radius: 50%;
          animation: spin 0.6s linear infinite;
        }

        @keyframes spin {
          to {
            transform: rotate(360deg);
          }
        }

        .error-banner {
          background: var(--error-background);
          color: var(--error-text);
          padding: 12px;
          border-radius: 4px;
          font-size: 14px;
        }

        .btn {
          padding: 6px 12px;
          border: 1px solid var(--border-color);
          border-radius: 4px;
          font-size: 12px;
          font-weight: 500;
          cursor: pointer;
          transition: all 0.2s;
        }

        .btn:disabled {
          opacity: 0.6;
          cursor: not-allowed;
        }

        .btn-secondary {
          background: var(--background-tertiary);
          color: var(--text-primary);
        }

        .btn-sm {
          padding: 4px 8px;
          font-size: 11px;
        }
      `}</style>
    </div>
  );
}

interface ApprovalCardProps {
  approval: ApprovalRequest;
  onApprove?: () => void;
  onReject?: () => void;
  isProcessing?: boolean;
  isProcessed?: boolean;
}

function ApprovalCard({
  approval,
  onApprove,
  onReject,
  isProcessing = false,
  isProcessed = false,
}: ApprovalCardProps) {
  const expiresAt = approval.expires_at ? new Date(approval.expires_at) : null;
  const isExpired = !!(expiresAt && expiresAt < new Date());
  const timeUntilExpiry = expiresAt
    ? formatTimeRemaining(expiresAt.getTime() - Date.now())
    : null;

  return (
    <div className={`approval-card status-${approval.status}`}>
      <div className="card-header">
        <div className="card-title">
          <h4>Task Approval Required</h4>
          <span className={`status-badge status-${approval.status}`}>
            {approval.status.toUpperCase()}
          </span>
        </div>
        {isExpired && (
          <span className="expiry-warning">EXPIRED</span>
        )}
      </div>

      <div className="card-details">
        <div className="detail-row">
          <span className="detail-label">Mission:</span>
          <span className="detail-value">{approval.mission_execution_id}</span>
        </div>

        {approval.task_execution_id && (
          <div className="detail-row">
            <span className="detail-label">Task:</span>
            <span className="detail-value">{approval.task_execution_id}</span>
          </div>
        )}

        {approval.rejected_reason && (
          <div className="detail-row">
            <span className="detail-label">Rejection Reason:</span>
            <span className="detail-value error">{approval.rejected_reason}</span>
          </div>
        )}

        {approval.approved_at && (
          <div className="detail-row">
            <span className="detail-label">Approved:</span>
            <span className="detail-value">
              {new Date(approval.approved_at).toLocaleString()}
            </span>
          </div>
        )}

        {timeUntilExpiry && !isProcessed && (
          <div className="detail-row expiry">
            <span className="detail-label">Expires in:</span>
            <span className="detail-value">{timeUntilExpiry}</span>
          </div>
        )}
      </div>

      {!isProcessed && (
        <div className="card-actions">
          <button
            onClick={onApprove}
            disabled={isProcessing || isExpired}
            className="btn btn-success"
            title="Approve this request"
          >
            {isProcessing ? 'Processing...' : 'Approve'}
          </button>
          <button
            onClick={onReject}
            disabled={isProcessing || isExpired}
            className="btn btn-danger"
            title="Reject this request"
          >
            {isProcessing ? 'Processing...' : 'Reject'}
          </button>
        </div>
      )}

      <style jsx>{`
        .approval-card {
          border: 1px solid var(--border-color);
          border-left: 4px solid var(--border-color);
          border-radius: 4px;
          padding: 12px;
          background: var(--background-primary);
        }

        .approval-card.status-pending {
          border-left-color: #3b82f6;
        }

        .approval-card.status-approved {
          border-left-color: #10b981;
        }

        .approval-card.status-rejected {
          border-left-color: #ef4444;
        }

        .approval-card.status-expired {
          border-left-color: #f59e0b;
        }

        .card-header {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          margin-bottom: 8px;
        }

        .card-title {
          display: flex;
          align-items: center;
          gap: 8px;
        }

        .card-title h4 {
          margin: 0;
          font-size: 13px;
          font-weight: 500;
        }

        .status-badge {
          padding: 2px 6px;
          border-radius: 2px;
          font-size: 11px;
          font-weight: 500;
        }

        .status-badge.status-pending {
          background: #dbeafe;
          color: #0c2d6b;
        }

        .status-badge.status-approved {
          background: #d1fae5;
          color: #065f46;
        }

        .status-badge.status-rejected {
          background: #fee2e2;
          color: #991b1b;
        }

        .status-badge.status-expired {
          background: #fef3c7;
          color: #78350f;
        }

        .expiry-warning {
          background: var(--error-background);
          color: var(--error-text);
          padding: 2px 6px;
          border-radius: 2px;
          font-size: 11px;
          font-weight: 500;
        }

        .card-details {
          display: flex;
          flex-direction: column;
          gap: 6px;
          margin-bottom: 8px;
        }

        .detail-row {
          display: flex;
          align-items: center;
          gap: 8px;
          font-size: 12px;
        }

        .detail-row.expiry {
          padding: 4px 0;
          color: var(--warning-text);
        }

        .detail-label {
          font-weight: 500;
          color: var(--text-secondary);
          min-width: 80px;
        }

        .detail-value {
          color: var(--text-primary);
          font-family: monospace;
          font-size: 11px;
        }

        .detail-value.error {
          color: var(--error-text);
        }

        .card-actions {
          display: flex;
          gap: 8px;
        }

        .btn {
          flex: 1;
          padding: 6px 12px;
          border: 1px solid var(--border-color);
          border-radius: 3px;
          font-size: 12px;
          font-weight: 500;
          cursor: pointer;
          transition: all 0.2s;
        }

        .btn:disabled {
          opacity: 0.6;
          cursor: not-allowed;
        }

        .btn-success {
          background: #d1fae5;
          color: #065f46;
          border-color: #10b981;
        }

        .btn-success:hover:not(:disabled) {
          background: #10b981;
          color: white;
        }

        .btn-danger {
          background: #fee2e2;
          color: #991b1b;
          border-color: #ef4444;
        }

        .btn-danger:hover:not(:disabled) {
          background: #ef4444;
          color: white;
        }
      `}</style>
    </div>
  );
}

function formatTimeRemaining(ms: number): string {
  if (ms <= 0) return 'Expired';

  const hours = Math.floor(ms / (1000 * 60 * 60));
  const minutes = Math.floor((ms % (1000 * 60 * 60)) / (1000 * 60));
  const seconds = Math.floor((ms % (1000 * 60)) / 1000);

  if (hours > 0) {
    return `${hours}h ${minutes}m`;
  }
  if (minutes > 0) {
    return `${minutes}m ${seconds}s`;
  }
  return `${seconds}s`;
}
