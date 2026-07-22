'use client';

import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  ArrowRight,
  Bot,
  Brain,
  Check,
  Edit3,
  FileText,
  MessageSquare,
  Paperclip,
  RefreshCw,
  Send,
  Sparkles,
  StopCircle,
  User,
} from 'lucide-react';
import { CompanyGraph } from '@/components/company-graph';
import { moguls } from '@/lib/moguls';
import { recommendMoguls, type MogulRecommendation } from '@/lib/think';
import type { Project, Mission, MissionEvent, MissionTask, Approval } from '@/lib/orchestrator';
import { PageTransition, StaggerReveal, TextReveal } from '@/components/motion';

interface IntelligenceCanvasProps {
  projects: Project[] | null;
  activeMission: Mission | null;
  activeApproval: Approval | null;
  tasks: MissionTask[] | null;
  events: MissionEvent[] | null;
  defaultCompanyId: string;
}

interface Message {
  id: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  type?: 'text' | 'plan' | 'approval' | 'artifact' | 'suggestion';
  metadata?: Record<string, unknown>;
}

export function IntelligenceCanvas({
  projects,
  activeMission,
  activeApproval,
  tasks,
  events,
  defaultCompanyId,
}: IntelligenceCanvasProps) {
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<Message[]>([]);
  const [selectedProject, setSelectedProject] = useState('');
  const [selectedMoguls, setSelectedMoguls] = useState<string[]>([]);
  const [recommendations, setRecommendations] = useState<MogulRecommendation[] | null>(null);
  const [executionMode, setExecutionMode] = useState('shadow');
  const [budget, setBudget] = useState(10);
  const [showOptions, setShowOptions] = useState(false);
  const [phase, setPhase] = useState<'idle' | 'submitting' | 'error'>('idle');
  const [planTasks, setPlanTasks] = useState<string[]>([]);
  const [approving, setApproving] = useState(false);
  const [approvalResult, setApprovalResult] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const router = useRouter();

  // Seed the editable plan from the active mission's real tasks.
  useEffect(() => {
    if (tasks && tasks.length > 0) {
      setPlanTasks(tasks.map((t) => String(t.title ?? t.id)));
    }
  }, [tasks]);

  // Auto-scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, events]);

  // Convert mission events to chat messages
  useEffect(() => {
    if (events && events.length > 0) {
      const eventMessages: Message[] = events.map((event) => ({
        id: event.id,
        role: 'assistant',
        content: event.message,
        type: event.event_type.includes('plan') ? 'plan' : 'text',
        metadata: event.payload as Record<string, unknown>,
      }));
      setMessages((prev) => {
        const existingIds = new Set(prev.map((m) => m.id));
        const newMessages = eventMessages.filter((m) => !existingIds.has(m.id));
        return [...prev, ...newMessages];
      });
    }
  }, [events]);

  const handleSend = async () => {
    const trimmed = input.trim();
    if (!trimmed || phase === 'submitting') return;

    const userMessage: Message = {
      id: `user-${Date.now()}`,
      role: 'user',
      content: trimmed,
    };
    setMessages((prev) => [...prev, userMessage]);
    setInput('');
    setPhase('submitting');
    // Think & Suggest: explainable Mogul recommendation from intent.
    setRecommendations(recommendMoguls(trimmed));

    // Map the canvas UI label to a server-accepted execution mode.
    const executionModeValue = executionMode === 'controlled' ? 'approval_required' : executionMode;

    const body: Record<string, unknown> = {
      companyId: defaultCompanyId,
      intent: trimmed,
      executionMode: executionModeValue,
      requestedMoguls: selectedMoguls,
      maxCostUsd: typeof budget === 'number' && budget >= 0 ? budget : 10,
    };
    if (selectedProject) body.projectId = selectedProject;

    try {
      const response = await fetch('/api/missions', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify(body),
      });
      const result: unknown = await response.json().catch(() => null);
      if (!response.ok) {
        const message =
          typeof result === 'object' && result !== null && 'error' in result
            ? String((result as { error: unknown }).error)
            : `Mission creation failed (HTTP ${response.status})`;
        throw new Error(message);
      }
      const id =
        typeof result === 'object' && result !== null && 'id' in result
          ? String((result as { id: unknown }).id)
          : null;
      setMessages((prev) => [
        ...prev,
        {
          id: `system-${Date.now()}`,
          role: 'assistant',
          content: id
            ? `Mission accepted — entered planning (${id}). Watch it in the execution rail.`
            : 'Mission accepted — entered planning.',
          type: 'text',
        },
      ]);
      setPhase('idle');
      router.refresh();
    } catch (error) {
      setPhase('error');
      setMessages((prev) => [
        ...prev,
        {
          id: `system-${Date.now()}`,
          role: 'assistant',
          content: error instanceof Error ? error.message : 'Mission creation failed.',
          type: 'text',
        },
      ]);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) {
      handleSend();
    }
  };

  const toggleMogul = (slug: string) => {
    setSelectedMoguls((prev) => (prev.includes(slug) ? prev.filter((m) => m !== slug) : [...prev, slug]));
  };

  // Pending approval -> governed execution. Calls the live decision endpoint.
  const handleApproval = async (decision: 'approved' | 'rejected') => {
    if (!activeApproval?.id || approving) return;
    setApproving(true);
    setApprovalResult(null);
    try {
      const response = await fetch(`/api/approvals/${activeApproval.id}/decision`, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          decision,
          reason:
            decision === 'approved'
              ? 'Approved from Command Intelligence'
              : 'Rejected from Command Intelligence',
        }),
      });
      const result: unknown = await response.json().catch(() => null);
      if (!response.ok) {
        const message =
          typeof result === 'object' && result !== null && 'error' in result
            ? String((result as { error: unknown }).error)
            : `Approval failed (HTTP ${response.status})`;
        throw new Error(message);
      }
      setApprovalResult(decision === 'approved' ? 'Approved — execution queued.' : 'Rejected.');
      router.refresh();
    } catch (error) {
      setApprovalResult(error instanceof Error ? error.message : 'Approval failed.');
    } finally {
      setApproving(false);
    }
  };

  // Stop -> cancel the in-flight mission (governed state control).
  const handleCancel = async () => {
    if (!activeMission?.id) return;
    setApproving(true);
    try {
      const response = await fetch(`/api/missions/${activeMission.id}`, {
        method: 'PATCH',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ action: 'cancel' }),
      });
      if (response.ok) {
        setApprovalResult('Mission cancelled.');
        router.refresh();
      } else {
        setApprovalResult('Cancel failed.');
      }
    } catch {
      setApprovalResult('Cancel failed.');
    } finally {
      setApproving(false);
    }
  };

  const tasksForPlan = (tasks ?? []).map((t) => String(t.title ?? t.id));
  const editablePlan = planTasks.length > 0 ? planTasks : tasksForPlan;

  return (
    <PageTransition className="intel-canvas">
      {/* Header with context */}
      <div className="intel-header">
        <TextReveal text="Command Intelligence" as="h2" />
        <p className="intel-subtitle">
          Issue governed missions and watch the system plan, recommend, and execute
        </p>
      </div>

      {/* Living Company Graph (compact) */}
      <div className="intel-graph">
        <CompanyGraph
          moguls={moguls.map((m, i) => ({
            slug: m.slug,
            name: m.name,
            glyph: m.glyph,
            state: i < 2 ? 'active' : i < 5 ? 'idle' : 'blocked',
            teamCount: 6,
            agentCount: 4,
          }))}
          center={
            activeMission
              ? {
                  label: activeMission.title || 'Active mission',
                  status: activeMission.status || 'active',
                  progress: 0.65,
                }
              : undefined
          }
          className="intel-graph-svg"
        />
      </div>

      {/* Message stream */}
      <div className="intel-messages">
        <StaggerReveal>
          {messages.length === 0 ? (
            <div className="intel-welcome">
              <div className="intel-welcome-icon">
                <Sparkles size={24} />
              </div>
              <h3>What would you like to accomplish?</h3>
              <p>
                Describe your mission in natural language. The system will analyze intent, recommend Moguls,
                generate a plan, and execute with your approval.
              </p>
              <div className="intel-suggestions">
                <button
                  className="intel-suggestion"
                  onClick={() =>
                    setInput(
                      'Research, design, build, test and prepare the launch of a new SaaS landing page.',
                    )
                  }
                >
                  <FileText size={14} />
                  <span>Launch a SaaS landing page</span>
                  <ArrowRight size={14} />
                </button>
                <button
                  className="intel-suggestion"
                  onClick={() =>
                    setInput(
                      'Audit the MOGULS OS codebase for security vulnerabilities and create a remediation plan.',
                    )
                  }
                >
                  <Bot size={14} />
                  <span>Security audit and remediation</span>
                  <ArrowRight size={14} />
                </button>
                <button
                  className="intel-suggestion"
                  onClick={() =>
                    setInput(
                      'Analyze our competitors and create a positioning strategy for the Enterprise tier.',
                    )
                  }
                >
                  <Brain size={14} />
                  <span>Competitive analysis</span>
                  <ArrowRight size={14} />
                </button>
              </div>
            </div>
          ) : (
            messages.map((message) => (
              <div key={message.id} className={`intel-message intel-message-${message.role}`}>
                <div className="intel-message-avatar">
                  {message.role === 'user' ? (
                    <User size={16} />
                  ) : message.type === 'plan' ? (
                    <Brain size={16} />
                  ) : (
                    <Bot size={16} />
                  )}
                </div>
                <div className="intel-message-content">
                  {message.type === 'plan' && (
                    <div className="intel-plan-badge">
                      <Sparkles size={12} />
                      <span>Recommended Plan</span>
                    </div>
                  )}
                  <p>{message.content}</p>

                  {/* Think & Suggest Moguls — explainable recommendations */}
                  {recommendations && recommendations.length > 0 && (
                    <div className="intel-mogul-suggestions">
                      <p className="intel-suggestions-title">Think &amp; Suggest Moguls:</p>
                      <div className="intel-mogul-chips">
                        {recommendations.map((rec) => (
                          <button
                            key={rec.slug}
                            type="button"
                            title={rec.reason}
                            className={`intel-mogul-chip ${selectedMoguls.includes(rec.slug) ? 'selected' : ''}`}
                            onClick={() => toggleMogul(rec.slug)}
                          >
                            <span className="intel-mogul-glyph">{rec.glyph}</span>
                            <span>{rec.name}</span>
                            {selectedMoguls.includes(rec.slug) && <Check size={12} />}
                          </button>
                        ))}
                      </div>
                      <ul className="intel-rec-reasons">
                        {recommendations.map((rec) => (
                          <li key={rec.slug}>
                            <strong>{rec.name}:</strong> {rec.reason}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {/* Editable execution plan derived from real mission tasks */}
                  {editablePlan.length > 0 && (
                    <div className="intel-plan-list">
                      <p className="intel-suggestions-title">Execution Plan:</p>
                      <ul>
                        {editablePlan.map((taskTitle, i) => (
                          <li key={`${taskTitle}-${i}`}>
                            <Edit3 size={12} />
                            <input
                              type="text"
                              className="intel-plan-input"
                              value={taskTitle}
                              aria-label={`Plan task ${i + 1}`}
                              onChange={(e) => {
                                const next = [...editablePlan];
                                next[i] = e.target.value;
                                setPlanTasks(next);
                              }}
                            />
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {/* Message actions */}
                  {message.role === 'assistant' && (
                    <div className="intel-message-actions">
                      <button className="intel-action" title="Retry">
                        <RefreshCw size={14} />
                      </button>
                      <button className="intel-action" title="Edit and resend">
                        <Edit3 size={14} />
                      </button>
                      <button className="intel-action" title="Copy">
                        <MessageSquare size={14} />
                      </button>
                    </div>
                  )}
                </div>
              </div>
            ))
          )}
        </StaggerReveal>
        <div ref={messagesEndRef} />
      </div>

      {/* Governed approval card — pending approval for the active mission */}
      {activeApproval && (activeApproval.state ?? '') === 'pending' && (
        <div className="intel-approval-card" role="group" aria-label="Pending approval">
          <div className="intel-approval-head">
            <span className="intel-approval-dot" />
            <span>
              Approval required:{' '}
              {typeof activeApproval.action === 'string' ? activeApproval.action : 'mission.execute'}
            </span>
          </div>
          <p className="intel-approval-reason">
            {typeof activeApproval.reason === 'string'
              ? activeApproval.reason
              : 'Review the generated mission plan before live execution.'}
          </p>
          <div className="intel-approval-actions">
            <button
              type="button"
              className="intel-approve"
              disabled={approving}
              onClick={() => handleApproval('approved')}
            >
              <Check size={14} /> Approve &amp; execute
            </button>
            <button
              type="button"
              className="intel-reject"
              disabled={approving}
              onClick={() => handleApproval('rejected')}
            >
              Reject
            </button>
          </div>
          {approvalResult && <p className="intel-approval-result">{approvalResult}</p>}
        </div>
      )}

      {/* Composer */}
      <div className="intel-composer">
        {/* Slash commands hint */}
        <div className="intel-slash-hints">
          <span className="intel-slash-label">Try:</span>
          <button className="intel-slash-btn" onClick={() => setInput('/plan ')}>
            /plan
          </button>
          <button className="intel-slash-btn" onClick={() => setInput('/audit ')}>
            /audit
          </button>
          <button className="intel-slash-btn" onClick={() => setInput('/research ')}>
            /research
          </button>
        </div>

        {/* Input area */}
        <div className="intel-input-wrap">
          <textarea
            className="intel-textarea"
            placeholder="Describe your mission... (Cmd+Enter to send)"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            rows={3}
          />

          {/* Composer toolbar */}
          <div className="intel-toolbar">
            <div className="intel-toolbar-left">
              <button className="intel-tool" title="Attach file">
                <Paperclip size={16} />
              </button>
              <select
                className="intel-select"
                value={selectedProject}
                onChange={(e) => setSelectedProject(e.target.value)}
              >
                <option value="">Select project...</option>
                {projects?.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="intel-toolbar-right">
              {activeMission &&
              ['planning', 'awaiting_approval', 'approved', 'queued', 'running'].includes(
                activeMission.status ?? '',
              ) ? (
                <button
                  className="intel-send intel-send-stop"
                  onClick={handleCancel}
                  disabled={approving}
                  title="Cancel mission"
                >
                  <StopCircle size={16} />
                  <span>Stop</span>
                </button>
              ) : (
                <button
                  className="intel-send"
                  onClick={handleSend}
                  disabled={!input.trim()}
                  title="Send (Cmd+Enter)"
                >
                  <Send size={16} />
                  <span>Send</span>
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Options panel */}
        <div className="intel-options">
          <button className="intel-options-toggle" onClick={() => setShowOptions(!showOptions)}>
            {showOptions ? 'Hide options' : 'Show options'}
          </button>

          {showOptions && (
            <div className="intel-options-panel">
              <div className="intel-option">
                <label>Execution mode</label>
                <div className="intel-mode-pills">
                  {['shadow', 'advisory', 'controlled'].map((mode) => (
                    <button
                      key={mode}
                      className={`intel-mode-pill ${executionMode === mode ? 'active' : ''}`}
                      onClick={() => setExecutionMode(mode)}
                    >
                      {mode}
                    </button>
                  ))}
                </div>
              </div>

              <div className="intel-option">
                <label>Budget limit (${budget})</label>
                <input
                  type="range"
                  min="1"
                  max="100"
                  value={budget}
                  onChange={(e) => setBudget(Number(e.target.value))}
                  className="intel-range"
                />
              </div>

              <div className="intel-option">
                <label>Moguls ({selectedMoguls.length} selected)</label>
                <div className="intel-mogul-select">
                  {moguls.map((mogul) => (
                    <button
                      key={mogul.slug}
                      className={`intel-mogul-toggle ${selectedMoguls.includes(mogul.slug) ? 'active' : ''}`}
                      onClick={() => toggleMogul(mogul.slug)}
                    >
                      {mogul.glyph} {mogul.name}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </PageTransition>
  );
}
