import {
  ArrowLeft,
  Calendar,
  Edit2,
  Loader2,
  Plus,
  Trash2,
  UserPlus,
  Users,
} from 'lucide-react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import AlertBanner from '../components/common/AlertBanner';
import Button from '../components/common/Button';
import ConfirmDialog from '../components/common/ConfirmDialog';
import EmptyState from '../components/common/EmptyState';
import LoadingSpinner from '../components/common/LoadingSpinner';
import StatusBadge from '../components/common/StatusBadge';
import ProjectModal from '../components/projects/ProjectModal';
import TaskCard from '../components/tasks/TaskCard';
import TaskDetailModal from '../components/tasks/TaskDetailModal';
import TaskModal from '../components/tasks/TaskModal';
import { useAuth } from '../hooks/useAuth';
import {
  addProjectMember,
  deleteProject,
  getProjectById,
  updateProject,
} from '../services/projectService';
import {
  createTask,
  deleteTask,
  getProjectTasks,
  updateTask,
  updateTaskStatus,
} from '../services/taskService';
import { formatDate, getInitials } from '../utils/formatters';

/**
 * Project Details page displaying project overview, team members, and project-specific tasks.
 */
function ProjectDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, showNotification } = useAuth();

  const [project, setProject] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [memberEmail, setMemberEmail] = useState('');
  const [addingMember, setAddingMember] = useState(false);

  const [editProjectOpen, setEditProjectOpen] = useState(false);
  const [deleteProjectOpen, setDeleteProjectOpen] = useState(false);
  const [isDeletingProject, setIsDeletingProject] = useState(false);

  const [createTaskOpen, setCreateTaskOpen] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [viewingTask, setViewingTask] = useState(null);
  const [deletingTask, setDeletingTask] = useState(null);
  const [isDeletingTask, setIsDeletingTask] = useState(false);

  const loadProjectDetails = useCallback(async () => {
    try {
      const [projData, taskData] = await Promise.all([
        getProjectById(id),
        getProjectTasks(id, { limit: 100 }),
      ]);
      setProject(projData);
      setTasks(taskData.tasks || []);
      setError('');
    } catch (err) {
      setError(
        err?.response?.data?.message || 'Unable to load project details.'
      );
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    let active = true;
    Promise.all([getProjectById(id), getProjectTasks(id, { limit: 100 })])
      .then(([projData, taskData]) => {
        if (!active) return;
        setProject(projData);
        setTasks(taskData.tasks || []);
        setError('');
      })
      .catch((err) => {
        if (!active) return;
        setError(
          err?.response?.data?.message || 'Unable to load project details.'
        );
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [id]);

  const isOwner = useMemo(() => {
    if (!project || !user) return false;
    const ownerId = project.owner?._id || project.owner;
    return ownerId === user.id;
  }, [project, user]);

  const progressStats = useMemo(() => {
    const total = tasks.length;
    const completed = tasks.filter((t) => t.status === 'completed').length;
    const percent = total > 0 ? Math.round((completed / total) * 100) : 0;
    return { total, completed, percent };
  }, [tasks]);

  const handleAddMember = async (event) => {
    event.preventDefault();
    const trimmed = memberEmail.trim().toLowerCase();
    if (!trimmed) return;

    setAddingMember(true);
    try {
      const res = await addProjectMember(project._id, { email: trimmed });
      setProject(res.data.project);
      setMemberEmail('');
      showNotification('success', res.message || 'Member added to project.');
    } catch (err) {
      showNotification(
        'error',
        err?.response?.data?.message || 'Failed to add member.'
      );
    } finally {
      setAddingMember(false);
    }
  };

  const handleUpdateProject = async (payload) => {
    const res = await updateProject(project._id, payload);
    setProject(res.data.project);
    showNotification('success', res.message || 'Project updated successfully.');
  };

  const handleDeleteProject = async () => {
    setIsDeletingProject(true);
    try {
      const res = await deleteProject(project._id);
      showNotification('success', res.message || 'Project deleted successfully.');
      navigate('/projects', { replace: true });
    } catch (err) {
      showNotification(
        'error',
        err?.response?.data?.message || 'Failed to delete project.'
      );
      setIsDeletingProject(false);
    }
  };

  const handleCreateTask = async (payload) => {
    const res = await createTask(payload);
    showNotification('success', res.message || 'Task created successfully.');
    await loadProjectDetails();
  };

  const handleUpdateTask = async (payload) => {
    const res = await updateTask(editingTask._id, payload);
    showNotification('success', res.message || 'Task updated successfully.');
    setEditingTask(null);
    await loadProjectDetails();
  };

  const handleTaskStatusChange = async (task, nextStatus) => {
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

  const handleDeleteTask = async () => {
    if (!deletingTask) return;
    setIsDeletingTask(true);
    try {
      const res = await deleteTask(deletingTask._id);
      showNotification('success', res.message || 'Task deleted successfully.');
      setDeletingTask(null);
      await loadProjectDetails();
    } catch (err) {
      showNotification(
        'error',
        err?.response?.data?.message || 'Failed to delete task.'
      );
    } finally {
      setIsDeletingTask(false);
    }
  };

  if (loading) {
    return <LoadingSpinner label="Loading project..." fullHeight />;
  }

  if (error || !project) {
    return (
      <div className="space-y-4">
        <Button to="/projects" variant="secondary" size="sm">
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Back to Projects
        </Button>
        <AlertBanner variant="error" message={error || 'Project not found.'} />
      </div>
    );
  }

  const allParticipants = [project.owner, ...(project.members || [])].filter(Boolean);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <Link
          to="/projects"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-[#737987] hover:text-[#171923]"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Back to Projects
        </Link>

        {isOwner ? (
          <div className="flex items-center gap-2">
            <Button
              variant="secondary"
              size="sm"
              onClick={() => setEditProjectOpen(true)}
            >
              <Edit2 className="h-4 w-4" aria-hidden="true" />
              Edit Project
            </Button>
            <Button
              variant="danger"
              size="sm"
              onClick={() => setDeleteProjectOpen(true)}
            >
              <Trash2 className="h-4 w-4" aria-hidden="true" />
              Delete
            </Button>
          </div>
        ) : null}
      </div>

      {/* Project Summary Card */}
      <section className="rounded-2xl border border-[#E7E9F0] bg-white p-6 shadow-2xs">
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-start">
          <div>
            <div className="flex flex-wrap items-center gap-2.5">
              <h1 className="text-2xl font-bold tracking-tight text-[#171923]">
                {project.name}
              </h1>
              <StatusBadge status={project.status} />
            </div>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[#737987]">
              {project.description || 'No description provided for this project.'}
            </p>
          </div>

          <div className="flex flex-wrap gap-4 text-xs text-[#737987]">
            <div className="rounded-xl border border-[#E7E9F0] bg-[#F7F8FC] px-3.5 py-2.5">
              <span className="block text-[11px]">Start Date</span>
              <span className="mt-0.5 inline-flex items-center gap-1 font-semibold text-[#171923]">
                <Calendar className="h-3.5 w-3.5 text-[#6257E8]" aria-hidden="true" />
                {formatDate(project.startDate, 'Not set')}
              </span>
            </div>
            <div className="rounded-xl border border-[#E7E9F0] bg-[#F7F8FC] px-3.5 py-2.5">
              <span className="block text-[11px]">Deadline</span>
              <span className="mt-0.5 inline-flex items-center gap-1 font-semibold text-[#171923]">
                <Calendar className="h-3.5 w-3.5 text-[#6257E8]" aria-hidden="true" />
                {formatDate(project.deadline, 'Not set')}
              </span>
            </div>
          </div>
        </div>

        <div className="mt-6">
          <div className="flex items-center justify-between text-xs font-medium">
            <span className="text-[#737987]">
              Completion ({progressStats.completed} of {progressStats.total} tasks)
            </span>
            <span className="text-[#171923]">{progressStats.percent}%</span>
          </div>
          <div className="mt-2 h-2.5 overflow-hidden rounded-full bg-[#F7F8FC]">
            <div
              className="h-full rounded-full bg-[#6257E8] transition-all"
              style={{ width: `${progressStats.percent}%` }}
            />
          </div>
        </div>
      </section>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Project Tasks */}
        <section className="space-y-4 lg:col-span-2">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-[#171923]">
              Project Tasks ({tasks.length})
            </h2>
            <Button
              variant="primary"
              size="sm"
              onClick={() => setCreateTaskOpen(true)}
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              Add Task
            </Button>
          </div>

          {tasks.length === 0 ? (
            <EmptyState
              icon={Plus}
              title="No tasks in this project"
              description="Add the first task to start tracking progress."
              action={
                <Button
                  variant="primary"
                  size="sm"
                  onClick={() => setCreateTaskOpen(true)}
                >
                  Create Task
                </Button>
              }
            />
          ) : (
            <div className="space-y-3">
              {tasks.map((task) => {
                const creatorId = task.createdBy?._id || task.createdBy;
                return (
                  <TaskCard
                    key={task._id}
                    task={task}
                    onView={setViewingTask}
                    onEdit={setEditingTask}
                    onDelete={setDeletingTask}
                    onStatusChange={handleTaskStatusChange}
                    canDelete={isOwner || creatorId === user?.id}
                  />
                );
              })}
            </div>
          )}
        </section>

        {/* Members panel */}
        <section className="h-fit rounded-2xl border border-[#E7E9F0] bg-white p-6 shadow-2xs">
          <div className="flex items-center gap-2">
            <Users className="h-4 w-4 text-[#6257E8]" aria-hidden="true" />
            <h2 className="text-base font-semibold text-[#171923]">
              Team Members ({allParticipants.length})
            </h2>
          </div>

          <ul className="mt-4 space-y-3">
            {allParticipants.map((person, index) => (
              <li
                key={person._id || person.id}
                className="flex items-center justify-between gap-2 rounded-xl border border-[#E7E9F0] bg-[#F7F8FC]/60 px-3 py-2.5"
              >
                <div className="flex min-w-0 items-center gap-2.5">
                  <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#6257E8]/12 text-xs font-semibold text-[#6257E8]">
                    {getInitials(person.name)}
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-[#171923]">
                      {person.name}
                    </p>
                    <p className="truncate text-xs text-[#737987]">
                      {person.email}
                    </p>
                  </div>
                </div>
                <span className="shrink-0 rounded-md bg-white px-2 py-0.5 text-[11px] font-medium text-[#737987] border border-[#E7E9F0]">
                  {index === 0 ? 'Owner' : 'Member'}
                </span>
              </li>
            ))}
          </ul>

          {isOwner ? (
            <form onSubmit={handleAddMember} className="mt-5 border-t border-[#E7E9F0] pt-4">
              <label
                htmlFor="add-member-email"
                className="mb-1.5 block text-xs font-semibold text-[#171923]"
              >
                Add Member by Email
              </label>
              <div className="flex gap-2">
                <input
                  id="add-member-email"
                  type="email"
                  value={memberEmail}
                  onChange={(e) => setMemberEmail(e.target.value)}
                  placeholder="teammate@example.com"
                  disabled={addingMember}
                  required
                  className="min-w-0 flex-1 rounded-xl border border-[#E7E9F0] bg-white px-3 py-2 text-sm text-[#171923] placeholder:text-[#737987]/80 focus:border-[#6257E8] focus:outline-none"
                />
                <Button
                  type="submit"
                  variant="primary"
                  size="sm"
                  disabled={addingMember}
                >
                  {addingMember ? (
                    <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  ) : (
                    <UserPlus className="h-4 w-4" aria-hidden="true" />
                  )}
                </Button>
              </div>
            </form>
          ) : null}
        </section>
      </div>

      {editProjectOpen ? (
        <ProjectModal
          key={`proj-detail-edit-${project._id}`}
          isOpen={editProjectOpen}
          onClose={() => setEditProjectOpen(false)}
          onSubmit={handleUpdateProject}
          project={project}
        />
      ) : null}

      <ConfirmDialog
        isOpen={deleteProjectOpen}
        onClose={() => setDeleteProjectOpen(false)}
        onConfirm={handleDeleteProject}
        title="Delete Project"
        message={`Deleting "${project.name}" will permanently delete all tasks and comments in this project.`}
        isConfirming={isDeletingProject}
      />

      {createTaskOpen ? (
        <TaskModal
          key="proj-detail-create-task"
          isOpen={createTaskOpen}
          onClose={() => setCreateTaskOpen(false)}
          onSubmit={handleCreateTask}
          projects={[project]}
          defaultProjectId={project._id}
        />
      ) : null}

      {editingTask ? (
        <TaskModal
          key={`proj-detail-edit-task-${editingTask._id}`}
          isOpen={Boolean(editingTask)}
          onClose={() => setEditingTask(null)}
          onSubmit={handleUpdateTask}
          projects={[project]}
          task={editingTask}
        />
      ) : null}

      <TaskDetailModal
        isOpen={Boolean(viewingTask)}
        onClose={() => setViewingTask(null)}
        task={viewingTask}
        onTaskUpdated={(updated) => {
          setViewingTask(updated);
          loadProjectDetails();
        }}
        onEditRequest={setEditingTask}
      />

      <ConfirmDialog
        isOpen={Boolean(deletingTask)}
        onClose={() => setDeletingTask(null)}
        onConfirm={handleDeleteTask}
        title="Delete Task"
        message={`Are you sure you want to delete "${deletingTask?.title}"?`}
        isConfirming={isDeletingTask}
      />
    </div>
  );
}

export default ProjectDetailsPage;
