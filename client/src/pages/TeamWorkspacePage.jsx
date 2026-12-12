import {
  Activity,
  FolderKanban,
  Info,
  Loader2,
  UserPlus,
  Users,
} from 'lucide-react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import AlertBanner from '../components/common/AlertBanner';
import Button from '../components/common/Button';
import EmptyState from '../components/common/EmptyState';
import LoadingSpinner from '../components/common/LoadingSpinner';
import { useAuth } from '../hooks/useAuth';
import { getActivities } from '../services/activityService';
import { addProjectMember, getProjects } from '../services/projectService';
import { getTasks } from '../services/taskService';
import {
  formatActivityAction,
  formatRelativeTime,
  getInitials,
} from '../utils/formatters';

/**
 * Team Workspace page built strictly from accessible project memberships, tasks, and activity logs.
 */
function TeamWorkspacePage() {
  const { user, showNotification } = useAuth();

  const [projects, setProjects] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [activities, setActivities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [inviteProjectId, setInviteProjectId] = useState('');
  const [inviteEmail, setInviteEmail] = useState('');
  const [inviting, setInviting] = useState(false);

  const userId = user?.id;

  const loadWorkspace = useCallback(async () => {
    try {
      const [projRes, taskRes, actRes] = await Promise.all([
        getProjects({ limit: 100 }),
        getTasks({ limit: 100 }),
        getActivities({ limit: 15 }),
      ]);
      const loadedProjects = projRes.projects || [];
      setProjects(loadedProjects);
      setTasks(taskRes.tasks || []);
      setActivities(actRes.activities || []);
      setError('');

      const owned = loadedProjects.filter(
        (p) => (p.owner?._id || p.owner) === userId
      );
      if (owned.length > 0) {
        setInviteProjectId((prev) => prev || owned[0]._id);
      }
    } catch (err) {
      setError(
        err?.response?.data?.message || 'Failed to load team workspace.'
      );
    } finally {
      setLoading(false);
    }
  }, [userId]);

  useEffect(() => {
    let active = true;
    Promise.all([
      getProjects({ limit: 100 }),
      getTasks({ limit: 100 }),
      getActivities({ limit: 15 }),
    ])
      .then(([projRes, taskRes, actRes]) => {
        if (!active) return;
        const loadedProjects = projRes.projects || [];
        setProjects(loadedProjects);
        setTasks(taskRes.tasks || []);
        setActivities(actRes.activities || []);
        setError('');

        const owned = loadedProjects.filter(
          (p) => (p.owner?._id || p.owner) === userId
        );
        if (owned.length > 0) {
          setInviteProjectId((prev) => prev || owned[0]._id);
        }
      })
      .catch((err) => {
        if (!active) return;
        setError(
          err?.response?.data?.message || 'Failed to load team workspace.'
        );
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [userId]);

  const ownedProjects = useMemo(
    () => projects.filter((p) => (p.owner?._id || p.owner) === user?.id),
    [projects, user?.id]
  );

  const membersDirectory = useMemo(() => {
    const map = new Map();

    for (const project of projects) {
      const participants = [project.owner, ...(project.members || [])].filter(
        Boolean
      );
      for (const person of participants) {
        const id = person._id || person.id;
        if (!id) continue;
        if (!map.has(id)) {
          map.set(id, {
            id,
            name: person.name,
            email: person.email,
            role: person.role || 'user',
            avatar: person.avatar || '',
            projects: [],
            assignedTasksCount: 0,
            completedTasksCount: 0,
          });
        }
        const entry = map.get(id);
        if (!entry.projects.some((p) => p._id === project._id)) {
          entry.projects.push({ _id: project._id, name: project.name });
        }
      }
    }

    for (const task of tasks) {
      const assigneeId = task.assignedTo?._id || task.assignedTo;
      if (assigneeId && map.has(assigneeId)) {
        const entry = map.get(assigneeId);
        entry.assignedTasksCount += 1;
        if (task.status === 'completed') entry.completedTasksCount += 1;
      }
    }

    return Array.from(map.values());
  }, [projects, tasks]);

  const handleInviteMember = async (event) => {
    event.preventDefault();
    if (!inviteProjectId || !inviteEmail.trim()) return;

    setInviting(true);
    try {
      const res = await addProjectMember(inviteProjectId, {
        email: inviteEmail.trim().toLowerCase(),
      });
      showNotification('success', res.message || 'Team member added.');
      setInviteEmail('');
      await loadWorkspace();
    } catch (err) {
      showNotification(
        'error',
        err?.response?.data?.message || 'Failed to add member to project.'
      );
    } finally {
      setInviting(false);
    }
  };

  if (loading) {
    return <LoadingSpinner label="Loading team workspace..." fullHeight />;
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-[#171923]">
          Team Workspace
        </h1>
        <p className="mt-1 text-sm text-[#737987]">
          View collaborators across your projects, assigned workloads, and recent team activity.
        </p>
      </div>

      <AlertBanner variant="error" message={error} />

      {/* Scope notice for unsupported admin actions */}
      <div className="flex items-start gap-2.5 rounded-2xl border border-[#4776E6]/25 bg-[#4776E6]/[0.06] px-4 py-3 text-xs text-[#171923]">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#4776E6]" aria-hidden="true" />
        <p>
          Collaborators shown below come from your shared projects. Project owners
          can add existing registered users by email; member removal and workspace
          role editing are not yet exposed by the backend API.
        </p>
      </div>

      {/* Add Member to Owned Project */}
      {ownedProjects.length > 0 ? (
        <section className="rounded-2xl border border-[#E7E9F0] bg-white p-5 shadow-2xs">
          <h2 className="text-sm font-semibold text-[#171923]">
            Add Collaborator to a Project
          </h2>
          <form
            onSubmit={handleInviteMember}
            className="mt-3 flex flex-col gap-3 sm:flex-row"
          >
            <select
              aria-label="Select project"
              value={inviteProjectId}
              onChange={(e) => setInviteProjectId(e.target.value)}
              disabled={inviting}
              className="rounded-xl border border-[#E7E9F0] bg-white px-3.5 py-2 text-sm text-[#171923] focus:border-[#6257E8] focus:outline-none sm:w-64"
            >
              {ownedProjects.map((proj) => (
                <option key={proj._id} value={proj._id}>
                  {proj.name}
                </option>
              ))}
            </select>

            <input
              type="email"
              value={inviteEmail}
              onChange={(e) => setInviteEmail(e.target.value)}
              placeholder="Enter registered user's email..."
              disabled={inviting}
              required
              className="flex-1 rounded-xl border border-[#E7E9F0] bg-white px-3.5 py-2 text-sm text-[#171923] placeholder:text-[#737987]/80 focus:border-[#6257E8] focus:outline-none"
            />

            <Button
              type="submit"
              variant="primary"
              size="sm"
              disabled={inviting}
            >
              {inviting ? (
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              ) : (
                <UserPlus className="h-4 w-4" aria-hidden="true" />
              )}
              Add Member
            </Button>
          </form>
        </section>
      ) : null}

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Members Directory */}
        <section className="space-y-4 lg:col-span-2">
          <h2 className="text-base font-semibold text-[#171923]">
            Workspace Members ({membersDirectory.length})
          </h2>

          {membersDirectory.length === 0 ? (
            <EmptyState
              icon={Users}
              title="No collaborators yet"
              description="Create a project and add teammates to collaborate on tasks."
              action={
                <Button to="/projects" variant="primary" size="sm">
                  Go to Projects
                </Button>
              }
            />
          ) : (
            <div className="grid gap-4 sm:grid-cols-2">
              {membersDirectory.map((member) => (
                <article
                  key={member.id}
                  className="rounded-2xl border border-[#E7E9F0] bg-white p-5 shadow-2xs"
                >
                  <div className="flex items-start gap-3">
                    {member.avatar ? (
                      <img
                        src={member.avatar}
                        alt={member.name}
                        className="h-10 w-10 rounded-full border border-[#E7E9F0] object-cover"
                      />
                    ) : (
                      <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#6257E8]/12 text-sm font-semibold text-[#6257E8]">
                        {getInitials(member.name)}
                      </span>
                    )}

                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <p className="truncate text-sm font-semibold text-[#171923]">
                          {member.name}
                        </p>
                        <span className="rounded-md border border-[#E7E9F0] bg-[#F7F8FC] px-2 py-0.5 text-[11px] font-medium text-[#737987]">
                          {member.role}
                        </span>
                      </div>
                      <p className="truncate text-xs text-[#737987]">
                        {member.email}
                      </p>
                    </div>
                  </div>

                  <div className="mt-4 flex items-center justify-between border-t border-[#E7E9F0] pt-3 text-xs text-[#737987]">
                    <span>
                      Assigned:{' '}
                      <strong className="text-[#171923]">
                        {member.assignedTasksCount}
                      </strong>{' '}
                      ({member.completedTasksCount} done)
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <FolderKanban className="h-3.5 w-3.5 text-[#6257E8]" />
                      {member.projects.length}{' '}
                      {member.projects.length === 1 ? 'project' : 'projects'}
                    </span>
                  </div>

                  <div className="mt-2.5 flex flex-wrap gap-1.5">
                    {member.projects.slice(0, 3).map((proj) => (
                      <Link
                        key={proj._id}
                        to={`/projects/${proj._id}`}
                        className="rounded-lg bg-[#F7F8FC] px-2 py-0.5 text-[11px] font-medium text-[#6257E8] hover:bg-[#6257E8]/10"
                      >
                        {proj.name}
                      </Link>
                    ))}
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>

        {/* Team Activity */}
        <section className="h-fit rounded-2xl border border-[#E7E9F0] bg-white p-6 shadow-2xs">
          <div className="mb-4 flex items-center gap-2">
            <Activity className="h-4 w-4 text-[#6257E8]" aria-hidden="true" />
            <h2 className="text-base font-semibold text-[#171923]">
              Team Activity
            </h2>
          </div>

          {activities.length === 0 ? (
            <p className="py-6 text-center text-sm text-[#737987]">
              No activity logs yet.
            </p>
          ) : (
            <ul className="space-y-3">
              {activities.map((item) => (
                <li
                  key={item._id}
                  className="rounded-xl border border-[#E7E9F0] bg-[#F7F8FC]/60 p-3 text-xs"
                >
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
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}

export default TeamWorkspacePage;
