import { CheckSquare, Plus } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import AlertBanner from '../components/common/AlertBanner';
import Button from '../components/common/Button';
import ConfirmDialog from '../components/common/ConfirmDialog';
import EmptyState from '../components/common/EmptyState';
import LoadingSpinner from '../components/common/LoadingSpinner';
import SearchBar from '../components/common/SearchBar';
import TaskCard from '../components/tasks/TaskCard';
import TaskDetailModal from '../components/tasks/TaskDetailModal';
import TaskModal from '../components/tasks/TaskModal';
import { useAuth } from '../hooks/useAuth';
import { getProjects } from '../services/projectService';
import {
  createTask,
  deleteTask,
  getTasks,
  updateTask,
  updateTaskStatus,
} from '../services/taskService';

/**
 * Full Task Management page with filtering, sorting, pagination, CRUD modals, and comments.
 */
function TasksPage() {
  const { user, showNotification } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();

  const search = searchParams.get('search') || '';
  const [statusFilter, setStatusFilter] = useState('');
  const [priorityFilter, setPriorityFilter] = useState('');
  const [projectFilter, setProjectFilter] = useState('');
  const [sortBy, setSortBy] = useState('createdAt');
  const [order, setOrder] = useState('desc');
  const [page, setPage] = useState(1);

  const [tasks, setTasks] = useState([]);
  const [pagination, setPagination] = useState({
    total: 0,
    page: 1,
    totalPages: 1,
    hasNextPage: false,
    hasPrevPage: false,
  });
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [createOpen, setCreateOpen] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [viewingTask, setViewingTask] = useState(null);
  const [deletingTask, setDeletingTask] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const loadTasks = useCallback(async () => {
    try {
      const params = {
        page,
        limit: 10,
        sortBy,
        order,
      };
      if (search.trim()) params.search = search.trim();
      if (statusFilter) params.status = statusFilter;
      if (priorityFilter) params.priority = priorityFilter;
      if (projectFilter) params.project = projectFilter;

      const data = await getTasks(params);
      setTasks(data.tasks || []);
      setPagination(
        data.pagination || {
          total: 0,
          page: 1,
          totalPages: 1,
          hasNextPage: false,
          hasPrevPage: false,
        }
      );
      setError('');
    } catch (err) {
      setError(err?.response?.data?.message || 'Failed to load tasks.');
    } finally {
      setLoading(false);
    }
  }, [page, sortBy, order, search, statusFilter, priorityFilter, projectFilter]);

  useEffect(() => {
    let active = true;
    getProjects({ limit: 100 })
      .then((data) => {
        if (active) setProjects(data.projects || []);
      })
      .catch(() => {});

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      loadTasks();
    }, 180);
    return () => clearTimeout(timer);
  }, [loadTasks]);

  const canDeleteTask = (task) => {
    const userId = user?.id;
    const creatorId = task.createdBy?._id || task.createdBy;
    const projectOwnerId = task.project?.owner?._id || task.project?.owner;
    return creatorId === userId || projectOwnerId === userId;
  };

  const handleCreateTask = async (payload) => {
    const res = await createTask(payload);
    showNotification('success', res.message || 'Task created successfully.');
    setPage(1);
    await loadTasks();
  };

  const handleUpdateTask = async (payload) => {
    const res = await updateTask(editingTask._id, payload);
    showNotification('success', res.message || 'Task updated successfully.');
    setEditingTask(null);
    await loadTasks();
  };

  const handleStatusChange = async (task, nextStatus) => {
    try {
      const res = await updateTaskStatus(task._id, nextStatus);
      setTasks((prev) =>
        prev.map((item) => (item._id === task._id ? res.data.task : item))
      );
      showNotification('success', res.message || 'Task status updated.');
    } catch (err) {
      showNotification(
        'error',
        err?.response?.data?.message || 'Failed to update task status.'
      );
    }
  };

  const handleDeleteConfirm = async () => {
    if (!deletingTask) return;
    setIsDeleting(true);
    try {
      const res = await deleteTask(deletingTask._id);
      showNotification('success', res.message || 'Task deleted successfully.');
      setDeletingTask(null);
      await loadTasks();
    } catch (err) {
      showNotification(
        'error',
        err?.response?.data?.message || 'Failed to delete task.'
      );
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#171923]">
            My Tasks
          </h1>
          <p className="mt-1 text-sm text-[#737987]">
            Filter, sort, inspect details, and track progress across all project tasks.
          </p>
        </div>

        <Button
          variant="primary"
          size="sm"
          onClick={() => {
            if (projects.length === 0) {
              showNotification('error', 'Create a project first before adding tasks.');
              return;
            }
            setCreateOpen(true);
          }}
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          New Task
        </Button>
      </div>

      {/* Filters toolbar */}
      <div className="grid gap-3 rounded-2xl border border-[#E7E9F0] bg-white p-4 shadow-2xs sm:grid-cols-2 lg:grid-cols-6">
        <SearchBar
          value={search}
          onChange={(val) => {
            const next = new URLSearchParams(searchParams);
            if (val) {
              next.set('search', val);
            } else {
              next.delete('search');
            }
            setSearchParams(next, { replace: true });
            setPage(1);
          }}
          placeholder="Search task title..."
          ariaLabel="Search tasks"
          className="lg:col-span-2"
        />

        <select
          aria-label="Filter by project"
          value={projectFilter}
          onChange={(e) => {
            setProjectFilter(e.target.value);
            setPage(1);
          }}
          className="rounded-xl border border-[#E7E9F0] bg-white px-3 py-2 text-sm text-[#171923] focus:border-[#6257E8] focus:outline-none"
        >
          <option value="">All Projects</option>
          {projects.map((p) => (
            <option key={p._id} value={p._id}>
              {p.name}
            </option>
          ))}
        </select>

        <select
          aria-label="Filter by status"
          value={statusFilter}
          onChange={(e) => {
            setStatusFilter(e.target.value);
            setPage(1);
          }}
          className="rounded-xl border border-[#E7E9F0] bg-white px-3 py-2 text-sm text-[#171923] focus:border-[#6257E8] focus:outline-none"
        >
          <option value="">All Statuses</option>
          <option value="todo">To Do</option>
          <option value="in-progress">In Progress</option>
          <option value="completed">Completed</option>
        </select>

        <select
          aria-label="Filter by priority"
          value={priorityFilter}
          onChange={(e) => {
            setPriorityFilter(e.target.value);
            setPage(1);
          }}
          className="rounded-xl border border-[#E7E9F0] bg-white px-3 py-2 text-sm text-[#171923] focus:border-[#6257E8] focus:outline-none"
        >
          <option value="">All Priorities</option>
          <option value="urgent">Urgent</option>
          <option value="high">High</option>
          <option value="medium">Medium</option>
          <option value="low">Low</option>
        </select>

        <select
          aria-label="Sort tasks"
          value={`${sortBy}:${order}`}
          onChange={(e) => {
            const [nextSort, nextOrder] = e.target.value.split(':');
            setSortBy(nextSort);
            setOrder(nextOrder);
            setPage(1);
          }}
          className="rounded-xl border border-[#E7E9F0] bg-white px-3 py-2 text-sm text-[#171923] focus:border-[#6257E8] focus:outline-none"
        >
          <option value="createdAt:desc">Newest First</option>
          <option value="createdAt:asc">Oldest First</option>
          <option value="dueDate:asc">Due Date (Soonest)</option>
          <option value="dueDate:desc">Due Date (Latest)</option>
        </select>
      </div>

      <AlertBanner variant="error" message={error} />

      {loading ? (
        <LoadingSpinner label="Loading tasks..." />
      ) : tasks.length === 0 ? (
        <EmptyState
          icon={CheckSquare}
          title="No tasks found"
          description={
            projects.length === 0
              ? 'Create a project first, then add tasks to track your work.'
              : 'Try adjusting your search or filter criteria, or create a new task.'
          }
          action={
            projects.length > 0 ? (
              <Button variant="primary" size="sm" onClick={() => setCreateOpen(true)}>
                <Plus className="h-4 w-4" aria-hidden="true" />
                Create Task
              </Button>
            ) : (
              <Button to="/projects" variant="primary" size="sm">
                Go to Projects
              </Button>
            )
          }
        />
      ) : (
        <div className="space-y-3">
          {tasks.map((task) => (
            <TaskCard
              key={task._id}
              task={task}
              onView={setViewingTask}
              onEdit={setEditingTask}
              onDelete={setDeletingTask}
              onStatusChange={handleStatusChange}
              canDelete={canDeleteTask(task)}
            />
          ))}
        </div>
      )}

      {/* Pagination */}
      {pagination.totalPages > 1 ? (
        <div className="flex items-center justify-between rounded-2xl border border-[#E7E9F0] bg-white px-4 py-3 text-sm">
          <span className="text-[#737987]">
            Page <strong className="text-[#171923]">{pagination.page}</strong> of{' '}
            <strong className="text-[#171923]">{pagination.totalPages}</strong> ({pagination.total} tasks)
          </span>
          <div className="flex gap-2">
            <Button
              variant="secondary"
              size="sm"
              disabled={!pagination.hasPrevPage}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
            >
              Previous
            </Button>
            <Button
              variant="secondary"
              size="sm"
              disabled={!pagination.hasNextPage}
              onClick={() => setPage((p) => p + 1)}
            >
              Next
            </Button>
          </div>
        </div>
      ) : null}

      {createOpen ? (
        <TaskModal
          key="tasks-create"
          isOpen={createOpen}
          onClose={() => setCreateOpen(false)}
          onSubmit={handleCreateTask}
          projects={projects}
        />
      ) : null}

      {editingTask ? (
        <TaskModal
          key={`tasks-edit-${editingTask._id}`}
          isOpen={Boolean(editingTask)}
          onClose={() => setEditingTask(null)}
          onSubmit={handleUpdateTask}
          projects={projects}
          task={editingTask}
        />
      ) : null}

      <TaskDetailModal
        isOpen={Boolean(viewingTask)}
        onClose={() => setViewingTask(null)}
        task={viewingTask}
        onTaskUpdated={(updated) => {
          setViewingTask(updated);
          loadTasks();
        }}
        onEditRequest={setEditingTask}
      />

      <ConfirmDialog
        isOpen={Boolean(deletingTask)}
        onClose={() => setDeletingTask(null)}
        onConfirm={handleDeleteConfirm}
        title="Delete Task"
        message={`Are you sure you want to delete "${deletingTask?.title}"? All comments on this task will also be removed.`}
        isConfirming={isDeleting}
      />
    </div>
  );
}

export default TasksPage;
