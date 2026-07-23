'use client';

import { useState, useCallback } from 'react';
import type { MissionDefinition, TaskDefinition } from '@moguls/shared-types';
import { TaskBuilder } from './task-builder';
import { TaskDependencyEditor } from './task-dependency-editor';

interface MissionCreationFormProps {
  onSubmit: (mission: MissionDefinition) => Promise<void>;
  loading?: boolean;
  error?: string;
}

export function MissionCreationForm({ onSubmit, loading = false, error }: MissionCreationFormProps) {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [totalBudget, setTotalBudget] = useState<number>(10);
  const [tasks, setTasks] = useState<TaskDefinition[]>([]);
  const [showTaskBuilder, setShowTaskBuilder] = useState(false);
  const [editingTaskIndex, setEditingTaskIndex] = useState<number | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(error || null);

  const addTask = useCallback((task: TaskDefinition) => {
    if (editingTaskIndex !== null) {
      const newTasks = [...tasks];
      newTasks[editingTaskIndex] = task;
      setTasks(newTasks);
      setEditingTaskIndex(null);
    } else {
      setTasks([...tasks, task]);
    }
    setShowTaskBuilder(false);
  }, [tasks, editingTaskIndex]);

  const removeTask = useCallback((index: number) => {
    setTasks(tasks.filter((_, i) => i !== index));
  }, [tasks]);

  const editTask = useCallback((index: number) => {
    setEditingTaskIndex(index);
    setShowTaskBuilder(true);
  }, []);

  const updateTaskDependencies = useCallback((taskId: string, dependencies: any[]) => {
    setTasks(
      tasks.map((task) =>
        task.id === taskId ? { ...task, dependencies } : task
      )
    );
  }, [tasks]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError(null);

    if (!name.trim()) {
      setSubmitError('Mission name is required');
      return;
    }

    if (tasks.length === 0) {
      setSubmitError('At least one task is required');
      return;
    }

    const mission: MissionDefinition = {
      id: `mission-${Date.now()}`,
      name,
      description,
      organization_id: 'org-placeholder',
      owner_id: 'user-placeholder',
      created_by: 'user-placeholder',
      tasks,
      total_budget_usd: totalBudget,
      estimated_duration_seconds: tasks.length * 30,
      success_criteria: ['all_tasks_completed'],
      failure_criteria: ['any_task_failed'],
      is_active: true,
      created_at: new Date(),
      updated_at: new Date(),
    };

    try {
      await onSubmit(mission);
      // Reset form on success
      setName('');
      setDescription('');
      setTasks([]);
      setTotalBudget(10);
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : 'Failed to create mission');
    }
  };

  return (
    <form onSubmit={handleSubmit} className="mission-creation-form">
      <div className="form-section">
        <h2>Create New Mission</h2>

        {submitError && (
          <div className="error-banner" role="alert">
            {submitError}
          </div>
        )}

        <div className="form-group">
          <label htmlFor="mission-name">Mission Name *</label>
          <input
            id="mission-name"
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g., Q3 Sales Analysis"
            disabled={loading}
            required
          />
        </div>

        <div className="form-group">
          <label htmlFor="mission-description">Description</label>
          <textarea
            id="mission-description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Describe what this mission accomplishes"
            rows={3}
            disabled={loading}
          />
        </div>

        <div className="form-group">
          <label htmlFor="mission-budget">Total Budget (USD) *</label>
          <input
            id="mission-budget"
            type="number"
            min="0"
            step="0.01"
            value={totalBudget}
            onChange={(e) => setTotalBudget(parseFloat(e.target.value) || 0)}
            placeholder="10.00"
            disabled={loading}
            required
          />
        </div>
      </div>

      <div className="form-section">
        <div className="section-header">
          <h3>Tasks ({tasks.length})</h3>
          <button
            type="button"
            onClick={() => {
              setEditingTaskIndex(null);
              setShowTaskBuilder(true);
            }}
            className="btn btn-secondary"
            disabled={loading}
          >
            + Add Task
          </button>
        </div>

        {showTaskBuilder && (
          <TaskBuilder
            onAdd={addTask}
            onCancel={() => setShowTaskBuilder(false)}
            {...(editingTaskIndex !== null && { initialTask: tasks[editingTaskIndex] })}
            disabled={loading}
          />
        )}

        {tasks.length > 0 && (
          <div className="tasks-list">
            {tasks.map((task, index) => (
              <div key={task.id} className="task-card">
                <div className="task-header">
                  <h4>{task.name}</h4>
                  <div className="task-actions">
                    <button
                      type="button"
                      onClick={() => editTask(index)}
                      className="btn btn-sm btn-ghost"
                      disabled={loading}
                      aria-label={`Edit task ${task.name}`}
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => removeTask(index)}
                      className="btn btn-sm btn-ghost btn-danger"
                      disabled={loading}
                      aria-label={`Delete task ${task.name}`}
                    >
                      Delete
                    </button>
                  </div>
                </div>

                <p className="task-description">{task.task_description}</p>

                <div className="task-meta">
                  <span className="badge">Budget: ${task.budget_usd.toFixed(2)}</span>
                  <span className="badge">Timeout: {task.timeout_seconds}s</span>
                  <span className="badge">Retries: {task.max_retries}</span>
                  {task.requires_approval && (
                    <span className="badge badge-warning">Requires Approval</span>
                  )}
                </div>

                {tasks.length > 1 && (
                  <TaskDependencyEditor
                    taskId={task.id}
                    availableTasks={tasks.filter((t) => t.id !== task.id)}
                    dependencies={task.dependencies || []}
                    onUpdate={(deps) => updateTaskDependencies(task.id, deps)}
                  />
                )}
              </div>
            ))}
          </div>
        )}

        {tasks.length === 0 && !showTaskBuilder && (
          <p className="no-signal">No tasks added yet. Create your first task to begin.</p>
        )}
      </div>

      <div className="form-actions">
        <button
          type="submit"
          className="btn btn-primary"
          disabled={loading || tasks.length === 0}
        >
          {loading ? 'Creating Mission...' : 'Create Mission'}
        </button>
      </div>

      <style jsx>{`
        .mission-creation-form {
          display: flex;
          flex-direction: column;
          gap: 24px;
        }

        .form-section {
          border: 1px solid var(--border-color);
          border-radius: 8px;
          padding: 20px;
          background: var(--background-secondary);
        }

        .section-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 16px;
        }

        .form-group {
          margin-bottom: 16px;
          display: flex;
          flex-direction: column;
        }

        .form-group label {
          font-weight: 500;
          margin-bottom: 6px;
          font-size: 14px;
        }

        .form-group input,
        .form-group textarea {
          padding: 8px 12px;
          border: 1px solid var(--border-color);
          border-radius: 4px;
          font-family: inherit;
          font-size: 14px;
        }

        .form-group input:focus,
        .form-group textarea:focus {
          outline: none;
          border-color: var(--primary-color);
          box-shadow: 0 0 0 2px rgba(59, 130, 246, 0.1);
        }

        .error-banner {
          background: var(--error-background);
          color: var(--error-text);
          padding: 12px;
          border-radius: 4px;
          margin-bottom: 16px;
          font-size: 14px;
        }

        .tasks-list {
          display: flex;
          flex-direction: column;
          gap: 12px;
        }

        .task-card {
          border: 1px solid var(--border-color);
          border-radius: 6px;
          padding: 12px;
          background: var(--background-primary);
        }

        .task-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 8px;
        }

        .task-header h4 {
          margin: 0;
          font-size: 14px;
          font-weight: 500;
        }

        .task-actions {
          display: flex;
          gap: 8px;
        }

        .task-description {
          margin: 6px 0;
          font-size: 13px;
          color: var(--text-secondary);
        }

        .task-meta {
          display: flex;
          flex-wrap: wrap;
          gap: 8px;
          margin-top: 8px;
        }

        .badge {
          display: inline-block;
          background: var(--background-tertiary);
          padding: 2px 8px;
          border-radius: 3px;
          font-size: 12px;
          font-weight: 500;
        }

        .badge-warning {
          background: var(--warning-background);
          color: var(--warning-text);
        }

        .no-signal {
          text-align: center;
          color: var(--text-secondary);
          padding: 20px;
          font-size: 14px;
        }

        .form-actions {
          display: flex;
          gap: 12px;
          justify-content: flex-end;
        }

        .btn {
          padding: 8px 16px;
          border: 1px solid var(--border-color);
          border-radius: 4px;
          font-size: 14px;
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
          background: var(--background-secondary);
          color: var(--text-primary);
        }

        .btn-ghost {
          background: transparent;
          color: var(--text-secondary);
          border-color: transparent;
        }

        .btn-sm {
          padding: 4px 8px;
          font-size: 12px;
        }

        .btn-danger {
          color: var(--error-text);
        }
      `}</style>
    </form>
  );
}
