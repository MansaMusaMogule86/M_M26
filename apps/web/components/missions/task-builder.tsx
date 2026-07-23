'use client';

import { useState, useEffect } from 'react';
import type { TaskDefinition, TaskPriority } from '@moguls/shared-types';

interface TaskBuilderProps {
  onAdd: (task: TaskDefinition) => void;
  onCancel: () => void;
  initialTask?: TaskDefinition;
  disabled?: boolean;
}

const PRIORITY_MAP: Record<number, TaskPriority> = {
  1: 'low',
  2: 'normal',
  3: 'high',
  4: 'critical',
};

const PRIORITY_REVERSE_MAP: Record<TaskPriority, number> = {
  'low': 1,
  'normal': 2,
  'high': 3,
  'critical': 4,
};

export function TaskBuilder({ onAdd, onCancel, initialTask, disabled = false }: TaskBuilderProps) {
  const [taskId, setTaskId] = useState(initialTask?.id || `task-${Date.now()}`);
  const [name, setName] = useState(initialTask?.name || '');
  const [description, setDescription] = useState(initialTask?.task_description || '');
  const [agentId, setAgentId] = useState(initialTask?.agent_id || '');
  const [budget, setBudget] = useState(initialTask?.budget_usd || 5.0);
  const [timeout, setTimeout] = useState(initialTask?.timeout_seconds || 60);
  const [retries, setRetries] = useState(initialTask?.max_retries || 2);
  const [requiresApproval, setRequiresApproval] = useState(initialTask?.requires_approval || false);
  const [priority, setPriority] = useState(PRIORITY_REVERSE_MAP[initialTask?.priority || 'normal']);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!name.trim()) {
      setError('Task name is required');
      return;
    }

    if (!description.trim()) {
      setError('Task description is required');
      return;
    }

    if (!agentId.trim()) {
      setError('Agent selection is required');
      return;
    }

    if (budget <= 0) {
      setError('Budget must be greater than 0');
      return;
    }

    if (timeout <= 0) {
      setError('Timeout must be greater than 0');
      return;
    }

    const task: TaskDefinition = {
      id: taskId,
      name,
      description: description,
      task_description: description,
      agent_id: agentId,
      budget_usd: budget,
      timeout_seconds: timeout,
      max_retries: retries,
      requires_approval: requiresApproval,
      priority: PRIORITY_MAP[priority] ?? 'normal',
      dependencies: initialTask?.dependencies || [],
      tags: [],
    };

    onAdd(task);
  };

  return (
    <form onSubmit={handleSubmit} className="task-builder">
      <div className="task-builder-header">
        <h3>{initialTask ? 'Edit Task' : 'New Task'}</h3>
        <button
          type="button"
          onClick={onCancel}
          className="close-btn"
          disabled={disabled}
          aria-label="Close task builder"
        >
          ✕
        </button>
      </div>

      {error && (
        <div className="error-banner" role="alert">
          {error}
        </div>
      )}

      <div className="form-grid">
        <div className="form-group">
          <label htmlFor="task-name">Task Name *</label>
          <input
            id="task-name"
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g., Fetch Sales Data"
            disabled={disabled}
            required
          />
        </div>

        <div className="form-group">
          <label htmlFor="task-priority">Priority</label>
          <select
            id="task-priority"
            value={priority}
            onChange={(e) => setPriority(parseInt(e.target.value))}
            disabled={disabled}
          >
            <option value={1}>Low</option>
            <option value={2}>Medium</option>
            <option value={3}>High</option>
            <option value={4}>Critical</option>
          </select>
        </div>

        <div className="form-group full-width">
          <label htmlFor="task-description">Description *</label>
          <textarea
            id="task-description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Describe what this task does"
            rows={3}
            disabled={disabled}
            required
          />
        </div>

        <div className="form-group">
          <label htmlFor="task-agent">Agent *</label>
          <select
            id="task-agent"
            value={agentId}
            onChange={(e) => setAgentId(e.target.value)}
            disabled={disabled}
            required
          >
            <option value="">Select an agent...</option>
            <option value="agent_research">Research Agent</option>
            <option value="agent_code_builder">Code Builder Agent</option>
            <option value="agent_financial">Financial Analysis Agent</option>
            <option value="agent_monitor">Monitor Agent</option>
            <option value="agent_planner">Planning Agent</option>
          </select>
        </div>

        <div className="form-group">
          <label htmlFor="task-budget">Budget (USD) *</label>
          <input
            id="task-budget"
            type="number"
            min="0"
            step="0.01"
            value={budget}
            onChange={(e) => setBudget(parseFloat(e.target.value) || 0)}
            placeholder="5.00"
            disabled={disabled}
            required
          />
        </div>

        <div className="form-group">
          <label htmlFor="task-timeout">Timeout (seconds) *</label>
          <input
            id="task-timeout"
            type="number"
            min="1"
            step="1"
            value={timeout}
            onChange={(e) => setTimeout(parseInt(e.target.value) || 60)}
            placeholder="60"
            disabled={disabled}
            required
          />
        </div>

        <div className="form-group">
          <label htmlFor="task-retries">Max Retries</label>
          <input
            id="task-retries"
            type="number"
            min="0"
            max="10"
            step="1"
            value={retries}
            onChange={(e) => setRetries(parseInt(e.target.value) || 0)}
            placeholder="2"
            disabled={disabled}
          />
        </div>

        <div className="form-group checkbox">
          <input
            id="task-approval"
            type="checkbox"
            checked={requiresApproval}
            onChange={(e) => setRequiresApproval(e.target.checked)}
            disabled={disabled}
          />
          <label htmlFor="task-approval">Requires Approval</label>
        </div>
      </div>

      <div className="form-actions">
        <button
          type="button"
          onClick={onCancel}
          className="btn btn-secondary"
          disabled={disabled}
        >
          Cancel
        </button>
        <button
          type="submit"
          className="btn btn-primary"
          disabled={disabled}
        >
          {initialTask ? 'Update Task' : 'Add Task'}
        </button>
      </div>

      <style jsx>{`
        .task-builder {
          border: 1px solid var(--border-color);
          border-radius: 8px;
          padding: 16px;
          background: var(--background-secondary);
          margin-bottom: 16px;
        }

        .task-builder-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 16px;
        }

        .task-builder-header h3 {
          margin: 0;
          font-size: 16px;
        }

        .close-btn {
          background: transparent;
          border: none;
          font-size: 20px;
          cursor: pointer;
          padding: 0;
          color: var(--text-secondary);
          transition: color 0.2s;
        }

        .close-btn:hover {
          color: var(--text-primary);
        }

        .error-banner {
          background: var(--error-background);
          color: var(--error-text);
          padding: 12px;
          border-radius: 4px;
          margin-bottom: 16px;
          font-size: 14px;
        }

        .form-grid {
          display: grid;
          grid-template-columns: repeat(2, 1fr);
          gap: 12px;
          margin-bottom: 16px;
        }

        .form-group {
          display: flex;
          flex-direction: column;
        }

        .form-group.full-width {
          grid-column: 1 / -1;
        }

        .form-group.checkbox {
          flex-direction: row;
          align-items: center;
        }

        .form-group label {
          font-weight: 500;
          font-size: 13px;
          margin-bottom: 4px;
        }

        .form-group.checkbox label {
          margin-bottom: 0;
          margin-left: 8px;
        }

        .form-group input,
        .form-group textarea,
        .form-group select {
          padding: 6px 10px;
          border: 1px solid var(--border-color);
          border-radius: 4px;
          font-family: inherit;
          font-size: 13px;
        }

        .form-group input:focus,
        .form-group textarea:focus,
        .form-group select:focus {
          outline: none;
          border-color: var(--primary-color);
          box-shadow: 0 0 0 2px rgba(59, 130, 246, 0.1);
        }

        .form-group.checkbox input {
          width: 16px;
          height: 16px;
          cursor: pointer;
          margin: 0;
        }

        .form-actions {
          display: flex;
          gap: 12px;
          justify-content: flex-end;
        }

        .btn {
          padding: 6px 12px;
          border: 1px solid var(--border-color);
          border-radius: 4px;
          font-size: 13px;
          font-weight: 500;
          cursor: pointer;
          transition: all 0.2s;
        }

        .btn:disabled {
          opacity: 0.6;
          cursor: not-allowed;
        }

        .btn-primary {
          background: var(--primary-color);
          color: white;
          border-color: var(--primary-color);
        }

        .btn-secondary {
          background: var(--background-tertiary);
          color: var(--text-primary);
        }
      `}</style>
    </form>
  );
}
