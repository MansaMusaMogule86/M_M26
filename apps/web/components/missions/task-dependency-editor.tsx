'use client';

import { useState } from 'react';
import type { TaskDefinition, TaskDependency } from '@moguls/shared-types';

interface TaskDependencyEditorProps {
  taskId: string;
  availableTasks: TaskDefinition[];
  dependencies: TaskDependency[];
  onUpdate: (dependencies: TaskDependency[]) => void;
}

export function TaskDependencyEditor({
  taskId,
  availableTasks,
  dependencies,
  onUpdate,
}: TaskDependencyEditorProps) {
  const [showEditor, setShowEditor] = useState(dependencies.length > 0);
  const [selectedTaskId, setSelectedTaskId] = useState<string>('');
  const [selectedCondition, setSelectedCondition] = useState<'success' | 'failure' | 'always'>('success');

  const handleAddDependency = () => {
    if (!selectedTaskId) return;

    // Check if dependency already exists
    if (dependencies.some((d) => d.depends_on_task_id === selectedTaskId)) {
      return;
    }

    const newDependency: TaskDependency = {
      task_id: taskId,
      depends_on_task_id: selectedTaskId,
      condition: selectedCondition,
    };

    onUpdate([...dependencies, newDependency]);
    setSelectedTaskId('');
    setSelectedCondition('success');
  };

  const handleRemoveDependency = (dependsOnTaskId: string) => {
    onUpdate(dependencies.filter((d) => d.depends_on_task_id !== dependsOnTaskId));
  };

  if (!showEditor && dependencies.length === 0) {
    return (
      <button
        type="button"
        onClick={() => setShowEditor(true)}
        className="btn-link"
      >
        + Add dependencies
      </button>
    );
  }

  return (
    <div className="dependency-editor">
      <div className="dependency-header">
        <h5>Dependencies</h5>
        {dependencies.length > 0 && (
          <button
            type="button"
            onClick={() => setShowEditor(!showEditor)}
            className="toggle-btn"
          >
            {showEditor ? '−' : '+'}
          </button>
        )}
      </div>

      {showEditor && (
        <div className="dependency-form">
          <div className="form-row">
            <select
              value={selectedTaskId}
              onChange={(e) => setSelectedTaskId(e.target.value)}
              className="task-select"
            >
              <option value="">Select a task...</option>
              {availableTasks.map((task) => (
                <option key={task.id} value={task.id}>
                  {task.name}
                </option>
              ))}
            </select>

            <select
              value={selectedCondition}
              onChange={(e) => setSelectedCondition(e.target.value as any)}
              className="condition-select"
            >
              <option value="success">On Success</option>
              <option value="failure">On Failure</option>
              <option value="always">Always</option>
            </select>

            <button
              type="button"
              onClick={handleAddDependency}
              className="btn btn-sm btn-primary"
              disabled={!selectedTaskId}
            >
              Add
            </button>
          </div>

          {dependencies.length > 0 && (
            <div className="dependencies-list">
              {dependencies.map((dep) => {
                const depTask = availableTasks.find((t) => t.id === dep.depends_on_task_id);
                return (
                  <div key={dep.depends_on_task_id} className="dependency-item">
                    <div className="dependency-info">
                      <span className="task-name">{depTask?.name}</span>
                      <span className="condition-badge">{dep.condition}</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleRemoveDependency(dep.depends_on_task_id)}
                      className="btn-remove"
                      aria-label={`Remove dependency on ${depTask?.name}`}
                    >
                      ✕
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      <style jsx>{`
        .dependency-editor {
          margin-top: 12px;
          padding: 8px;
          background: var(--background-tertiary);
          border-radius: 4px;
        }

        .dependency-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 8px;
        }

        .dependency-header h5 {
          margin: 0;
          font-size: 13px;
          font-weight: 500;
        }

        .toggle-btn {
          background: transparent;
          border: none;
          font-size: 16px;
          cursor: pointer;
          padding: 0;
          color: var(--text-secondary);
          width: 24px;
          height: 24px;
          display: flex;
          align-items: center;
          justify-content: center;
          border-radius: 2px;
          transition: all 0.2s;
        }

        .toggle-btn:hover {
          background: var(--background-secondary);
          color: var(--text-primary);
        }

        .dependency-form {
          display: flex;
          flex-direction: column;
          gap: 8px;
        }

        .form-row {
          display: flex;
          gap: 8px;
        }

        .task-select,
        .condition-select {
          padding: 4px 8px;
          border: 1px solid var(--border-color);
          border-radius: 3px;
          font-size: 12px;
          background: var(--background-primary);
          color: var(--text-primary);
        }

        .task-select {
          flex: 1;
        }

        .condition-select {
          width: 100px;
        }

        .task-select:focus,
        .condition-select:focus {
          outline: none;
          border-color: var(--primary-color);
        }

        .dependencies-list {
          display: flex;
          flex-direction: column;
          gap: 6px;
          margin-top: 8px;
        }

        .dependency-item {
          display: flex;
          justify-content: space-between;
          align-items: center;
          background: var(--background-primary);
          padding: 6px 8px;
          border-radius: 3px;
          border: 1px solid var(--border-color);
          font-size: 12px;
        }

        .dependency-info {
          display: flex;
          align-items: center;
          gap: 6px;
          flex: 1;
        }

        .task-name {
          font-weight: 500;
        }

        .condition-badge {
          background: var(--background-tertiary);
          padding: 2px 6px;
          border-radius: 2px;
          font-size: 11px;
          color: var(--text-secondary);
        }

        .btn-remove {
          background: transparent;
          border: none;
          color: var(--error-text);
          cursor: pointer;
          font-size: 14px;
          padding: 0;
          width: 20px;
          height: 20px;
          display: flex;
          align-items: center;
          justify-content: center;
          border-radius: 2px;
          transition: all 0.2s;
        }

        .btn-remove:hover {
          background: var(--error-background);
        }

        .btn-link {
          background: transparent;
          border: none;
          color: var(--primary-color);
          cursor: pointer;
          font-size: 12px;
          padding: 0;
          text-decoration: underline;
        }

        .btn-link:hover {
          color: var(--primary-color-dark);
        }

        .btn {
          padding: 4px 8px;
          border: 1px solid var(--border-color);
          border-radius: 3px;
          font-size: 12px;
          cursor: pointer;
          transition: all 0.2s;
        }

        .btn:disabled {
          opacity: 0.5;
          cursor: not-allowed;
        }

        .btn-primary {
          background: var(--primary-color);
          color: white;
          border-color: var(--primary-color);
        }

        .btn-sm {
          padding: 4px 8px;
        }
      `}</style>
    </div>
  );
}
