import { Plus } from 'lucide-react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import AlertBanner from '../components/common/AlertBanner';
import Button from '../components/common/Button';
import LoadingSpinner from '../components/common/LoadingSpinner';
import KanbanColumn from '../components/tasks/KanbanColumn';
import TaskDetailModal from '../components/tasks/TaskDetailModal';
import TaskModal from '../components/tasks/TaskModal';
import { useAuth } from '../hooks/useAuth';
import { getProjects } from '../services/projectService';
import {
  createTask,
  getTasks,
  updateTask,
  updateTaskStatus,
} from '../services/taskService';

const COLUMNS = [
  { key: 'todo', title: 'To Do', accentColor: '#737987' },
  { key: 'in-progress', title: 'In Progress', accentColor: '#6257E8' },
  { key: 'completed', title: 'Completed', accentColor: '#16A36A' },
];

/**
 * Interactive drag-and-drop Kanban Board backed by PATCH /api/tasks/:id/status.
 */
function KanbanPage() {
  const { showNotification } = useAuth();

  const [tasks, setTasks] = useState([]);
  const [projects, setProjects] = useState([]);
  const [selectedProjectId, setSelectedProjectId] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [updatingTaskId, setUpdatingTaskId] = useState(null);

  const [createDefaults, setCreateDefaults] = useState(null);
  const [viewingTask, setViewingTask] = useState(null);
  const [editingTask, setEditingTask] = useState(null);

  const loadBoard = useCallback(async () => {
    try {
      const taskParams = { limit: 100 };
      if (selectedProjectId) taskParams.project = selectedProjectId;

      const [tasksRes, projectsRes] = await Promise.all([
        getTasks(taskParams),
        getProjects({ limit: 100 }),
      ]);
      setTasks(tasksRes.tasks || []);
      setProjects(projectsRes.projects || []);
      setError('');
    } catch (err) {
      setError(err?.response?.data?.message || 'Failed to load Kanban board.');
    } finally {
      setLoading(false);
    }
  }, [selectedProjectId]);

  useEffect(() => {
    let active = true;
    const taskParams = { limit: 100 };
    if (selectedProjectId) taskParams.project = selectedProjectId;

    Promise.all([getTasks(taskParams), getProjects({ limit: 100 })])
      .then(([tasksRes, projectsRes]) => {
        if (!active) return;
        setTasks(tasksRes.tasks || []);
        setProjects(projectsRes.projects || []);
        setError('');
      })
      .catch((err) => {
        if (!active) return;
        setError(err?.response?.data?.message || 'Failed to load Kanban board.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [selectedProjectId]);

  const tasksByColumn = useMemo(() => {
    const grouped = { todo: [], 'in-progress': [], completed: [] };
    for (const task of tasks) {
      if (grouped[task.status]) {
        grouped[task.status].push(task);
      }
    }
    return grouped;
  }, [tasks]);

  const handleMoveStatus = async (taskId, targetStatus) => {
    const existingTask = tasks.find((t) => t._id === taskId);
    if (!existingTask || existingTask.status === targetStatus) {
      return;
    }

    const previousTasks = tasks;
    setError('');
    setUpdatingTaskId(taskId);
    setTasks((prev) =>
      prev.map((t) => (t._id === taskId ? { ...t, status: targetStatus } : t))
    );

    try {
      const res = await updateTaskStatus(taskId, targetStatus);
      setTasks((prev) =>
        prev.map((t) => (t._id === taskId ? res.data.task : t))
      );
      showNotification('success', res.message || 'Task moved.');
    } catch (err) {
      setTasks(previousTasks);
      const message =
        err?.response?.data?.message ||
        'Failed to update task status. Previous state restored.';
      setError(message);
      showNotification('error', message);
    } finally {
      setUpdatingTaskId(null);
    }
  };

  const handleCreateTask = async (payload) => {
    const res = await createTask(payload);
    showNotification('success', res.message || 'Task created successfully.');
    await loadBoard();
  };

  const handleEditTask = async (payload) => {
    const res = await updateTask(editingTask._id, payload);
    showNotification('success', res.message || 'Task updated successfully.');
    setEditingTask(null);
    await loadBoard();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#171923]">
            Kanban Board
          </h1>
          <p className="mt-1 text-sm text-[#737987]">
            Drag and drop tasks across stages to update workflow status in real time.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <select
            aria-label="Filter Kanban by project"
            value={selectedProjectId}
            onChange={(e) => setSelectedProjectId(e.target.value)}
            className="rounded-xl border border-[#E7E9F0] bg-white px-3.5 py-2 text-sm text-[#171923] focus:border-[#6257E8] focus:outline-none"
          >
            <option value="">All Projects</option>
            {projects.map((p) => (
              <option key={p._id} value={p._id}>
                {p.name}
              </option>
            ))}
          </select>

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
              setCreateDefaults({ status: 'todo' });
            }}
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            New Task
          </Button>
        </div>
      </div>

      <AlertBanner variant="error" message={error} />

      {loading ? (
        <LoadingSpinner label="Loading Kanban board..." />
      ) : (
        <div className="grid gap-5 lg:grid-cols-3">
          {COLUMNS.map((col) => (
            <KanbanColumn
              key={col.key}
              title={col.title}
              statusKey={col.key}
              accentColor={col.accentColor}
              tasks={tasksByColumn[col.key] || []}
              onDropTask={handleMoveStatus}
              onMoveStatus={handleMoveStatus}
              onSelectTask={setViewingTask}
              onQuickCreate={(statusKey) => {
                if (projects.length === 0) {
                  showNotification(
                    'error',
                    'Create a project first before adding tasks.'
                  );
                  return;
                }
                setCreateDefaults({ status: statusKey });
              }}
              updatingTaskId={updatingTaskId}
            />
          ))}
        </div>
      )}

      {createDefaults ? (
        <TaskModal
          key={`kanban-create-${createDefaults.status}`}
          isOpen={Boolean(createDefaults)}
          onClose={() => setCreateDefaults(null)}
          onSubmit={handleCreateTask}
          projects={projects}
          defaultProjectId={selectedProjectId}
          defaultStatus={createDefaults.status}
        />
      ) : null}

      {editingTask ? (
        <TaskModal
          key={`kanban-edit-${editingTask._id}`}
          isOpen={Boolean(editingTask)}
          onClose={() => setEditingTask(null)}
          onSubmit={handleEditTask}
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
          loadBoard();
        }}
        onEditRequest={setEditingTask}
      />
    </div>
  );
}

export default KanbanPage;
