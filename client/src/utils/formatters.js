/**
 * Formats an ISO date string into a concise readable label.
 */
export const formatDate = (value, fallback = 'No date') => {
  if (!value) return fallback;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return fallback;
  return date.toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
};

/**
 * Formats an ISO date string for HTML <input type="date"> values (YYYY-MM-DD).
 */
export const toDateInputValue = (value) => {
  if (!value) return '';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  return date.toISOString().slice(0, 10);
};

/**
 * Formats a timestamp into a human-friendly relative string.
 */
export const formatRelativeTime = (value) => {
  if (!value) return '';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';

  const diffSeconds = Math.floor((Date.now() - date.getTime()) / 1000);
  if (diffSeconds < 60) return 'Just now';
  const diffMinutes = Math.floor(diffSeconds / 60);
  if (diffMinutes < 60) return `${diffMinutes}m ago`;
  const diffHours = Math.floor(diffMinutes / 60);
  if (diffHours < 24) return `${diffHours}h ago`;
  const diffDays = Math.floor(diffHours / 24);
  if (diffDays < 7) return `${diffDays}d ago`;
  return formatDate(value);
};

/**
 * Checks whether a task is overdue (not completed and dueDate strictly before today).
 */
export const isTaskOverdue = (task) => {
  if (!task?.dueDate || task.status === 'completed') return false;
  const due = new Date(task.dueDate);
  if (Number.isNaN(due.getTime())) return false;
  const startOfToday = new Date();
  startOfToday.setHours(0, 0, 0, 0);
  return due < startOfToday;
};

/**
 * Returns initials from a full name.
 */
export const getInitials = (name = '') => {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'U';
  if (parts.length === 1) return parts[0].charAt(0).toUpperCase();
  return `${parts[0].charAt(0)}${parts[parts.length - 1].charAt(0)}`.toUpperCase();
};

/**
 * Maps ActivityLog action keys to readable phrases.
 */
export const formatActivityAction = (activity) => {
  const map = {
    project_created: 'created project',
    project_updated: 'updated project',
    project_member_added: 'added a member to',
    task_created: 'created task',
    task_updated: 'updated task',
    task_assigned: 'assigned task',
    task_status_changed: 'changed status on',
    task_completed: 'completed task',
    task_priority_changed: 'changed priority on',
    comment_added: 'commented on',
  };
  return map[activity?.action] || activity?.action?.replaceAll('_', ' ') || 'updated';
};

/**
 * Builds 7-day task creation and completion trend series from backend task timestamps.
 */
export const buildWeeklyTrendData = (tasks = []) => {
  const days = [];
  for (let offset = 6; offset >= 0; offset -= 1) {
    const date = new Date();
    date.setHours(0, 0, 0, 0);
    date.setDate(date.getDate() - offset);
    const key = date.toISOString().slice(0, 10);
    const label = date.toLocaleDateString(undefined, { weekday: 'short' });

    days.push({
      day: label,
      completed: tasks.filter(
        (t) =>
          t.completedAt && new Date(t.completedAt).toISOString().slice(0, 10) === key
      ).length,
      created: tasks.filter(
        (t) =>
          t.createdAt && new Date(t.createdAt).toISOString().slice(0, 10) === key
      ).length,
    });
  }
  return days;
};

/**
 * Exports an array of tasks to a downloadable CSV file.
 */
export const exportTasksToCsv = (tasks = [], filename = 'taskpilot-tasks.csv') => {
  const escapeCsv = (cell) => {
    const str = String(cell ?? '');
    return `"${str.replaceAll('"', '""')}"`;
  };

  const headers = [
    'Title',
    'Project',
    'Status',
    'Priority',
    'Due Date',
    'Assigned To',
    'Estimated Hours',
  ];

  const rows = tasks.map((t) => [
    t.title,
    t.project?.name || '',
    t.status,
    t.priority,
    t.dueDate ? formatDate(t.dueDate) : '',
    t.assignedTo?.name || 'Unassigned',
    t.estimatedHours ?? 0,
  ]);

  const csvContent = [headers, ...rows]
    .map((row) => row.map(escapeCsv).join(','))
    .join('\n');

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
};
