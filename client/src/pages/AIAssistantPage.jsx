import {
  Bot,
  Calendar,
  CheckCircle2,
  Clock,
  FolderKanban,
  Layers,
  ListChecks,
  Loader2,
  Sparkles,
  Target,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import GeneratedSubtaskCard from '../components/ai/GeneratedSubtaskCard';
import AlertBanner from '../components/common/AlertBanner';
import Button from '../components/common/Button';
import EmptyState from '../components/common/EmptyState';
import PriorityBadge from '../components/common/PriorityBadge';
import StatusBadge from '../components/common/StatusBadge';
import { useAuth } from '../hooks/useAuth';
import {
  generateDailyPlan,
  generateTaskBreakdown,
  recommendTaskPriority,
  saveGeneratedTasks,
} from '../services/aiService';
import { extractApiError } from '../services/authService';
import { getProjects } from '../services/projectService';
import { getTasks, updateTaskPriority } from '../services/taskService';
import { formatDate } from '../utils/formatters';

const TABS = [
  { id: 'breakdown', label: 'Task Breakdown', icon: Layers },
  { id: 'priority', label: 'Priority Advisor', icon: Target },
  { id: 'daily-plan', label: 'Daily Planner', icon: ListChecks },
];

/**
 * Gemini AI Productivity Assistant for task decomposition, priority recommendations, and daily planning.
 */
function AIAssistantPage() {
  const { showNotification } = useAuth();
  const [activeTab, setActiveTab] = useState('breakdown');

  const [projects, setProjects] = useState([]);
  const [existingTasks, setExistingTasks] = useState([]);

  // Tab 1: Task Decomposition state
  const [breakdownForm, setBreakdownForm] = useState({
    task: '',
    deadline: '',
    complexity: 'medium',
    maxSubtasks: 6,
  });
  const [generatingBreakdown, setGeneratingBreakdown] = useState(false);
  const [breakdownError, setBreakdownError] = useState('');
  const [breakdownResult, setBreakdownResult] = useState(null);
  const [selectedIds, setSelectedIds] = useState([]);
  const [targetProjectId, setTargetProjectId] = useState('');
  const [savingTasks, setSavingTasks] = useState(false);
  const [savedNotice, setSavedNotice] = useState('');

  // Tab 2: Priority Recommendation state
  const [priorityForm, setPriorityForm] = useState({
    sourceTaskId: '',
    title: '',
    description: '',
    deadline: '',
    importance: 'medium',
    estimatedHours: 2,
  });
  const [generatingPriority, setGeneratingPriority] = useState(false);
  const [priorityError, setPriorityError] = useState('');
  const [priorityResult, setPriorityResult] = useState(null);
  const [applyingPriority, setApplyingPriority] = useState(false);

  // Tab 3: Daily Planner state
  const [plannerForm, setPlannerForm] = useState({
    availableHours: 6,
    focusGoal: '',
  });
  const [generatingPlan, setGeneratingPlan] = useState(false);
  const [planError, setPlanError] = useState('');
  const [planResult, setPlanResult] = useState(null);

  useEffect(() => {
    let active = true;
    Promise.all([getProjects({ limit: 100 }), getTasks({ limit: 100 })])
      .then(([projRes, taskRes]) => {
        if (!active) return;
        const loadedProjects = projRes.projects || [];
        setProjects(loadedProjects);
        setExistingTasks(taskRes.tasks || []);
        if (loadedProjects.length > 0) {
          setTargetProjectId((prev) => prev || loadedProjects[0]._id);
        }
      })
      .catch(() => {});

    return () => {
      active = false;
    };
  }, []);

  // --- Tab 1 Handlers ---
  const handleGenerateBreakdown = async (event) => {
    event.preventDefault();
    setBreakdownError('');
    setSavedNotice('');

    const trimmedTask = breakdownForm.task.trim();
    if (!trimmedTask || trimmedTask.length < 3) {
      setBreakdownError(
        'Please describe the task or goal you want to break down (at least 3 characters).'
      );
      return;
    }

    setGeneratingBreakdown(true);
    try {
      const data = await generateTaskBreakdown({
        task: trimmedTask,
        deadline: breakdownForm.deadline || null,
        complexity: breakdownForm.complexity,
        maxSubtasks: Number(breakdownForm.maxSubtasks),
      });

      const items = (data.subtasks || []).map((sub, idx) => ({
        ...sub,
        localId: `sub-${Date.now()}-${idx}`,
      }));

      setBreakdownResult({
        summary: data.summary,
        subtasks: items,
      });
      setSelectedIds(items.map((item) => item.localId));
    } catch (err) {
      setBreakdownError(
        extractApiError(err, 'Failed to generate task breakdown.')
      );
    } finally {
      setGeneratingBreakdown(false);
    }
  };

  const handleToggleSelect = (localId) => {
    setSelectedIds((prev) =>
      prev.includes(localId)
        ? prev.filter((id) => id !== localId)
        : [...prev, localId]
    );
  };

  const handleUpdateSubtask = (updatedSubtask) => {
    setBreakdownResult((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        subtasks: prev.subtasks.map((item) =>
          item.localId === updatedSubtask.localId ? updatedSubtask : item
        ),
      };
    });
  };

  const handleRemoveSubtask = (localId) => {
    setBreakdownResult((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        subtasks: prev.subtasks
          .filter((item) => item.localId !== localId)
          .map((item, idx) => ({ ...item, sequence: idx + 1 })),
      };
    });
    setSelectedIds((prev) => prev.filter((id) => id !== localId));
  };

  const handleApproveAndSave = async () => {
    if (!breakdownResult || savingTasks) return;
    setBreakdownError('');
    setSavedNotice('');

    if (!targetProjectId) {
      setBreakdownError('Please select or create a project before saving tasks.');
      return;
    }

    const approvedTasks = breakdownResult.subtasks.filter((item) =>
      selectedIds.includes(item.localId)
    );

    if (approvedTasks.length === 0) {
      setBreakdownError('Select at least one subtask to save to your project.');
      return;
    }

    setSavingTasks(true);
    try {
      const res = await saveGeneratedTasks({
        projectId: targetProjectId,
        dueDate: breakdownForm.deadline || null,
        tasks: approvedTasks.map((t) => ({
          title: t.title,
          description: t.description,
          priority: t.priority,
          estimatedHours: t.estimatedHours,
        })),
      });

      const savedCount = res.data?.createdTasks?.length || 0;
      const skippedCount = res.data?.skippedCount || 0;
      const msg =
        skippedCount > 0
          ? `Saved ${savedCount} new tasks (${skippedCount} duplicate skipped).`
          : `Saved ${savedCount} tasks to project.`;

      setSavedNotice(msg);
      showNotification('success', msg);
      setSelectedIds([]);
      getTasks({ limit: 100 })
        .then((tData) => setExistingTasks(tData.tasks || []))
        .catch(() => {});
    } catch (err) {
      const msg = extractApiError(err, 'Failed to save generated tasks.');
      setBreakdownError(msg);
      showNotification('error', msg);
    } finally {
      setSavingTasks(false);
    }
  };

  // --- Tab 2 Handlers ---
  const handleSelectExistingTask = (taskId) => {
    const found = existingTasks.find((t) => t._id === taskId);
    if (!found) {
      setPriorityForm((prev) => ({ ...prev, sourceTaskId: '' }));
      return;
    }
    setPriorityForm({
      sourceTaskId: found._id,
      title: found.title,
      description: found.description || '',
      deadline: found.dueDate ? new Date(found.dueDate).toISOString().slice(0, 10) : '',
      importance: found.priority === 'urgent' ? 'critical' : found.priority || 'medium',
      estimatedHours: found.estimatedHours ?? 1,
    });
    setPriorityResult(null);
    setPriorityError('');
  };

  const handleRecommendPriority = async (event) => {
    event.preventDefault();
    setPriorityError('');
    setPriorityResult(null);

    if (!priorityForm.title.trim() || priorityForm.title.trim().length < 2) {
      setPriorityError('Task title is required (at least 2 characters).');
      return;
    }

    setGeneratingPriority(true);
    try {
      const data = await recommendTaskPriority({
        title: priorityForm.title.trim(),
        description: priorityForm.description.trim(),
        deadline: priorityForm.deadline || null,
        importance: priorityForm.importance,
        estimatedHours: Number(priorityForm.estimatedHours) || 0,
      });
      setPriorityResult(data);
    } catch (err) {
      setPriorityError(
        extractApiError(err, 'Failed to generate priority recommendation.')
      );
    } finally {
      setGeneratingPriority(false);
    }
  };

  const handleApplyRecommendedPriority = async () => {
    if (!priorityForm.sourceTaskId || !priorityResult?.suggestedPriority) return;
    setApplyingPriority(true);
    try {
      await updateTaskPriority(
        priorityForm.sourceTaskId,
        priorityResult.suggestedPriority
      );
      showNotification(
        'success',
        `Task priority updated to ${priorityResult.suggestedPriority}.`
      );
    } catch (err) {
      showNotification(
        'error',
        extractApiError(err, 'Failed to apply priority.')
      );
    } finally {
      setApplyingPriority(false);
    }
  };

  // --- Tab 3 Handlers ---
  const handleGenerateDailyPlan = async (event) => {
    event.preventDefault();
    setPlanError('');

    const hours = Number(plannerForm.availableHours);
    if (!Number.isFinite(hours) || hours <= 0 || hours > 24) {
      setPlanError('Available hours must be between 0.5 and 24.');
      return;
    }

    setGeneratingPlan(true);
    try {
      const data = await generateDailyPlan({
        availableHours: hours,
        focusGoal: plannerForm.focusGoal.trim(),
      });
      setPlanResult(data);
    } catch (err) {
      setPlanError(extractApiError(err, 'Failed to generate daily plan.'));
    } finally {
      setGeneratingPlan(false);
    }
  };

  const totalSelectedHours = (breakdownResult?.subtasks || [])
    .filter((s) => selectedIds.includes(s.localId))
    .reduce((sum, s) => sum + (Number(s.estimatedHours) || 0), 0);

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#171923]">
            AI Assistant
          </h1>
          <p className="mt-1 text-sm text-[#737987]">
            Break down complex goals, get priority recommendations, and build a realistic daily work plan with Gemini AI.
          </p>
        </div>

        <span className="inline-flex w-fit items-center gap-1.5 rounded-full border border-[#6257E8]/25 bg-[#6257E8]/10 px-3 py-1 text-xs font-semibold text-[#6257E8]">
          <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
          Powered by Gemini AI
        </span>
      </div>

      {/* Feature Tabs */}
      <div
        role="tablist"
        aria-label="AI Assistant tools"
        className="flex flex-wrap gap-2 rounded-2xl border border-[#E7E9F0] bg-white p-2 shadow-2xs"
      >
        {TABS.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => setActiveTab(tab.id)}
              className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-medium transition-colors ${
                isActive
                  ? 'bg-[#6257E8] text-white shadow-xs'
                  : 'text-[#737987] hover:bg-[#F7F8FC] hover:text-[#171923]'
              }`}
            >
              <Icon className="h-4 w-4" aria-hidden="true" />
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* TAB 1: TASK DECOMPOSITION */}
      {activeTab === 'breakdown' ? (
        <div className="grid gap-6 lg:grid-cols-5">
          <section className="h-fit rounded-2xl border border-[#E7E9F0] bg-white p-6 shadow-2xs lg:col-span-2">
            <div className="mb-4 flex items-center gap-2.5">
              <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-[#6257E8]/10 text-[#6257E8]">
                <Bot className="h-5 w-5" aria-hidden="true" />
              </span>
              <div>
                <h2 className="text-base font-semibold text-[#171923]">
                  Task Decomposition
                </h2>
                <p className="text-xs text-[#737987]">
                  Describe a goal to generate structured subtasks
                </p>
              </div>
            </div>

            <form onSubmit={handleGenerateBreakdown} noValidate className="space-y-4">
              <AlertBanner variant="error" message={breakdownError} />
              <AlertBanner variant="success" message={savedNotice} />

              <div>
                <label
                  htmlFor="ai-task-prompt"
                  className="mb-1.5 block text-sm font-medium text-[#171923]"
                >
                  Task or Goal Description
                </label>
                <textarea
                  id="ai-task-prompt"
                  rows={5}
                  value={breakdownForm.task}
                  onChange={(e) => {
                    setBreakdownForm((prev) => ({ ...prev, task: e.target.value }));
                    setBreakdownError('');
                  }}
                  placeholder="e.g. Develop an e-commerce website with product catalog, cart, checkout, and order tracking"
                  disabled={generatingBreakdown}
                  className="w-full rounded-xl border border-[#E7E9F0] bg-white px-3.5 py-2.5 text-sm text-[#171923] placeholder:text-[#737987]/80 focus:border-[#6257E8] focus:ring-2 focus:ring-[#6257E8]/15 focus:outline-none"
                />
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="ai-deadline"
                    className="mb-1.5 block text-sm font-medium text-[#171923]"
                  >
                    Target Deadline
                  </label>
                  <input
                    id="ai-deadline"
                    type="date"
                    value={breakdownForm.deadline}
                    onChange={(e) =>
                      setBreakdownForm((prev) => ({
                        ...prev,
                        deadline: e.target.value,
                      }))
                    }
                    disabled={generatingBreakdown}
                    className="w-full rounded-xl border border-[#E7E9F0] bg-white px-3 py-2.5 text-sm text-[#171923] focus:border-[#6257E8] focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="ai-complexity"
                    className="mb-1.5 block text-sm font-medium text-[#171923]"
                  >
                    Complexity
                  </label>
                  <select
                    id="ai-complexity"
                    value={breakdownForm.complexity}
                    onChange={(e) =>
                      setBreakdownForm((prev) => ({
                        ...prev,
                        complexity: e.target.value,
                      }))
                    }
                    disabled={generatingBreakdown}
                    className="w-full rounded-xl border border-[#E7E9F0] bg-white px-3 py-2.5 text-sm text-[#171923] focus:border-[#6257E8] focus:outline-none"
                  >
                    <option value="low">Low</option>
                    <option value="medium">Medium</option>
                    <option value="high">High</option>
                  </select>
                </div>
              </div>

              <div>
                <label
                  htmlFor="ai-max-subtasks"
                  className="mb-1.5 block text-sm font-medium text-[#171923]"
                >
                  Subtask Count
                </label>
                <select
                  id="ai-max-subtasks"
                  value={breakdownForm.maxSubtasks}
                  onChange={(e) =>
                    setBreakdownForm((prev) => ({
                      ...prev,
                      maxSubtasks: Number(e.target.value),
                    }))
                  }
                  disabled={generatingBreakdown}
                  className="w-full rounded-xl border border-[#E7E9F0] bg-white px-3 py-2.5 text-sm text-[#171923] focus:border-[#6257E8] focus:outline-none"
                >
                  <option value={4}>4 subtasks</option>
                  <option value={6}>6 subtasks</option>
                  <option value={8}>8 subtasks</option>
                </select>
              </div>

              <Button
                type="submit"
                variant="primary"
                size="md"
                disabled={generatingBreakdown}
                className="w-full"
              >
                {generatingBreakdown ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                    Generating Plan...
                  </>
                ) : (
                  <>
                    <Sparkles className="h-4 w-4" aria-hidden="true" />
                    Generate Subtasks
                  </>
                )}
              </Button>
            </form>
          </section>

          <section className="space-y-4 lg:col-span-3">
            {!breakdownResult ? (
              <EmptyState
                icon={Layers}
                title="No generated subtasks yet"
                description="Enter a task description, optional deadline, and complexity on the left to generate structured, editable subtasks."
              />
            ) : (
              <>
                <div className="rounded-2xl border border-[#E7E9F0] bg-white p-5 shadow-2xs">
                  <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                    <div>
                      <h3 className="text-base font-semibold text-[#171923]">
                        Generated Plan ({breakdownResult.subtasks.length} subtasks)
                      </h3>
                      <p className="mt-1 text-xs text-[#737987]">
                        {breakdownResult.summary}
                      </p>
                    </div>
                    <span className="shrink-0 rounded-full bg-[#6257E8]/10 px-3 py-1 text-xs font-semibold text-[#6257E8]">
                      {selectedIds.length} selected &middot; {totalSelectedHours}h
                    </span>
                  </div>

                  {/* Approve & Save toolbar */}
                  <div className="mt-4 flex flex-col gap-3 border-t border-[#E7E9F0] pt-4 sm:flex-row sm:items-center">
                    <div className="flex flex-1 items-center gap-2">
                      <FolderKanban
                        className="h-4 w-4 shrink-0 text-[#6257E8]"
                        aria-hidden="true"
                      />
                      <select
                        aria-label="Target project for generated tasks"
                        value={targetProjectId}
                        onChange={(e) => setTargetProjectId(e.target.value)}
                        disabled={savingTasks || projects.length === 0}
                        className="w-full rounded-xl border border-[#E7E9F0] bg-white px-3 py-2 text-sm text-[#171923] focus:border-[#6257E8] focus:outline-none"
                      >
                        {projects.length === 0 ? (
                          <option value="">No projects found — create one first</option>
                        ) : (
                          projects.map((p) => (
                            <option key={p._id} value={p._id}>
                              Save to: {p.name}
                            </option>
                          ))
                        )}
                      </select>
                    </div>

                    <Button
                      variant="primary"
                      size="sm"
                      disabled={
                        savingTasks ||
                        selectedIds.length === 0 ||
                        !targetProjectId
                      }
                      onClick={handleApproveAndSave}
                    >
                      {savingTasks ? (
                        <>
                          <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                          Saving...
                        </>
                      ) : (
                        <>
                          <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                          Approve &amp; Save ({selectedIds.length})
                        </>
                      )}
                    </Button>
                  </div>

                  {savedNotice ? (
                    <div className="mt-3 flex flex-wrap gap-3 text-xs font-semibold text-[#6257E8]">
                      <Link to="/tasks" className="hover:underline">
                        View in My Tasks &rarr;
                      </Link>
                      <Link to="/kanban" className="hover:underline">
                        Open Kanban Board &rarr;
                      </Link>
                    </div>
                  ) : null}
                </div>

                <div className="space-y-3">
                  {breakdownResult.subtasks.map((sub) => (
                    <GeneratedSubtaskCard
                      key={sub.localId}
                      subtask={sub}
                      selected={selectedIds.includes(sub.localId)}
                      onToggleSelect={() => handleToggleSelect(sub.localId)}
                      onUpdate={handleUpdateSubtask}
                      onRemove={() => handleRemoveSubtask(sub.localId)}
                      disabled={savingTasks}
                    />
                  ))}
                </div>
              </>
            )}
          </section>
        </div>
      ) : null}

      {/* TAB 2: PRIORITY ADVISOR */}
      {activeTab === 'priority' ? (
        <div className="grid gap-6 lg:grid-cols-2">
          <section className="rounded-2xl border border-[#E7E9F0] bg-white p-6 shadow-2xs">
            <h2 className="text-base font-semibold text-[#171923]">
              AI Priority Advisor
            </h2>
            <p className="mt-1 text-xs text-[#737987]">
              Evaluate a new or existing task for priority guidance without altering saved records automatically.
            </p>

            <form onSubmit={handleRecommendPriority} noValidate className="mt-4 space-y-4">
              <AlertBanner variant="error" message={priorityError} />

              {existingTasks.length > 0 ? (
                <div>
                  <label
                    htmlFor="ai-prio-existing"
                    className="mb-1.5 block text-xs font-medium text-[#737987]"
                  >
                    Optional: Pre-fill from an existing task
                  </label>
                  <select
                    id="ai-prio-existing"
                    value={priorityForm.sourceTaskId}
                    onChange={(e) => handleSelectExistingTask(e.target.value)}
                    className="w-full rounded-xl border border-[#E7E9F0] bg-[#F7F8FC] px-3 py-2 text-sm text-[#171923] focus:border-[#6257E8] focus:outline-none"
                  >
                    <option value="">Enter task manually...</option>
                    {existingTasks.map((t) => (
                      <option key={t._id} value={t._id}>
                        {t.title} ({t.priority})
                      </option>
                    ))}
                  </select>
                </div>
              ) : null}

              <div>
                <label
                  htmlFor="ai-prio-title"
                  className="mb-1.5 block text-sm font-medium text-[#171923]"
                >
                  Task Title
                </label>
                <input
                  id="ai-prio-title"
                  type="text"
                  value={priorityForm.title}
                  onChange={(e) =>
                    setPriorityForm((prev) => ({ ...prev, title: e.target.value }))
                  }
                  placeholder="e.g. Fix checkout payment webhook timeout"
                  disabled={generatingPriority}
                  className="w-full rounded-xl border border-[#E7E9F0] bg-white px-3.5 py-2.5 text-sm text-[#171923] focus:border-[#6257E8] focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="ai-prio-desc"
                  className="mb-1.5 block text-sm font-medium text-[#171923]"
                >
                  Description
                </label>
                <textarea
                  id="ai-prio-desc"
                  rows={3}
                  value={priorityForm.description}
                  onChange={(e) =>
                    setPriorityForm((prev) => ({
                      ...prev,
                      description: e.target.value,
                    }))
                  }
                  placeholder="Impact, blockers, or customer context..."
                  disabled={generatingPriority}
                  className="w-full rounded-xl border border-[#E7E9F0] bg-white px-3.5 py-2.5 text-sm text-[#171923] focus:border-[#6257E8] focus:outline-none"
                />
              </div>

              <div className="grid gap-3 sm:grid-cols-3">
                <div>
                  <label
                    htmlFor="ai-prio-deadline"
                    className="mb-1.5 block text-sm font-medium text-[#171923]"
                  >
                    Deadline
                  </label>
                  <input
                    id="ai-prio-deadline"
                    type="date"
                    value={priorityForm.deadline}
                    onChange={(e) =>
                      setPriorityForm((prev) => ({
                        ...prev,
                        deadline: e.target.value,
                      }))
                    }
                    className="w-full rounded-xl border border-[#E7E9F0] bg-white px-3 py-2 text-sm text-[#171923] focus:border-[#6257E8] focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="ai-prio-importance"
                    className="mb-1.5 block text-sm font-medium text-[#171923]"
                  >
                    Importance
                  </label>
                  <select
                    id="ai-prio-importance"
                    value={priorityForm.importance}
                    onChange={(e) =>
                      setPriorityForm((prev) => ({
                        ...prev,
                        importance: e.target.value,
                      }))
                    }
                    className="w-full rounded-xl border border-[#E7E9F0] bg-white px-3 py-2 text-sm text-[#171923] focus:border-[#6257E8] focus:outline-none"
                  >
                    <option value="low">Low</option>
                    <option value="medium">Medium</option>
                    <option value="high">High</option>
                    <option value="critical">Critical</option>
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="ai-prio-hours"
                    className="mb-1.5 block text-sm font-medium text-[#171923]"
                  >
                    Est. Hours
                  </label>
                  <input
                    id="ai-prio-hours"
                    type="number"
                    min="0"
                    step="0.5"
                    value={priorityForm.estimatedHours}
                    onChange={(e) =>
                      setPriorityForm((prev) => ({
                        ...prev,
                        estimatedHours: e.target.value,
                      }))
                    }
                    className="w-full rounded-xl border border-[#E7E9F0] bg-white px-3 py-2 text-sm text-[#171923] focus:border-[#6257E8] focus:outline-none"
                  />
                </div>
              </div>

              <Button
                type="submit"
                variant="primary"
                size="md"
                disabled={generatingPriority}
                className="w-full"
              >
                {generatingPriority ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                    Analyzing Priority...
                  </>
                ) : (
                  'Recommend Priority'
                )}
              </Button>
            </form>
          </section>

          <section className="h-fit">
            {!priorityResult ? (
              <EmptyState
                icon={Target}
                title="No recommendation yet"
                description="Submit task details to receive a priority recommendation, rationale, and suggested next step."
              />
            ) : (
              <div className="space-y-4 rounded-2xl border border-[#E7E9F0] bg-white p-6 shadow-2xs">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold tracking-wide text-[#737987] uppercase">
                    Suggested Priority
                  </span>
                  <PriorityBadge priority={priorityResult.suggestedPriority} />
                </div>

                <div>
                  <h3 className="text-sm font-semibold text-[#171923]">
                    Explanation
                  </h3>
                  <p className="mt-1 text-sm leading-relaxed text-[#737987]">
                    {priorityResult.explanation}
                  </p>
                </div>

                <div className="rounded-xl border border-[#E7E9F0] bg-[#F7F8FC] p-4">
                  <h3 className="text-xs font-semibold text-[#171923] uppercase">
                    Recommended Action
                  </h3>
                  <p className="mt-1 text-sm text-[#171923]">
                    {priorityResult.recommendedAction}
                  </p>
                </div>

                {priorityForm.sourceTaskId ? (
                  <Button
                    variant="secondary"
                    size="sm"
                    disabled={applyingPriority}
                    onClick={handleApplyRecommendedPriority}
                    className="w-full"
                  >
                    {applyingPriority
                      ? 'Applying...'
                      : `Apply "${priorityResult.suggestedPriority}" to Selected Task`}
                  </Button>
                ) : null}
              </div>
            )}
          </section>
        </div>
      ) : null}

      {/* TAB 3: DAILY WORK PLANNER */}
      {activeTab === 'daily-plan' ? (
        <div className="grid gap-6 lg:grid-cols-5">
          <section className="h-fit rounded-2xl border border-[#E7E9F0] bg-white p-6 shadow-2xs lg:col-span-2">
            <h2 className="text-base font-semibold text-[#171923]">
              Daily Work Planner
            </h2>
            <p className="mt-1 text-xs text-[#737987]">
              Generates a prioritized schedule strictly from your real pending tasks in MongoDB.
            </p>

            <form onSubmit={handleGenerateDailyPlan} noValidate className="mt-4 space-y-4">
              <AlertBanner variant="error" message={planError} />

              <div>
                <label
                  htmlFor="ai-plan-hours"
                  className="mb-1.5 block text-sm font-medium text-[#171923]"
                >
                  Available Hours Today
                </label>
                <input
                  id="ai-plan-hours"
                  type="number"
                  min="0.5"
                  max="24"
                  step="0.5"
                  value={plannerForm.availableHours}
                  onChange={(e) =>
                    setPlannerForm((prev) => ({
                      ...prev,
                      availableHours: e.target.value,
                    }))
                  }
                  disabled={generatingPlan}
                  className="w-full rounded-xl border border-[#E7E9F0] bg-white px-3.5 py-2.5 text-sm text-[#171923] focus:border-[#6257E8] focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="ai-plan-goal"
                  className="mb-1.5 block text-sm font-medium text-[#171923]"
                >
                  Focus Goal (optional)
                </label>
                <input
                  id="ai-plan-goal"
                  type="text"
                  value={plannerForm.focusGoal}
                  onChange={(e) =>
                    setPlannerForm((prev) => ({
                      ...prev,
                      focusGoal: e.target.value,
                    }))
                  }
                  placeholder="e.g. Clear urgent bug fixes before sprint review"
                  disabled={generatingPlan}
                  className="w-full rounded-xl border border-[#E7E9F0] bg-white px-3.5 py-2.5 text-sm text-[#171923] focus:border-[#6257E8] focus:outline-none"
                />
              </div>

              <Button
                type="submit"
                variant="primary"
                size="md"
                disabled={generatingPlan}
                className="w-full"
              >
                {generatingPlan ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                    Building Schedule...
                  </>
                ) : (
                  'Generate Daily Plan'
                )}
              </Button>
            </form>
          </section>

          <section className="space-y-4 lg:col-span-3">
            {!planResult ? (
              <EmptyState
                icon={ListChecks}
                title="No daily plan generated yet"
                description="Enter your available hours to get a realistic, priority-ordered schedule from your pending tasks."
              />
            ) : (
              <>
                <div className="rounded-2xl border border-[#E7E9F0] bg-white p-5 shadow-2xs">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="text-base font-semibold text-[#171923]">
                      Recommended Schedule
                    </h3>
                    <span className="rounded-full bg-[#6257E8]/10 px-3 py-1 text-xs font-semibold text-[#6257E8]">
                      {planResult.totalAllocatedHours}h / {planResult.availableHours}h allocated
                    </span>
                  </div>
                  <p className="mt-1.5 text-sm text-[#737987]">{planResult.summary}</p>
                </div>

                {planResult.recommendedSchedule.length === 0 ? (
                  <EmptyState
                    icon={CheckCircle2}
                    title="No tasks scheduled"
                    description="Either you have no pending tasks or none fit inside the selected hours."
                  />
                ) : (
                  <div className="space-y-3">
                    {planResult.recommendedSchedule.map((item) => (
                      <article
                        key={item.taskId}
                        className="rounded-2xl border border-[#E7E9F0] bg-white p-4 shadow-2xs"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="inline-flex h-6 min-w-6 items-center justify-center rounded-md bg-[#6257E8] px-1.5 text-xs font-semibold text-white">
                              #{item.order}
                            </span>
                            <PriorityBadge priority={item.priority} />
                            <StatusBadge status={item.status} />
                          </div>

                          <span className="inline-flex items-center gap-1 rounded-full bg-[#4776E6]/10 px-2.5 py-0.5 text-xs font-semibold text-[#4776E6]">
                            <Clock className="h-3 w-3" aria-hidden="true" />
                            {item.suggestedHours}h allocated
                          </span>
                        </div>

                        <h4 className="mt-2.5 text-sm font-semibold text-[#171923]">
                          {item.title}
                        </h4>
                        <p className="mt-1 text-xs text-[#737987]">{item.reason}</p>

                        <div className="mt-2.5 flex flex-wrap items-center gap-4 text-[11px] text-[#737987]">
                          {item.projectName ? (
                            <span>Project: {item.projectName}</span>
                          ) : null}
                          <span className="inline-flex items-center gap-1">
                            <Calendar className="h-3 w-3" aria-hidden="true" />
                            {formatDate(item.dueDate, 'No deadline')}
                          </span>
                        </div>
                      </article>
                    ))}
                  </div>
                )}

                {planResult.unscheduledTasks?.length > 0 ? (
                  <div className="rounded-2xl border border-[#E7E9F0] bg-white p-5 shadow-2xs">
                    <h3 className="text-sm font-semibold text-[#171923]">
                      Unscheduled Tasks ({planResult.unscheduledTasks.length})
                    </h3>
                    <ul className="mt-3 space-y-2">
                      {planResult.unscheduledTasks.map((item) => (
                        <li
                          key={item.taskId}
                          className="flex flex-col justify-between gap-1 rounded-xl border border-[#E7E9F0] bg-[#F7F8FC] px-3.5 py-2.5 text-xs sm:flex-row sm:items-center"
                        >
                          <div>
                            <span className="font-semibold text-[#171923]">
                              {item.title}
                            </span>
                            <span className="ml-2 text-[#737987]">{item.reason}</span>
                          </div>
                          <PriorityBadge priority={item.priority} />
                        </li>
                      ))}
                    </ul>
                  </div>
                ) : null}
              </>
            )}
          </section>
        </div>
      ) : null}
    </div>
  );
}

export default AIAssistantPage;
