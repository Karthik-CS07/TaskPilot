import {
  Activity,
  AlertCircle,
  Bot,
  Calendar,
  CheckCircle2,
  Clock,
  Download,
  ListTodo,
  Plus,
  Sparkles,
} from 'lucide-react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import AlertBanner from '../components/common/AlertBanner';
import Button from '../components/common/Button';
import LoadingSpinner from '../components/common/LoadingSpinner';
import PriorityBadge from '../components/common/PriorityBadge';
import StatusBadge from '../components/common/StatusBadge';
import StatCard from '../components/dashboard/StatCard';
import TaskDetailModal from '../components/tasks/TaskDetailModal';
import TaskModal from '../components/tasks/TaskModal';
import { useAuth } from '../hooks/useAuth';
import { getActivities } from '../services/activityService';
import { getProjects } from '../services/projectService';
import { createTask, getTasks, updateTask } from '../services/taskService';
import {
  buildWeeklyTrendData,
  exportTasksToCsv,
  formatActivityAction,
  formatDate,
  formatRelativeTime,
  isTaskOverdue,
} from '../utils/formatters';

/**
 * Main authenticated dashboard overview powered by live backend data.
 */
function DashboardPage() {
  const { user, showNotification } = useAuth();

  const [tasks, setTasks] = useState([]);
  const [projects, setProjects] = useState([]);
  const [activities, setActivities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [createOpen, setCreateOpen] = useState(false);
  const [selectedTask, setSelectedTask] = useState(null);
  const [editingTask, setEditingTask] = useState(null);

  const loadDashboardData = useCallback(async () => {
    try {
      const [tasksRes, projectsRes, activityRes] = await Promise.all([
        getTasks({ limit: 100 }),
        getProjects({ limit: 100 }),
        getActivities({ limit: 8 }),
      ]);
      setTasks(tasksRes.tasks || []);
      setProjects(projectsRes.projects || []);
      setActivities(activityRes.activities || []);
      setError('');
    } catch (err) {
      setError(
        err?.response?.data?.message || 'Failed to load dashboard overview.'
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    Promise.all([
      getTasks({ limit: 100 }),
      getProjects({ limit: 100 }),
      getActivities({ limit: 8 }),
    ])
      .then(([tasksRes, projectsRes, activityRes]) => {
        if (!active) return;
        setTasks(tasksRes.tasks || []);
        setProjects(projectsRes.projects || []);
        setActivities(activityRes.activities || []);
        setError('');
      })
      .catch((err) => {
        if (!active) return;
        setError(
          err?.response?.data?.message || 'Failed to load dashboard overview.'
        );
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const stats = useMemo(() => {
    const total = tasks.length;
    const completed = tasks.filter((t) => t.status === 'completed').length;
    const pending = tasks.filter((t) => t.status !== 'completed').length;
    const overdue = tasks.filter((t) => isTaskOverdue(t)).length;
    const completionRate = total > 0 ? Math.round((completed / total) * 100) : 0;

    return { total, completed, pending, overdue, completionRate };
  }, [tasks]);

  const weeklyTrendData = useMemo(() => buildWeeklyTrendData(tasks), [tasks]);

  const upcomingDeadlines = useMemo(() => {
    return tasks
      .filter((t) => t.status !== 'completed' && t.dueDate)
      .sort((a, b) => new Date(a.dueDate) - new Date(b.dueDate))
      .slice(0, 5);
  }, [tasks]);

  const priorityTasks = useMemo(() => {
    const weight = { urgent: 0, high: 1, medium: 2, low: 3 };
    return tasks
      .filter((t) => t.status !== 'completed')
      .sort((a, b) => (weight[a.priority] ?? 9) - (weight[b.priority] ?? 9))
      .slice(0, 5);
  }, [tasks]);

  const handleCreateTask = async (payload) => {
    const res = await createTask(payload);
    showNotification('success', res.message || 'Task created successfully.');
    await loadDashboardData();
  };

  const handleEditTask = async (payload) => {
    const res = await updateTask(editingTask._id, payload);
    showNotification('success', res.message || 'Task updated successfully.');
    setEditingTask(null);
    await loadDashboardData();
  };

  if (loading) {
    return <LoadingSpinner label="Loading dashboard overview..." fullHeight />;
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#171923]">
            Dashboard Overview
          </h1>
          <p className="mt-1 text-sm text-[#737987]">
            Welcome back, <span className="font-semibold text-[#171923]">{user?.name}</span>. Here is your live workspace progress across {projects.length} {projects.length === 1 ? 'project' : 'projects'}.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <Button
            variant="secondary"
            size="sm"
            onClick={() => {
              exportTasksToCsv(tasks);
              showNotification('success', 'Exported tasks to CSV.');
            }}
            disabled={tasks.length === 0}
          >
            <Download className="h-4 w-4" aria-hidden="true" />
            Export CSV
          </Button>
          <Button
            variant="primary"
            size="sm"
            onClick={() => {
              if (projects.length === 0) {
                showNotification(
                  'error',
                  'Create a project first before adding tasks.'
                );
                return;
              }
              setCreateOpen(true);
            }}
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            New Task
          </Button>
        </div>
      </div>

      <AlertBanner variant="error" message={error} />

      {/* Statistics Cards */}
      <section aria-label="Task statistics" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Total Tasks"
          value={stats.total}
          icon={ListTodo}
          accentColor="purple"
          helperText={`Across ${projects.length} accessible ${projects.length === 1 ? 'project' : 'projects'}`}
        />
        <StatCard
          label="Completed Tasks"
          value={stats.completed}
          icon={CheckCircle2}
          accentColor="green"
          helperText={`${stats.completionRate}% overall completion rate`}
        />
        <StatCard
          label="Pending Tasks"
          value={stats.pending}
          icon={Clock}
          accentColor="blue"
          helperText="Tasks in To Do or In Progress"
        />
        <StatCard
          label="Overdue Tasks"
          value={stats.overdue}
          icon={AlertCircle}
          accentColor={stats.overdue > 0 ? 'red' : 'amber'}
          helperText={
            stats.overdue > 0 ? 'Past due date and not completed' : 'All deadlines on track'
          }
        />
      </section>

      {/* Productivity Chart & AI Insight */}
      <div className="grid gap-6 lg:grid-cols-3">
        <section className="rounded-2xl border border-[#E7E9F0] bg-white p-6 shadow-2xs lg:col-span-2">
          <div className="mb-4 flex items-center justify-between gap-2">
            <div>
              <h2 className="text-base font-semibold text-[#171923]">
                Weekly Productivity Trends
              </h2>
              <p className="text-xs text-[#737987]">
                Tasks created vs. completed over the past 7 days
              </p>
            </div>
            <Link
              to="/analytics"
              className="text-xs font-semibold text-[#6257E8] hover:text-[#5145CD]"
            >
              View full analytics
            </Link>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart
                data={weeklyTrendData}
                margin={{ top: 10, right: 12, left: -16, bottom: 0 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#E7E9F0" />
                <XAxis dataKey="day" tick={{ fill: '#737987', fontSize: 12 }} />
                <YAxis
                  allowDecimals={false}
                  tick={{ fill: '#737987', fontSize: 12 }}
                />
                <Tooltip
                  contentStyle={{
                    borderRadius: '12px',
                    borderColor: '#E7E9F0',
                    fontSize: '12px',
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="created"
                  name="Created"
                  stroke="#4776E6"
                  fill="#4776E6"
                  fillOpacity={0.12}
                  strokeWidth={2}
                />
                <Area
                  type="monotone"
                  dataKey="completed"
                  name="Completed"
                  stroke="#6257E8"
                  fill="#6257E8"
                  fillOpacity={0.18}
                  strokeWidth={2}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </section>

        {/* AI Insight Card (honest placeholder) */}
        <section className="flex flex-col justify-between rounded-2xl border border-[#E7E9F0] bg-white p-6 shadow-2xs">
          <div>
            <div className="flex items-center justify-between gap-2">
              <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[#6257E8]/10 text-[#6257E8]">
                <Bot className="h-5 w-5" aria-hidden="true" />
              </div>
              <span className="rounded-full border border-[#6257E8]/25 bg-[#6257E8]/8 px-2.5 py-0.5 text-[11px] font-semibold text-[#6257E8]">
                Phase 6 Pending
              </span>
            </div>

            <h2 className="mt-4 text-base font-semibold text-[#171923]">
              AI Productivity Insight
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-[#737987]">
              Gemini AI integration is not connected yet. Once enabled in the next
              phase, this panel will analyze your active workload and suggest smart
              task priorities and schedule adjustments.
            </p>

            <div className="mt-4 rounded-xl border border-[#E7E9F0] bg-[#F7F8FC] p-3.5 text-xs text-[#737987]">
              <p className="flex items-center gap-1.5 font-medium text-[#171923]">
                <Sparkles className="h-3.5 w-3.5 text-[#6257E8]" aria-hidden="true" />
                Live Snapshot
              </p>
              <p className="mt-1">
                {stats.pending} pending {stats.pending === 1 ? 'task' : 'tasks'} and{' '}
                {stats.overdue} overdue {stats.overdue === 1 ? 'item' : 'items'} in
                your queue.
              </p>
            </div>
          </div>

          <Button
            to="/ai-assistant"
            variant="secondary"
            size="sm"
            className="mt-5 w-full"
          >
            Open AI Assistant
          </Button>
        </section>
      </div>

      {/* Upcoming Deadlines, Priority Tasks, Recent Activity */}
      <div className="grid gap-6 lg:grid-cols-3">
        {/* Upcoming Deadlines */}
        <section className="rounded-2xl border border-[#E7E9F0] bg-white p-6 shadow-2xs">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-base font-semibold text-[#171923]">
              Upcoming Deadlines
            </h2>
            <Link
              to="/tasks"
              className="text-xs font-semibold text-[#6257E8] hover:text-[#5145CD]"
            >
              All tasks
            </Link>
          </div>

          {upcomingDeadlines.length === 0 ? (
            <p className="py-6 text-center text-sm text-[#737987]">
              No pending tasks with due dates.
            </p>
          ) : (
            <ul className="space-y-3">
              {upcomingDeadlines.map((task) => {
                const overdue = isTaskOverdue(task);
                return (
                  <li
                    key={task._id}
                    className="rounded-xl border border-[#E7E9F0] bg-[#F7F8FC]/60 p-3"
                  >
                    <button
                      type="button"
                      onClick={() => setSelectedTask(task)}
                      className="block truncate text-left text-sm font-semibold text-[#171923] hover:text-[#6257E8]"
                    >
                      {task.title}
                    </button>
                    <div className="mt-1.5 flex flex-wrap items-center justify-between gap-2 text-xs">
                      <span className="text-[#737987]">
                        {task.project?.name || 'Project'}
                      </span>
                      <span
                        className={`inline-flex items-center gap-1 font-medium ${
                          overdue ? 'text-[#E05252]' : 'text-[#737987]'
                        }`}
                      >
                        <Calendar className="h-3 w-3" aria-hidden="true" />
                        {formatDate(task.dueDate)}
                      </span>
                    </div>
                    <div className="mt-2 flex items-center gap-2">
                      <PriorityBadge priority={task.priority} />
                      <StatusBadge status={task.status} />
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </section>

        {/* Priority Tasks */}
        <section className="rounded-2xl border border-[#E7E9F0] bg-white p-6 shadow-2xs">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-base font-semibold text-[#171923]">
              Priority Tasks
            </h2>
            <Link
              to="/kanban"
              className="text-xs font-semibold text-[#6257E8] hover:text-[#5145CD]"
            >
              Kanban board
            </Link>
          </div>

          {priorityTasks.length === 0 ? (
            <p className="py-6 text-center text-sm text-[#737987]">
              No active priority tasks right now.
            </p>
          ) : (
            <ul className="space-y-3">
              {priorityTasks.map((task) => (
                <li
                  key={task._id}
                  className="rounded-xl border border-[#E7E9F0] bg-[#F7F8FC]/60 p-3"
                >
                  <div className="flex items-start justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => setSelectedTask(task)}
                      className="truncate text-left text-sm font-semibold text-[#171923] hover:text-[#6257E8]"
                    >
                      {task.title}
                    </button>
                    <PriorityBadge priority={task.priority} />
                  </div>
                  <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-xs text-[#737987]">
                    <StatusBadge status={task.status} />
                    <span>
                      {task.assignedTo?.name || 'Unassigned'} &middot;{' '}
                      {formatDate(task.dueDate, 'No due date')}
                    </span>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>

        {/* Recent Activity */}
        <section className="rounded-2xl border border-[#E7E9F0] bg-white p-6 shadow-2xs">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-base font-semibold text-[#171923]">
              Recent Activity
            </h2>
            <Activity className="h-4 w-4 text-[#6257E8]" aria-hidden="true" />
          </div>

          {activities.length === 0 ? (
            <p className="py-6 text-center text-sm text-[#737987]">
              No workspace activity recorded yet.
            </p>
          ) : (
            <ul className="space-y-3">
              {activities.map((item) => (
                <li
                  key={item._id}
                  className="flex items-start gap-3 rounded-xl border border-[#E7E9F0] bg-[#F7F8FC]/60 p-3 text-xs"
                >
                  <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-[#6257E8]" />
                  <div className="min-w-0 flex-1">
                    <p className="text-[#171923]">
                      <span className="font-semibold">
                        {item.user?.name || 'Member'}
                      </span>{' '}
                      {formatActivityAction(item)}{' '}
                      <span className="font-medium text-[#6257E8]">
                        {item.task?.title || item.project?.name || ''}
                      </span>
                    </p>
                    <p className="mt-1 text-[11px] text-[#737987]">
                      {formatRelativeTime(item.createdAt)}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      {createOpen ? (
        <TaskModal
          key="dashboard-create-task"
          isOpen={createOpen}
          onClose={() => setCreateOpen(false)}
          onSubmit={handleCreateTask}
          projects={projects}
        />
      ) : null}

      {editingTask ? (
        <TaskModal
          key={`dashboard-edit-${editingTask._id}`}
          isOpen={Boolean(editingTask)}
          onClose={() => setEditingTask(null)}
          onSubmit={handleEditTask}
          projects={projects}
          task={editingTask}
        />
      ) : null}

      <TaskDetailModal
        isOpen={Boolean(selectedTask)}
        onClose={() => setSelectedTask(null)}
        task={selectedTask}
        onTaskUpdated={(updated) => {
          setSelectedTask(updated);
          loadDashboardData();
        }}
        onEditRequest={(task) => setEditingTask(task)}
      />
    </div>
  );
}

export default DashboardPage;
