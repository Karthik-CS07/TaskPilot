import { Calendar, GripVertical, Plus } from 'lucide-react';
import { useState } from 'react';
import PriorityBadge from '../common/PriorityBadge';
import { formatDate, getInitials, isTaskOverdue } from '../../utils/formatters';

/**
 * Drag-and-drop Kanban column for To Do, In Progress, and Completed stages.
 */
function KanbanColumn({
  title,
  statusKey,
  accentColor,
  tasks = [],
  onDropTask,
  onMoveStatus,
  onSelectTask,
  onQuickCreate,
  updatingTaskId,
}) {
  const [isDragOver, setIsDragOver] = useState(false);

  const handleDragOver = (event) => {
    event.preventDefault();
    event.dataTransfer.dropEffect = 'move';
    if (!isDragOver) setIsDragOver(true);
  };

  const handleDragLeave = () => {
    setIsDragOver(false);
  };

  const handleDrop = (event) => {
    event.preventDefault();
    setIsDragOver(false);
    const taskId = event.dataTransfer.getData('text/plain');
    if (taskId) {
      onDropTask(taskId, statusKey);
    }
  };

  return (
    <section
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      aria-label={`${title} column`}
      className={`flex min-h-[28rem] flex-col rounded-2xl border p-4 transition-colors ${
        isDragOver
          ? 'border-[#6257E8] bg-[#6257E8]/[0.04]'
          : 'border-[#E7E9F0] bg-white'
      }`}
    >
      <div className="mb-4 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span
            className="h-2.5 w-2.5 rounded-full"
            style={{ backgroundColor: accentColor }}
            aria-hidden="true"
          />
          <h2 className="text-sm font-semibold text-[#171923]">{title}</h2>
          <span className="rounded-full bg-[#F7F8FC] px-2 py-0.5 text-xs font-semibold text-[#737987]">
            {tasks.length}
          </span>
        </div>

        <button
          type="button"
          onClick={() => onQuickCreate(statusKey)}
          aria-label={`Add task to ${title}`}
          className="rounded-lg p-1 text-[#737987] hover:bg-[#F7F8FC] hover:text-[#6257E8]"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>

      <div className="flex flex-1 flex-col gap-3">
        {tasks.length === 0 ? (
          <div className="flex flex-1 items-center justify-center rounded-xl border border-dashed border-[#E7E9F0] bg-[#F7F8FC]/60 p-6 text-center text-xs text-[#737987]">
            Drop tasks here
          </div>
        ) : (
          tasks.map((task) => {
            const overdue = isTaskOverdue(task);
            const isUpdating = updatingTaskId === task._id;

            return (
              <div
                key={task._id}
                draggable={!isUpdating}
                onDragStart={(e) => {
                  e.dataTransfer.setData('text/plain', task._id);
                  e.dataTransfer.effectAllowed = 'move';
                }}
                className={`group rounded-xl border border-[#E7E9F0] bg-[#F7F8FC]/70 p-3.5 shadow-2xs transition-all hover:border-[#6257E8]/40 hover:bg-white ${
                  isUpdating ? 'opacity-60' : 'cursor-grab active:cursor-grabbing'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <PriorityBadge priority={task.priority} />
                  <GripVertical
                    className="h-4 w-4 text-[#737987]/60"
                    aria-hidden="true"
                  />
                </div>

                <button
                  type="button"
                  onClick={() => onSelectTask(task)}
                  className="mt-2.5 block w-full text-left text-sm font-semibold text-[#171923] hover:text-[#6257E8]"
                >
                  {task.title}
                </button>

                {task.description ? (
                  <p className="mt-1 line-clamp-2 text-xs text-[#737987]">
                    {task.description}
                  </p>
                ) : null}

                <div className="mt-3 flex items-center justify-between gap-2 border-t border-[#E7E9F0] pt-2.5 text-xs text-[#737987]">
                  <span
                    className={`inline-flex items-center gap-1 ${
                      overdue ? 'font-medium text-[#E05252]' : ''
                    }`}
                  >
                    <Calendar className="h-3 w-3" aria-hidden="true" />
                    {formatDate(task.dueDate, 'No date')}
                  </span>

                  <div className="flex items-center gap-2">
                    {task.assignedTo ? (
                      <span
                        title={task.assignedTo.name}
                        className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-[#6257E8]/12 text-[10px] font-semibold text-[#6257E8]"
                      >
                        {getInitials(task.assignedTo.name)}
                      </span>
                    ) : null}

                    <select
                      aria-label={`Move ${task.title} status`}
                      value={task.status}
                      disabled={isUpdating}
                      onChange={(e) => onMoveStatus(task._id, e.target.value)}
                      className="rounded-md border border-[#E7E9F0] bg-white px-1.5 py-0.5 text-[11px] font-medium text-[#171923] focus:border-[#6257E8] focus:outline-none"
                    >
                      <option value="todo">To Do</option>
                      <option value="in-progress">In Progress</option>
                      <option value="completed">Completed</option>
                    </select>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </section>
  );
}

export default KanbanColumn;
