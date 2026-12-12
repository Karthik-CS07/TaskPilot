import { Loader2, Plus, Trash2 } from 'lucide-react';
import { useMemo, useState } from 'react';
import AlertBanner from '../common/AlertBanner';
import Button from '../common/Button';
import Modal from '../common/Modal';
import { toDateInputValue } from '../../utils/formatters';

/**
 * Create / Edit Task modal supporting all backend Task schema fields.
 */
function TaskModal({
  isOpen,
  onClose,
  onSubmit,
  projects = [],
  task = null,
  defaultProjectId = '',
  defaultStatus = 'todo',
}) {
  const isEditing = Boolean(task);
  const initialProjectId =
    task?.project?._id || task?.project || defaultProjectId || projects[0]?._id || '';

  const [formData, setFormData] = useState({
    title: task?.title || '',
    description: task?.description || '',
    project: initialProjectId,
    assignedTo: task?.assignedTo?._id || task?.assignedTo || '',
    priority: task?.priority || 'medium',
    status: task?.status || defaultStatus,
    dueDate: toDateInputValue(task?.dueDate),
    estimatedHours: task?.estimatedHours ?? 0,
    tagsText: (task?.tags || []).join(', '),
    subtasks: (task?.subtasks || []).map((s) => ({
      title: s.title,
      completed: Boolean(s.completed),
    })),
  });
  const [newSubtaskTitle, setNewSubtaskTitle] = useState('');
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const assignableUsers = useMemo(() => {
    const selectedProject = projects.find((p) => p._id === formData.project);
    if (!selectedProject) return [];
    const list = [selectedProject.owner, ...(selectedProject.members || [])].filter(Boolean);
    const seen = new Set();
    return list.filter((u) => {
      const id = u._id || u.id;
      if (!id || seen.has(id)) return false;
      seen.add(id);
      return true;
    });
  }, [projects, formData.project]);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setFormData((prev) => {
      const next = { ...prev, [name]: value };
      if (name === 'project') {
        next.assignedTo = '';
      }
      return next;
    });
    setError('');
  };

  const handleAddSubtask = () => {
    const trimmed = newSubtaskTitle.trim();
    if (!trimmed) return;
    setFormData((prev) => ({
      ...prev,
      subtasks: [...prev.subtasks, { title: trimmed, completed: false }],
    }));
    setNewSubtaskTitle('');
  };

  const handleRemoveSubtask = (index) => {
    setFormData((prev) => ({
      ...prev,
      subtasks: prev.subtasks.filter((_, i) => i !== index),
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');

    const trimmedTitle = formData.title.trim();
    if (!trimmedTitle) {
      setError('Task title is required.');
      return;
    }

    if (!isEditing && !formData.project) {
      setError('Please select a project first.');
      return;
    }

    const hours = Number(formData.estimatedHours);
    if (Number.isNaN(hours) || hours < 0) {
      setError('Estimated hours must be a non-negative number.');
      return;
    }

    const tags = formData.tagsText
      .split(',')
      .map((tag) => tag.trim())
      .filter(Boolean);

    const payload = {
      title: trimmedTitle,
      description: formData.description.trim(),
      assignedTo: formData.assignedTo || null,
      priority: formData.priority,
      status: formData.status,
      dueDate: formData.dueDate || null,
      estimatedHours: hours,
      tags,
      subtasks: formData.subtasks,
    };

    if (!isEditing) {
      payload.project = formData.project;
    }

    setIsSubmitting(true);
    try {
      await onSubmit(payload);
      onClose();
    } catch (err) {
      setError(err?.response?.data?.message || err?.message || 'Failed to save task.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={isEditing ? 'Edit Task' : 'Create New Task'}
      subtitle={
        isEditing
          ? 'Update task details, assignment, or subtasks.'
          : 'Add a task to your project workspace.'
      }
      size="lg"
    >
      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        <AlertBanner variant="error" message={error} />

        <div>
          <label
            htmlFor="task-title"
            className="mb-1.5 block text-sm font-medium text-[#171923]"
          >
            Task Title
          </label>
          <input
            id="task-title"
            name="title"
            type="text"
            value={formData.title}
            onChange={handleChange}
            placeholder="e.g. Implement Sprint Analytics Chart"
            disabled={isSubmitting}
            required
            className="w-full rounded-xl border border-[#E7E9F0] bg-white px-3.5 py-2.5 text-sm text-[#171923] placeholder:text-[#737987]/80 focus:border-[#6257E8] focus:ring-2 focus:ring-[#6257E8]/15 focus:outline-none"
          />
        </div>

        <div>
          <label
            htmlFor="task-description"
            className="mb-1.5 block text-sm font-medium text-[#171923]"
          >
            Description
          </label>
          <textarea
            id="task-description"
            name="description"
            rows={3}
            value={formData.description}
            onChange={handleChange}
            placeholder="Describe acceptance criteria and context..."
            disabled={isSubmitting}
            className="w-full rounded-xl border border-[#E7E9F0] bg-white px-3.5 py-2.5 text-sm text-[#171923] placeholder:text-[#737987]/80 focus:border-[#6257E8] focus:ring-2 focus:ring-[#6257E8]/15 focus:outline-none"
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="task-project"
              className="mb-1.5 block text-sm font-medium text-[#171923]"
            >
              Project
            </label>
            <select
              id="task-project"
              name="project"
              value={formData.project}
              onChange={handleChange}
              disabled={isEditing || isSubmitting}
              className="w-full rounded-xl border border-[#E7E9F0] bg-white px-3 py-2.5 text-sm text-[#171923] focus:border-[#6257E8] focus:ring-2 focus:ring-[#6257E8]/15 focus:outline-none disabled:bg-[#F7F8FC]"
            >
              {projects.length === 0 ? (
                <option value="">No projects available</option>
              ) : (
                projects.map((proj) => (
                  <option key={proj._id} value={proj._id}>
                    {proj.name}
                  </option>
                ))
              )}
            </select>
          </div>

          <div>
            <label
              htmlFor="task-assignedTo"
              className="mb-1.5 block text-sm font-medium text-[#171923]"
            >
              Assign To
            </label>
            <select
              id="task-assignedTo"
              name="assignedTo"
              value={formData.assignedTo}
              onChange={handleChange}
              disabled={isSubmitting}
              className="w-full rounded-xl border border-[#E7E9F0] bg-white px-3 py-2.5 text-sm text-[#171923] focus:border-[#6257E8] focus:ring-2 focus:ring-[#6257E8]/15 focus:outline-none"
            >
              <option value="">Unassigned</option>
              {assignableUsers.map((person) => (
                <option key={person._id || person.id} value={person._id || person.id}>
                  {person.name} ({person.email})
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-4">
          <div>
            <label
              htmlFor="task-priority"
              className="mb-1.5 block text-sm font-medium text-[#171923]"
            >
              Priority
            </label>
            <select
              id="task-priority"
              name="priority"
              value={formData.priority}
              onChange={handleChange}
              disabled={isSubmitting}
              className="w-full rounded-xl border border-[#E7E9F0] bg-white px-3 py-2.5 text-sm text-[#171923] focus:border-[#6257E8] focus:outline-none"
            >
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
              <option value="urgent">Urgent</option>
            </select>
          </div>

          <div>
            <label
              htmlFor="task-status"
              className="mb-1.5 block text-sm font-medium text-[#171923]"
            >
              Status
            </label>
            <select
              id="task-status"
              name="status"
              value={formData.status}
              onChange={handleChange}
              disabled={isSubmitting}
              className="w-full rounded-xl border border-[#E7E9F0] bg-white px-3 py-2.5 text-sm text-[#171923] focus:border-[#6257E8] focus:outline-none"
            >
              <option value="todo">To Do</option>
              <option value="in-progress">In Progress</option>
              <option value="completed">Completed</option>
            </select>
          </div>

          <div>
            <label
              htmlFor="task-dueDate"
              className="mb-1.5 block text-sm font-medium text-[#171923]"
            >
              Due Date
            </label>
            <input
              id="task-dueDate"
              name="dueDate"
              type="date"
              value={formData.dueDate}
              onChange={handleChange}
              disabled={isSubmitting}
              className="w-full rounded-xl border border-[#E7E9F0] bg-white px-3 py-2.5 text-sm text-[#171923] focus:border-[#6257E8] focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="task-estimatedHours"
              className="mb-1.5 block text-sm font-medium text-[#171923]"
            >
              Est. Hours
            </label>
            <input
              id="task-estimatedHours"
              name="estimatedHours"
              type="number"
              min="0"
              step="0.5"
              value={formData.estimatedHours}
              onChange={handleChange}
              disabled={isSubmitting}
              className="w-full rounded-xl border border-[#E7E9F0] bg-white px-3 py-2.5 text-sm text-[#171923] focus:border-[#6257E8] focus:outline-none"
            />
          </div>
        </div>

        <div>
          <label
            htmlFor="task-tags"
            className="mb-1.5 block text-sm font-medium text-[#171923]"
          >
            Tags (comma separated)
          </label>
          <input
            id="task-tags"
            name="tagsText"
            type="text"
            value={formData.tagsText}
            onChange={handleChange}
            placeholder="frontend, design, sprint-1"
            disabled={isSubmitting}
            className="w-full rounded-xl border border-[#E7E9F0] bg-white px-3.5 py-2.5 text-sm text-[#171923] placeholder:text-[#737987]/80 focus:border-[#6257E8] focus:outline-none"
          />
        </div>

        {/* Subtasks builder */}
        <div>
          <span className="mb-1.5 block text-sm font-medium text-[#171923]">
            Subtasks
          </span>
          <div className="flex gap-2">
            <input
              type="text"
              value={newSubtaskTitle}
              onChange={(e) => setNewSubtaskTitle(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  handleAddSubtask();
                }
              }}
              placeholder="Add a subtask item..."
              disabled={isSubmitting}
              className="flex-1 rounded-xl border border-[#E7E9F0] bg-white px-3.5 py-2 text-sm text-[#171923] placeholder:text-[#737987]/80 focus:border-[#6257E8] focus:outline-none"
            />
            <Button
              type="button"
              variant="secondary"
              size="sm"
              onClick={handleAddSubtask}
              disabled={isSubmitting}
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              Add
            </Button>
          </div>

          {formData.subtasks.length > 0 ? (
            <ul className="mt-2.5 space-y-1.5">
              {formData.subtasks.map((sub, idx) => (
                <li
                  key={`${sub.title}-${idx}`}
                  className="flex items-center justify-between rounded-lg border border-[#E7E9F0] bg-[#F7F8FC] px-3 py-1.5 text-sm"
                >
                  <span className="truncate text-[#171923]">{sub.title}</span>
                  <button
                    type="button"
                    onClick={() => handleRemoveSubtask(idx)}
                    aria-label={`Remove subtask ${sub.title}`}
                    className="ml-2 text-[#737987] hover:text-[#E05252]"
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </li>
              ))}
            </ul>
          ) : null}
        </div>

        <div className="flex justify-end gap-3 pt-2">
          <Button
            variant="secondary"
            size="sm"
            onClick={onClose}
            disabled={isSubmitting}
          >
            Cancel
          </Button>
          <Button
            type="submit"
            variant="primary"
            size="sm"
            disabled={isSubmitting || (!isEditing && projects.length === 0)}
          >
            {isSubmitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                Saving...
              </>
            ) : isEditing ? (
              'Save Changes'
            ) : (
              'Create Task'
            )}
          </Button>
        </div>
      </form>
    </Modal>
  );
}

export default TaskModal;
