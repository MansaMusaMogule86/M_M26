'use client';

import { useEffect, useState } from 'react';
import type { MissionExecution, TaskExecution, WorkflowProgress } from '@moguls/shared-types';

interface MissionExecutionDashboardProps {
  missionId: string;
  executionId: string;
  onStatusChange?: (status: string) => void;
  autoRefresh?: boolean;
  refreshInterval?: number;
}

interface ExecutionData {
  execution: MissionExecution;
  progress: WorkflowProgress;
  task_executions: TaskExecution[];
}

export function MissionExecutionDashboard({
  missionId,
  executionId,
  onStatusChange,
  autoRefresh = true,
  refreshInterval = 2000,
}: MissionExecutionDashboardProps) {
  const [data, setData] = useState<ExecutionData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const fetchData = async () => {
    try {
      setIsRefreshing(true);
      const response = await fetch(
        `/api/missions/${missionId}/execution/${executionId}`
      );

      if (!response.ok) {
        throw new Error(`Failed to fetch execution: ${response.statusText}`);
      }

      const newData = await response.json();
      setData(newData);
      setError(null);

      // Notify parent of status changes
      if (onStatusChange && data && data.execution.status !== newData.execution.status) {
        onStatusChange(newData.execution.status);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unknown error');
    } finally {
      setIsRefreshing(false);
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [missionId, executionId]);

  useEffect(() => {
    if (!autoRefresh || !data) return;

    // Stop refreshing when mission is completed or failed
    if (data.execution.status === 'completed' || data.execution.status === 'failed') {
      return;
    }

    const interval = setInterval(fetchData, refreshInterval);
    return () => clearInterval(interval);
  }, [autoRefresh, refreshInterval, data?.execution.status, missionId, executionId]);

  if (loading) {
    return (
      <div className="dashboard loading">
        <div className="spinner" />
        <p>Loading mission execution...</p>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="dashboard error">
        <div className="error-banner">
          <strong>Error:</strong> {error || 'Failed to load mission execution'}
        </div>
      </div>
    );
  }

  const { execution, progress, task_executions } = data;
  const statusColor = getStatusColor(execution.status);

  return (
    <div className="mission-execution-dashboard">
      <div className="dashboard-header">
        <div className="header-info">
          <h2>Mission Execution</h2>
          <div className="status-badge" style={{ borderColor: statusColor }}>
            {execution.status.toUpperCase()}
          </div>
        </div>
        <button
          onClick={fetchData}
          disabled={isRefreshing}
          className="btn btn-sm btn-secondary"
          title="Refresh execution data"
        >
          {isRefreshing ? 'Refreshing...' : 'Refresh'}
        </button>
      </div>

      <div className="metrics-grid">
        <MetricCard
          label="Overall Progress"
          value={`${progress.overall_progress_percent}%`}
          secondary={`${progress.completed_tasks + progress.failed_tasks + progress.skipped_tasks}/${progress.total_tasks} tasks`}
        />
        <MetricCard
          label="Total Cost"
          value={`$${execution.total_cost_usd.toFixed(4)}`}
          secondary="USD spent"
        />
        <MetricCard
          label="Runtime"
          value={formatDuration(execution.total_runtime_seconds)}
          secondary={`${execution.total_runtime_seconds}s`}
        />
        <MetricCard
          label="Tasks"
          value={`${progress.completed_tasks}`}
          secondary={`${progress.failed_tasks} failed, ${progress.skipped_tasks} skipped`}
        />
      </div>

      <div className="progress-section">
        <h3>Task Progress</h3>
        <ProgressBar
          completed={progress.completed_tasks}
          failed={progress.failed_tasks}
          skipped={progress.skipped_tasks}
          total={progress.total_tasks}
        />
        <div className="progress-stats">
          <span className="stat success">
            <span className="dot" /> {progress.completed_tasks} Completed
          </span>
          <span className="stat error">
            <span className="dot" /> {progress.failed_tasks} Failed
          </span>
          <span className="stat warning">
            <span className="dot" /> {progress.skipped_tasks} Skipped
          </span>
          {progress.pending_approval_count > 0 && (
            <span className="stat info">
              <span className="dot" /> {progress.pending_approval_count} Pending Approval
            </span>
          )}
        </div>
      </div>

      {task_executions.length > 0 && (
        <div className="tasks-section">
          <h3>Task Executions</h3>
          <div className="tasks-list">
            {task_executions.map((task) => (
              <TaskExecutionCard key={task.id} task={task} />
            ))}
          </div>
        </div>
      )}

      <div className="timeline-section">
        <h3>Timeline</h3>
        <div className="timeline">
          <TimelineEvent
            label="Started"
            {...(execution.started_at && { timestamp: execution.started_at instanceof Date ? execution.started_at.toISOString() : execution.started_at })}
            status="completed"
          />
          <TimelineEvent
            label="Completed"
            {...(execution.completed_at && { timestamp: execution.completed_at instanceof Date ? execution.completed_at.toISOString() : execution.completed_at })}
            status={execution.status === 'completed' ? 'completed' : 'pending'}
          />
        </div>
      </div>

      <style jsx>{`
        .mission-execution-dashboard {
          display: flex;
          flex-direction: column;
          gap: 24px;
        }

        .dashboard-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 16px;
          border: 1px solid var(--border-color);
          border-radius: 8px;
          background: var(--background-secondary);
        }

        .header-info {
          display: flex;
          align-items: center;
          gap: 12px;
        }

        .dashboard-header h2 {
          margin: 0;
          font-size: 18px;
        }

        .status-badge {
          padding: 4px 12px;
          border: 2px solid;
          border-radius: 4px;
          font-size: 12px;
          font-weight: 500;
          background: var(--background-primary);
        }

        .metrics-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
          gap: 12px;
        }

        .progress-section {
          border: 1px solid var(--border-color);
          border-radius: 8px;
          padding: 16px;
          background: var(--background-secondary);
        }

        .progress-section h3 {
          margin: 0 0 12px 0;
          font-size: 14px;
        }

        .progress-stats {
          display: flex;
          gap: 16px;
          margin-top: 12px;
          flex-wrap: wrap;
        }

        .stat {
          display: flex;
          align-items: center;
          gap: 4px;
          font-size: 13px;
        }

        .dot {
          width: 8px;
          height: 8px;
          border-radius: 50%;
          display: inline-block;
        }

        .stat.success .dot {
          background: #10b981;
        }

        .stat.error .dot {
          background: #ef4444;
        }

        .stat.warning .dot {
          background: #f59e0b;
        }

        .stat.info .dot {
          background: #3b82f6;
        }

        .tasks-section {
          border: 1px solid var(--border-color);
          border-radius: 8px;
          padding: 16px;
          background: var(--background-secondary);
        }

        .tasks-section h3 {
          margin: 0 0 12px 0;
          font-size: 14px;
        }

        .tasks-list {
          display: flex;
          flex-direction: column;
          gap: 8px;
        }

        .timeline-section {
          border: 1px solid var(--border-color);
          border-radius: 8px;
          padding: 16px;
          background: var(--background-secondary);
        }

        .timeline-section h3 {
          margin: 0 0 12px 0;
          font-size: 14px;
        }

        .timeline {
          display: flex;
          flex-direction: column;
          gap: 8px;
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

        .error {
          padding: 16px;
        }

        .error-banner {
          background: var(--error-background);
          color: var(--error-text);
          padding: 12px;
          border-radius: 4px;
          font-size: 14px;
        }
      `}</style>
    </div>
  );
}

interface MetricCardProps {
  label: string;
  value: string;
  secondary?: string;
}

function MetricCard({ label, value, secondary }: MetricCardProps) {
  return (
    <div className="metric-card">
      <div className="metric-label">{label}</div>
      <div className="metric-value">{value}</div>
      {secondary && <div className="metric-secondary">{secondary}</div>}
      <style jsx>{`
        .metric-card {
          border: 1px solid var(--border-color);
          border-radius: 6px;
          padding: 12px;
          background: var(--background-primary);
        }

        .metric-label {
          font-size: 12px;
          color: var(--text-secondary);
          margin-bottom: 4px;
        }

        .metric-value {
          font-size: 20px;
          font-weight: 600;
          color: var(--text-primary);
        }

        .metric-secondary {
          font-size: 12px;
          color: var(--text-secondary);
          margin-top: 4px;
        }
      `}</style>
    </div>
  );
}

interface ProgressBarProps {
  completed: number;
  failed: number;
  skipped: number;
  total: number;
}

function ProgressBar({ completed, failed, skipped, total }: ProgressBarProps) {
  const completedPercent = total > 0 ? (completed / total) * 100 : 0;
  const failedPercent = total > 0 ? (failed / total) * 100 : 0;
  const skippedPercent = total > 0 ? (skipped / total) * 100 : 0;

  return (
    <div className="progress-bar-container">
      <div className="progress-bar">
        {completedPercent > 0 && (
          <div className="segment success" style={{ width: `${completedPercent}%` }} />
        )}
        {failedPercent > 0 && (
          <div className="segment error" style={{ width: `${failedPercent}%` }} />
        )}
        {skippedPercent > 0 && (
          <div className="segment warning" style={{ width: `${skippedPercent}%` }} />
        )}
      </div>
      <style jsx>{`
        .progress-bar-container {
          width: 100%;
        }

        .progress-bar {
          display: flex;
          height: 8px;
          border-radius: 4px;
          overflow: hidden;
          background: var(--background-tertiary);
        }

        .segment {
          height: 100%;
          transition: width 0.3s ease;
        }

        .segment.success {
          background: #10b981;
        }

        .segment.error {
          background: #ef4444;
        }

        .segment.warning {
          background: #f59e0b;
        }
      `}</style>
    </div>
  );
}

interface TaskExecutionCardProps {
  task: TaskExecution;
}

function TaskExecutionCard({ task }: TaskExecutionCardProps) {
  return (
    <div className="task-card">
      <div className="task-header">
        <span className="task-name">{task.id}</span>
        <span className={`status-badge status-${task.status}`}>
          {task.status.toUpperCase()}
        </span>
      </div>
      {task.error && (
        <div className="task-error">
          <strong>Error:</strong> {task.error}
        </div>
      )}
      <div className="task-meta">
        <span>Cost: ${task.cost_usd.toFixed(4)}</span>
        {task.completed_at && (
          <span>
            {task.started_at ? `Duration: ${Math.round((new Date(task.completed_at).getTime() - new Date(task.started_at).getTime()) / 1000)}s` : ''}
          </span>
        )}
      </div>
      <style jsx>{`
        .task-card {
          border: 1px solid var(--border-color);
          border-radius: 4px;
          padding: 8px;
          background: var(--background-primary);
        }

        .task-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 6px;
        }

        .task-name {
          font-size: 13px;
          font-weight: 500;
        }

        .status-badge {
          font-size: 11px;
          font-weight: 500;
          padding: 2px 6px;
          border-radius: 2px;
        }

        .status-badge.status-success {
          background: #d1fae5;
          color: #065f46;
        }

        .status-badge.status-error,
        .status-badge.status-failed {
          background: #fee2e2;
          color: #991b1b;
        }

        .status-badge.status-running {
          background: #dbeafe;
          color: #0c2d6b;
        }

        .status-badge.status-pending {
          background: #fef3c7;
          color: #78350f;
        }

        .task-error {
          font-size: 12px;
          color: var(--error-text);
          background: var(--error-background);
          padding: 6px;
          border-radius: 2px;
          margin-bottom: 6px;
        }

        .task-meta {
          display: flex;
          gap: 12px;
          font-size: 12px;
          color: var(--text-secondary);
        }
      `}</style>
    </div>
  );
}

interface TimelineEventProps {
  label: string;
  timestamp?: string;
  status: 'completed' | 'pending' | 'failed';
}

function TimelineEvent({ label, timestamp, status }: TimelineEventProps) {
  return (
    <div className="timeline-event">
      <div className={`timeline-dot status-${status}`} />
      <div className="timeline-content">
        <div className="timeline-label">{label}</div>
        {timestamp && (
          <div className="timeline-time">
            {new Date(timestamp).toLocaleString()}
          </div>
        )}
      </div>
      <style jsx>{`
        .timeline-event {
          display: flex;
          gap: 12px;
        }

        .timeline-dot {
          width: 12px;
          height: 12px;
          border-radius: 50%;
          flex-shrink: 0;
          margin-top: 4px;
        }

        .timeline-dot.status-completed {
          background: #10b981;
        }

        .timeline-dot.status-pending {
          background: #d1d5db;
        }

        .timeline-dot.status-failed {
          background: #ef4444;
        }

        .timeline-content {
          flex: 1;
        }

        .timeline-label {
          font-size: 13px;
          font-weight: 500;
        }

        .timeline-time {
          font-size: 12px;
          color: var(--text-secondary);
          margin-top: 2px;
        }
      `}</style>
    </div>
  );
}

function getStatusColor(status: string): string {
  const colors: Record<string, string> = {
    completed: '#10b981',
    failed: '#ef4444',
    active: '#3b82f6',
    paused: '#f59e0b',
    cancelled: '#6b7280',
    draft: '#d1d5db',
  };
  return colors[status] || '#d1d5db';
}

function formatDuration(seconds?: number): string {
  if (!seconds) return '0s';
  if (seconds < 60) return `${seconds}s`;
  if (seconds < 3600) return `${Math.floor(seconds / 60)}m ${seconds % 60}s`;
  return `${Math.floor(seconds / 3600)}h ${Math.floor((seconds % 3600) / 60)}m`;
}
