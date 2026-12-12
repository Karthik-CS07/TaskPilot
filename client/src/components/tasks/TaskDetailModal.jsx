import {
  Calendar,
  Clock,
  FolderKanban,
  Loader2,
  MessageSquare,
  Send,
  Tag,
  User,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import AlertBanner from '../common/AlertBanner';
import Button from '../common/Button';
import Modal from '../common/Modal';
import PriorityBadge from '../common/PriorityBadge';
import StatusBadge from '../common/StatusBadge';
import {
  addTaskComment,
  getTaskComments,
  updateTask,
} from '../../services/taskService';
import {
  formatDate,
  formatRelativeTime,
  getInitials,
  isTaskOverdue,
} from '../../utils/formatters';

/**
 * Detailed task modal with interactive subtasks, status/priority updates, and comments.
 */
function TaskDetailModal({
  isOpen,
  onClose,
  task,
  onTaskUpdated,
  onEditRequest,
}) {
  const [comments, setComments] = useState([]);
  const [loadingComments, setLoadingComments] = useState(false);
  const [commentText, setCommentText] = useState('');
  const [commentError, setCommentError] = useState('');
  const [submittingComment, setSubmittingComment] = useState(false);
  const [updatingField, setUpdatingField] = useState(false);

  const taskId = task?._id;

  useEffect(() => {
    if (!isOpen || !taskId) return undefined;
    let active = true;

    getTaskComments(taskId, { limit: 50 })
      .then((data) => {
        if (!active) return;
        setComments(data.comments || []);
        setCommentError('');
      })
      .catch((err) => {
        if (!active) return;
        setCommentError(
          err?.response?.data?.message || 'Unable to load task comments.'
        );
      })
      .finally(() => {
        if (active) setLoadingComments(false);
      });

    return () => {
      active = false;
    };
  }, [isOpen, taskId]);

  if (!task) return null;

  const overdue = isTaskOverdue(task);

  const handleToggleSubtask = async (index) => {
    setUpdatingField(true);
    setCommentError('');
    try {
      const nextSubtasks = (task.subtasks || []).map((sub, i) =>
        i === index ? { title: sub.title, completed: !sub.completed } : { title: sub.title, completed: sub.completed }
      );
      const res = await updateTask(task._id, { subtasks: nextSubtasks });
      onTaskUpdated(res.data.task);
    } catch (err) {
      setCommentError(
        err?.response?.data?.message || 'Failed to update subtask.'
      );
    } finally {
      setUpdatingField(false);
    }
  };

  const handleAddComment = async (event) => {
    event.preventDefault();
    const trimmed = commentText.trim();
    if (!trimmed) {
      setCommentError('Please enter a comment before posting.');
      return;
    }

    setSubmittingComment(true);
    setCommentError('');
    try {
      const res = await addTaskComment(task._id, trimmed);
      setComments((prev) => [...prev, res.data.comment]);
      setCommentText('');
    } catch (err) {
      setCommentError(
        err?.response?.data?.message || 'Failed to post comment.'
      );
    } finally {
      setSubmittingComment(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={task.title}
      subtitle={task.project?.name ? `Project: ${task.project.name}` : undefined}
      size="lg"
    >
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <PriorityBadge priority={task.priority} />
            <StatusBadge status={task.status} />
          </div>
          {onEditRequest ? (
            <Button
              variant="secondary"
              size="sm"
              onClick={() => {
                onClose();
                onEditRequest(task);
              }}
            >
              Edit Task
            </Button>
          ) : null}
        </div>

        {/* Metadata grid */}
        <div className="grid gap-3 rounded-xl border border-[#E7E9F0] bg-[#F7F8FC] p-4 text-sm sm:grid-cols-2">
          <div className="flex items-center gap-2 text-[#737987]">
            <FolderKanban className="h-4 w-4 text-[#6257E8]" aria-hidden="true" />
            <span>Project:</span>
            <span className="font-medium text-[#171923]">
              {task.project?.name || '—'}
            </span>
          </div>

          <div className="flex items-center gap-2 text-[#737987]">
            <User className="h-4 w-4 text-[#6257E8]" aria-hidden="true" />
            <span>Assignee:</span>
            <span className="font-medium text-[#171923]">
              {task.assignedTo?.name || 'Unassigned'}
            </span>
          </div>

          <div className="flex items-center gap-2 text-[#737987]">
            <Calendar className="h-4 w-4 text-[#6257E8]" aria-hidden="true" />
            <span>Due Date:</span>
            <span
              className={`font-medium ${
                overdue ? 'text-[#E05252]' : 'text-[#171923]'
              }`}
            >
              {formatDate(task.dueDate, 'Not set')}
            </span>
          </div>

          <div className="flex items-center gap-2 text-[#737987]">
            <Clock className="h-4 w-4 text-[#6257E8]" aria-hidden="true" />
            <span>Estimated Hours:</span>
            <span className="font-medium text-[#171923]">
              {task.estimatedHours ?? 0}h
            </span>
          </div>
        </div>

        <div>
          <h3 className="text-sm font-semibold text-[#171923]">Description</h3>
          <p className="mt-1.5 text-sm leading-relaxed text-[#737987]">
            {task.description || 'No description added.'}
          </p>
        </div>

        {task.tags?.length > 0 ? (
          <div className="flex flex-wrap items-center gap-2">
            <Tag className="h-4 w-4 text-[#737987]" aria-hidden="true" />
            {task.tags.map((tag) => (
              <span
                key={tag}
                className="rounded-lg border border-[#E7E9F0] bg-[#F7F8FC] px-2.5 py-0.5 text-xs font-medium text-[#171923]"
              >
                {tag}
              </span>
            ))}
          </div>
        ) : null}

        {/* Subtasks */}
        {task.subtasks?.length > 0 ? (
          <div>
            <h3 className="mb-2 text-sm font-semibold text-[#171923]">Subtasks</h3>
            <ul className="space-y-2">
              {task.subtasks.map((sub, idx) => (
                <li
                  key={sub._id || `${sub.title}-${idx}`}
                  className="flex items-center gap-2.5 rounded-xl border border-[#E7E9F0] bg-white px-3.5 py-2"
                >
                  <input
                    type="checkbox"
                    checked={Boolean(sub.completed)}
                    disabled={updatingField}
                    onChange={() => handleToggleSubtask(idx)}
                    className="h-4 w-4 rounded border-[#E7E9F0] accent-[#6257E8]"
                  />
                  <span
                    className={`text-sm ${
                      sub.completed
                        ? 'text-[#737987] line-through'
                        : 'text-[#171923]'
                    }`}
                  >
                    {sub.title}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        ) : null}

        {/* Comments */}
        <div className="border-t border-[#E7E9F0] pt-5">
          <div className="mb-3 flex items-center gap-2">
            <MessageSquare className="h-4 w-4 text-[#6257E8]" aria-hidden="true" />
            <h3 className="text-sm font-semibold text-[#171923]">
              Comments ({comments.length})
            </h3>
          </div>

          <AlertBanner variant="error" message={commentError} />

          <div className="mt-3 max-h-52 space-y-3 overflow-y-auto">
            {loadingComments ? (
              <p className="text-sm text-[#737987]">Loading comments...</p>
            ) : comments.length === 0 ? (
              <p className="text-sm text-[#737987]">
                No comments yet. Start the discussion below.
              </p>
            ) : (
              comments.map((comment) => (
                <div
                  key={comment._id}
                  className="rounded-xl border border-[#E7E9F0] bg-[#F7F8FC] p-3"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-[#6257E8]/12 text-[10px] font-semibold text-[#6257E8]">
                        {getInitials(comment.user?.name)}
                      </span>
                      <span className="text-xs font-semibold text-[#171923]">
                        {comment.user?.name || 'Member'}
                      </span>
                    </div>
                    <span className="text-[11px] text-[#737987]">
                      {formatRelativeTime(comment.createdAt)}
                    </span>
                  </div>
                  <p className="mt-1.5 text-sm text-[#171923]">{comment.content}</p>
                </div>
              ))
            )}
          </div>

          <form onSubmit={handleAddComment} className="mt-4 flex gap-2">
            <input
              type="text"
              value={commentText}
              onChange={(e) => {
                setCommentText(e.target.value);
                setCommentError('');
              }}
              placeholder="Write a comment..."
              disabled={submittingComment}
              className="flex-1 rounded-xl border border-[#E7E9F0] bg-white px-3.5 py-2 text-sm text-[#171923] placeholder:text-[#737987]/80 focus:border-[#6257E8] focus:ring-2 focus:ring-[#6257E8]/15 focus:outline-none"
            />
            <Button
              type="submit"
              variant="primary"
              size="sm"
              disabled={submittingComment}
            >
              {submittingComment ? (
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              ) : (
                <Send className="h-4 w-4" aria-hidden="true" />
              )}
              Post
            </Button>
          </form>
        </div>
      </div>
    </Modal>
  );
}

export default TaskDetailModal;
