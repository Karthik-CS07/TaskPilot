import {
  BarChart3,
  CheckCircle2,
  Clock,
  FolderKanban,
  ListTodo,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import AlertBanner from '../components/common/AlertBanner';
import EmptyState from '../components/common/EmptyState';
import LoadingSpinner from '../components/common/LoadingSpinner';
import StatCard from '../components/dashboard/StatCard';
import { getProjects } from '../services/projectService';
import { getTasks } from '../services/taskService';
import { buildWeeklyTrendData } from '../utils/formatters';

const STATUS_COLORS = {
  todo: '#737987',
  'in-progress': '#6257E8',
  completed: '#16A36A',
};

const PRIORITY_COLORS = {
  low: '#737987',
  medium: '#4776E6',
  high: '#E8A23A',
  urgent: '#E05252',
};

/**
 * Analytics page computing real charts and metrics strictly from backend projects and tasks.
 */
function AnalyticsPage() {
  const [tasks, setTasks] = useState([]);
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    Promise.all([getTasks({ limit: 100 }), getProjects({ limit: 100 })])
      .then(([tasksRes, projectsRes]) => {
        if (!active) return;
        setTasks(tasksRes.tasks || []);
        setProjects(projectsRes.projects || []);
        setError('');
      })
      .catch((err) => {
        if (!active) return;
        setError(err?.response?.data?.message || 'Failed to load analytics data.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const summary = useMemo(() => {
    const totalTasks = tasks.length;
    const completed = tasks.filter((t) => t.status === 'completed').length;
    const completionRate =
      totalTasks > 0 ? Math.round((completed / totalTasks) * 100) : 0;
    const totalEstimatedHours = tasks.reduce(
      (sum, t) => sum + (Number(t.estimatedHours) || 0),
      0
    );
    const activeProjects = projects.filter((p) => p.status === 'active').length;

    return {
      totalTasks,
      completionRate,
      totalEstimatedHours,
      activeProjects,
    };
  }, [tasks, projects]);

  const statusDistribution = useMemo(() => {
    const counts = { todo: 0, 'in-progress': 0, completed: 0 };
    for (const t of tasks) {
      if (counts[t.status] !== undefined) counts[t.status] += 1;
    }
    return [
      { name: 'To Do', key: 'todo', value: counts.todo },
      { name: 'In Progress', key: 'in-progress', value: counts['in-progress'] },
      { name: 'Completed', key: 'completed', value: counts.completed },
    ].filter((item) => item.value > 0);
  }, [tasks]);

  const priorityDistribution = useMemo(() => {
    const counts = { low: 0, medium: 0, high: 0, urgent: 0 };
    for (const t of tasks) {
      if (counts[t.priority] !== undefined) counts[t.priority] += 1;
    }
    return [
      { name: 'Low', key: 'low', count: counts.low },
      { name: 'Medium', key: 'medium', count: counts.medium },
      { name: 'High', key: 'high', count: counts.high },
      { name: 'Urgent', key: 'urgent', count: counts.urgent },
    ];
  }, [tasks]);

  const projectProgressData = useMemo(() => {
    return projects.slice(0, 8).map((project) => {
      const projectTasks = tasks.filter(
        (t) => (t.project?._id || t.project) === project._id
      );
      const completed = projectTasks.filter((t) => t.status === 'completed').length;
      const remaining = projectTasks.length - completed;
      return {
        name:
          project.name.length > 16
            ? `${project.name.slice(0, 15)}…`
            : project.name,
        completed,
        remaining,
      };
    });
  }, [projects, tasks]);

  const weeklyTrend = useMemo(() => buildWeeklyTrendData(tasks), [tasks]);

  if (loading) {
    return <LoadingSpinner label="Calculating workspace analytics..." fullHeight />;
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-[#171923]">
          Analytics
        </h1>
        <p className="mt-1 text-sm text-[#737987]">
          Real-time charts derived directly from your MongoDB tasks and projects.
        </p>
      </div>

      <AlertBanner variant="error" message={error} />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Total Tasks"
          value={summary.totalTasks}
          icon={ListTodo}
          accentColor="purple"
        />
        <StatCard
          label="Completion Rate"
          value={`${summary.completionRate}%`}
          icon={CheckCircle2}
          accentColor="green"
        />
        <StatCard
          label="Estimated Effort"
          value={`${summary.totalEstimatedHours}h`}
          icon={Clock}
          accentColor="blue"
        />
        <StatCard
          label="Active Projects"
          value={summary.activeProjects}
          icon={FolderKanban}
          accentColor="amber"
        />
      </div>

      {tasks.length === 0 && projects.length === 0 ? (
        <EmptyState
          icon={BarChart3}
          title="No analytics data yet"
          description="Create projects and tasks to see live completion rates, status breakdowns, and weekly trends."
        />
      ) : (
        <div className="grid gap-6 lg:grid-cols-2">
          {/* Status Distribution */}
          <section className="rounded-2xl border border-[#E7E9F0] bg-white p-6 shadow-2xs">
            <h2 className="text-base font-semibold text-[#171923]">
              Task Status Distribution
            </h2>
            <p className="text-xs text-[#737987]">
              Breakdown across To Do, In Progress, and Completed
            </p>
            <div className="mt-4 h-64 w-full">
              {statusDistribution.length === 0 ? (
                <div className="flex h-full items-center justify-center text-sm text-[#737987]">
                  No tasks available
                </div>
              ) : (
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={statusDistribution}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      innerRadius={55}
                      outerRadius={88}
                      paddingAngle={3}
                    >
                      {statusDistribution.map((entry) => (
                        <Cell
                          key={entry.key}
                          fill={STATUS_COLORS[entry.key] || '#6257E8'}
                        />
                      ))}
                    </Pie>
                    <Tooltip />
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              )}
            </div>
          </section>

          {/* Priority Distribution */}
          <section className="rounded-2xl border border-[#E7E9F0] bg-white p-6 shadow-2xs">
            <h2 className="text-base font-semibold text-[#171923]">
              Priority Distribution
            </h2>
            <p className="text-xs text-[#737987]">
              Task volume by urgency level
            </p>
            <div className="mt-4 h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={priorityDistribution}
                  margin={{ top: 10, right: 12, left: -16, bottom: 0 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#E7E9F0" />
                  <XAxis dataKey="name" tick={{ fill: '#737987', fontSize: 12 }} />
                  <YAxis
                    allowDecimals={false}
                    tick={{ fill: '#737987', fontSize: 12 }}
                  />
                  <Tooltip />
                  <Bar dataKey="count" name="Tasks" radius={[8, 8, 0, 0]}>
                    {priorityDistribution.map((entry) => (
                      <Cell
                        key={entry.key}
                        fill={PRIORITY_COLORS[entry.key] || '#6257E8'}
                      />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </section>

          {/* Project Progress */}
          <section className="rounded-2xl border border-[#E7E9F0] bg-white p-6 shadow-2xs">
            <h2 className="text-base font-semibold text-[#171923]">
              Project Progress Overview
            </h2>
            <p className="text-xs text-[#737987]">
              Completed vs. remaining tasks per project
            </p>
            <div className="mt-4 h-64 w-full">
              {projectProgressData.length === 0 ? (
                <div className="flex h-full items-center justify-center text-sm text-[#737987]">
                  No projects available
                </div>
              ) : (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={projectProgressData}
                    margin={{ top: 10, right: 12, left: -16, bottom: 0 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke="#E7E9F0" />
                    <XAxis dataKey="name" tick={{ fill: '#737987', fontSize: 12 }} />
                    <YAxis
                      allowDecimals={false}
                      tick={{ fill: '#737987', fontSize: 12 }}
                    />
                    <Tooltip />
                    <Legend />
                    <Bar
                      dataKey="completed"
                      name="Completed"
                      stackId="a"
                      fill="#6257E8"
                      radius={[0, 0, 0, 0]}
                    />
                    <Bar
                      dataKey="remaining"
                      name="Remaining"
                      stackId="a"
                      fill="#4776E6"
                      fillOpacity={0.35}
                      radius={[8, 8, 0, 0]}
                    />
                  </BarChart>
                </ResponsiveContainer>
              )}
            </div>
          </section>

          {/* Weekly Trend */}
          <section className="rounded-2xl border border-[#E7E9F0] bg-white p-6 shadow-2xs">
            <h2 className="text-base font-semibold text-[#171923]">
              Weekly Productivity Trend
            </h2>
            <p className="text-xs text-[#737987]">
              Daily task creation and completion over the last 7 days
            </p>
            <div className="mt-4 h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart
                  data={weeklyTrend}
                  margin={{ top: 10, right: 12, left: -16, bottom: 0 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#E7E9F0" />
                  <XAxis dataKey="day" tick={{ fill: '#737987', fontSize: 12 }} />
                  <YAxis
                    allowDecimals={false}
                    tick={{ fill: '#737987', fontSize: 12 }}
                  />
                  <Tooltip />
                  <Legend />
                  <Area
                    type="monotone"
                    dataKey="created"
                    name="Created"
                    stroke="#4776E6"
                    fill="#4776E6"
                    fillOpacity={0.14}
                    strokeWidth={2}
                  />
                  <Area
                    type="monotone"
                    dataKey="completed"
                    name="Completed"
                    stroke="#6257E8"
                    fill="#6257E8"
                    fillOpacity={0.2}
                    strokeWidth={2}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </section>
        </div>
      )}
    </div>
  );
}

export default AnalyticsPage;
