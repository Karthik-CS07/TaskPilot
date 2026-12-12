import {
  Calendar,
  CheckSquare,
  Edit2,
  Eye,
  FolderKanban,
  Trash2,
} from 'lucide-react';
import PriorityBadge from '../common/PriorityBadge';
import StatusBadge from '../common/StatusBadge';
import { formatDate, getInitials, isTaskOverdue } from '../../utils/formatters';

/**
 * Reusable task card displaying metadata, badges, and quick actions.
 */
function TaskCard({
  task,
  onView,
  onEdit,
  onDelete,
  onStatusChange,
  canDelete = false,
}) {
  const overdue = isTaskOverdue(task);
  const completedSubtasks = (task.subtasks || []).filter((s) => s.completed).length;
  const totalSubtasks = (task.subtasks || []).length;

  return (
    <article className="rounded-2xl border border-[#E7E9F0] bg-white p-5 shadow-2xs transition-shadow hover:shadow-xs">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <PriorityBadge priority={task.priority} />
            <StatusBadge status={task.status} />
            {task.project?.name ? (
              <span className="inline-flex items-center gap-1 rounded-full border border-[#E7E9F0] bg-[#F7F8FC] px-2.5 py-0.5 text-xs font-medium text-[#737987]">
                <FolderKanban className="h-3 w-3 text-[#6257E8]" aria-hidden="true" />
                {task.project.name}
              </span>
            ) : null}
          </div>

          <button
            type="button"
            onClick={() => onView(task)}
            className="mt-2.5 block text-left text-base font-semibold text-[#171923] hover:text-[#6257E8]"
          >
            {task.title}
          </button>

          {task.description ? (
            <p className="mt-1 line-clamp-2 text-sm text-[#737987]">
              {task.description}
            </p>
          ) : null}

          <div className="mt-3.5 flex flex-wrap items-center gap-4 text-xs text-[#737987]">
            <span
              className={`inline-flex items-center gap-1.5 ${
                overdue ? 'font-semibold text-[#E05252]' : ''
              }`}
            >
              <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
              {task.dueDate
                ? `${overdue ? 'Overdue: ' : 'Due '}${formatDate(task.dueDate)}`
                : 'No due date'}
            </span>

            {totalSubtasks > 0 ? (
              <span className="inline-flex items-center gap-1">
                <CheckSquare className="h-3.5 w-3.5 text-[#6257E8]" aria-hidden="true" />
                {completedSubtasks}/{totalSubtasks} subtasks
              </span>
            ) : null}

            {task.assignedTo ? (
              <span className="inline-flex items-center gap-1.5">
                <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-[#6257E8]/12 text-[10px] font-semibold text-[#6257E8]">
                  {getInitials(task.assignedTo.name)}
                </span>
                {task.assignedTo.name}
              </span>
            ) : (
              <span>Unassigned</span>
            )}
          </div>
        </div>

        {/* Actions */}
        <div className="flex shrink-0 flex-wrap items-center gap-2">
          {onStatusChange ? (
            <select
              aria-label={`Change status for ${task.title}`}
              value={task.status}
              onChange={(e) => onStatusChange(task, e.target.value)}
              className="rounded-lg border border-[#E7E9F0] bg-[#F7F8FC] px-2.5 py-1.5 text-xs font-medium text-[#171923] focus:border-[#6257E8] focus:outline-none"
            >
              <option value="todo">To Do</option>
              <option value="in-progress">In Progress</option>
              <option value="completed">Completed</option>
            </select>
          ) : null}

          <button
            type="button"
            onClick={() => onView(task)}
            aria-label={`View ${task.title}`}
            className="rounded-lg border border-[#E7E9F0] bg-white p-1.5 text-[#737987] hover:bg-[#F7F8FC] hover:text-[#171923]"
          >
            <Eye className="h-4 w-4" aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={() => onEdit(task)}
            aria-label={`Edit ${task.title}`}
            className="rounded-lg border border-[#E7E9F0] bg-white p-1.5 text-[#737987] hover:bg-[#F7F8FC] hover:text-[#171923]"
          >
            <Edit2 className="h-4 w-4" aria-hidden="true" />
          </button>

          {canDelete ? (
            <button
              type="button"
              onClick={() => onDelete(task)}
              aria-label={`Delete ${task.title}`}
              className="rounded-lg border border-[#E7E9F0] bg-white p-1.5 text-[#737987] hover:border-[#E05252]/30 hover:bg-[#E05252]/10 hover:text-[#E05252]"
            >
              <Trash2 className="h-4 w-4" aria-hidden="true" />
            </button>
          ) : null}
        </div>
      </div>
    </article>
  );
}

export default TaskCard;
