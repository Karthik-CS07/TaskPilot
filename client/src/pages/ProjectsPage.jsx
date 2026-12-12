import { FolderKanban, Plus } from 'lucide-react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import AlertBanner from '../components/common/AlertBanner';
import Button from '../components/common/Button';
import ConfirmDialog from '../components/common/ConfirmDialog';
import EmptyState from '../components/common/EmptyState';
import LoadingSpinner from '../components/common/LoadingSpinner';
import SearchBar from '../components/common/SearchBar';
import ProjectCard from '../components/projects/ProjectCard';
import ProjectModal from '../components/projects/ProjectModal';
import { useAuth } from '../hooks/useAuth';
import {
  createProject,
  deleteProject,
  getProjects,
  updateProject,
} from '../services/projectService';
import { getTasks } from '../services/taskService';

/**
 * Projects overview page with creation, editing, deletion, search, and progress metrics.
 */
function ProjectsPage() {
  const { user, showNotification } = useAuth();

  const [projects, setProjects] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [createOpen, setCreateOpen] = useState(false);
  const [editingProject, setEditingProject] = useState(null);
  const [deletingProject, setDeletingProject] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const params = { limit: 100 };
      if (search.trim()) params.search = search.trim();
      if (statusFilter) params.status = statusFilter;

      const [projRes, tasksRes] = await Promise.all([
        getProjects(params),
        getTasks({ limit: 100 }),
      ]);
      setProjects(projRes.projects || []);
      setTasks(tasksRes.tasks || []);
    } catch (err) {
      setError(err?.response?.data?.message || 'Failed to load projects.');
    } finally {
      setLoading(false);
    }
  }, [search, statusFilter]);

  useEffect(() => {
    const timer = setTimeout(() => {
      loadData();
    }, 180);
    return () => clearTimeout(timer);
  }, [loadData]);

  const taskStatsByProject = useMemo(() => {
    const map = {};
    for (const task of tasks) {
      const pid = task.project?._id || task.project;
      if (!pid) continue;
      if (!map[pid]) map[pid] = { total: 0, completed: 0 };
      map[pid].total += 1;
      if (task.status === 'completed') map[pid].completed += 1;
    }
    return map;
  }, [tasks]);

  const handleCreateProject = async (payload) => {
    const res = await createProject(payload);
    showNotification('success', res.message || 'Project created successfully.');
    await loadData();
  };

  const handleUpdateProject = async (payload) => {
    const res = await updateProject(editingProject._id, payload);
    showNotification('success', res.message || 'Project updated successfully.');
    setEditingProject(null);
    await loadData();
  };

  const handleDeleteProject = async () => {
    if (!deletingProject) return;
    setIsDeleting(true);
    try {
      const res = await deleteProject(deletingProject._id);
      showNotification('success', res.message || 'Project deleted successfully.');
      setDeletingProject(null);
      await loadData();
    } catch (err) {
      showNotification(
        'error',
        err?.response?.data?.message || 'Failed to delete project.'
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
            Projects
          </h1>
          <p className="mt-1 text-sm text-[#737987]">
            Create workspaces, collaborate with teammates, and track project completion.
          </p>
        </div>

        <Button
          variant="primary"
          size="sm"
          onClick={() => setCreateOpen(true)}
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          New Project
        </Button>
      </div>

      {/* Filter bar */}
      <div className="flex flex-col gap-3 rounded-2xl border border-[#E7E9F0] bg-white p-4 shadow-2xs sm:flex-row">
        <SearchBar
          value={search}
          onChange={setSearch}
          placeholder="Search projects..."
          ariaLabel="Search projects"
          className="flex-1"
        />

        <select
          aria-label="Filter projects by status"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="rounded-xl border border-[#E7E9F0] bg-white px-3.5 py-2 text-sm text-[#171923] focus:border-[#6257E8] focus:outline-none sm:w-48"
        >
          <option value="">All Statuses</option>
          <option value="active">Active</option>
          <option value="completed">Completed</option>
          <option value="archived">Archived</option>
        </select>
      </div>

      <AlertBanner variant="error" message={error} />

      {loading ? (
        <LoadingSpinner label="Loading projects..." />
      ) : projects.length === 0 ? (
        <EmptyState
          icon={FolderKanban}
          title="No projects yet"
          description="Create your first project to start organizing tasks and collaborating."
          action={
            <Button
              variant="primary"
              size="sm"
              onClick={() => setCreateOpen(true)}
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              Create Project
            </Button>
          }
        />
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {projects.map((project) => {
            const ownerId = project.owner?._id || project.owner;
            const isOwner = ownerId === user?.id;
            return (
              <ProjectCard
                key={project._id}
                project={project}
                taskStats={taskStatsByProject[project._id] || { total: 0, completed: 0 }}
                isOwner={isOwner}
                onEdit={setEditingProject}
                onDelete={setDeletingProject}
              />
            );
          })}
        </div>
      )}

      {createOpen ? (
        <ProjectModal
          key="create-project"
          isOpen={createOpen}
          onClose={() => setCreateOpen(false)}
          onSubmit={handleCreateProject}
        />
      ) : null}

      {editingProject ? (
        <ProjectModal
          key={`edit-project-${editingProject._id}`}
          isOpen={Boolean(editingProject)}
          onClose={() => setEditingProject(null)}
          onSubmit={handleUpdateProject}
          project={editingProject}
        />
      ) : null}

      <ConfirmDialog
        isOpen={Boolean(deletingProject)}
        onClose={() => setDeletingProject(null)}
        onConfirm={handleDeleteProject}
        title="Delete Project"
        message={`Deleting "${deletingProject?.name}" will permanently delete the project along with all its tasks and comments.`}
        isConfirming={isDeleting}
      />
    </div>
  );
}

export default ProjectsPage;
