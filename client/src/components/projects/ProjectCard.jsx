import { Calendar, CheckSquare, Edit2, Trash2, Users } from 'lucide-react';
import { Link } from 'react-router-dom';
import StatusBadge from '../common/StatusBadge';
import { formatDate, getInitials } from '../../utils/formatters';

/**
 * Reusable project summary card with progress bar, timeline, member stack, and owner actions.
 */
function ProjectCard({
  project,
  taskStats = { total: 0, completed: 0 },
  isOwner = false,
  onEdit,
  onDelete,
}) {
  const progress =
    taskStats.total > 0
      ? Math.round((taskStats.completed / taskStats.total) * 100)
      : 0;

  const people = [project.owner, ...(project.members || [])].filter(Boolean);

  return (
    <article className="flex flex-col justify-between rounded-2xl border border-[#E7E9F0] bg-white p-5 shadow-2xs transition-shadow hover:shadow-xs">
      <div>
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0 flex-1">
            <Link
              to={`/projects/${project._id}`}
              className="block truncate text-base font-semibold text-[#171923] hover:text-[#6257E8]"
            >
              {project.name}
            </Link>
            <div className="mt-1.5">
              <StatusBadge status={project.status} />
            </div>
          </div>

          {isOwner ? (
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => onEdit(project)}
                aria-label={`Edit ${project.name}`}
                className="rounded-lg p-1.5 text-[#737987] hover:bg-[#F7F8FC] hover:text-[#171923]"
              >
                <Edit2 className="h-4 w-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => onDelete(project)}
                aria-label={`Delete ${project.name}`}
                className="rounded-lg p-1.5 text-[#737987] hover:bg-[#E05252]/10 hover:text-[#E05252]"
              >
                <Trash2 className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          ) : null}
        </div>

        <p className="mt-3 line-clamp-2 min-h-[2.5rem] text-sm text-[#737987]">
          {project.description || 'No description provided for this project.'}
        </p>

        {/* Progress */}
        <div className="mt-4">
          <div className="flex items-center justify-between text-xs font-medium">
            <span className="text-[#737987]">Progress</span>
            <span className="text-[#171923]">{progress}%</span>
          </div>
          <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-[#F7F8FC]">
            <div
              className="h-full rounded-full bg-[#6257E8] transition-all"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>
      </div>

      <div className="mt-5 flex items-center justify-between border-t border-[#E7E9F0] pt-4 text-xs text-[#737987]">
        <div className="flex items-center gap-3">
          <span className="inline-flex items-center gap-1">
            <CheckSquare className="h-3.5 w-3.5 text-[#6257E8]" aria-hidden="true" />
            {taskStats.completed}/{taskStats.total} tasks
          </span>
          {project.deadline ? (
            <span className="inline-flex items-center gap-1">
              <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
              {formatDate(project.deadline)}
            </span>
          ) : null}
        </div>

        <div className="flex items-center gap-1.5">
          <div className="flex -space-x-1.5">
            {people.slice(0, 3).map((person) => (
              <span
                key={person._id || person.id}
                title={person.name}
                className="inline-flex h-6 w-6 items-center justify-center rounded-full border-2 border-white bg-[#6257E8]/12 text-[10px] font-semibold text-[#6257E8]"
              >
                {getInitials(person.name)}
              </span>
            ))}
          </div>
          {people.length > 3 ? (
            <span className="inline-flex items-center gap-0.5 text-[11px] font-medium">
              <Users className="h-3 w-3" aria-hidden="true" />+{people.length - 3}
            </span>
          ) : null}
        </div>
      </div>
    </article>
  );
}

export default ProjectCard;
