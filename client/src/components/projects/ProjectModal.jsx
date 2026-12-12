import { Loader2 } from 'lucide-react';
import { useState } from 'react';
import AlertBanner from '../common/AlertBanner';
import Button from '../common/Button';
import Modal from '../common/Modal';
import { toDateInputValue } from '../../utils/formatters';

/**
 * Create / Edit Project modal dialog.
 * Keyed by project?._id || 'new' in parent when opened so state initializes cleanly.
 */
function ProjectModal({ isOpen, onClose, onSubmit, project = null }) {
  const isEditing = Boolean(project);

  const [formData, setFormData] = useState({
    name: project?.name || '',
    description: project?.description || '',
    status: project?.status || 'active',
    startDate: toDateInputValue(project?.startDate),
    deadline: toDateInputValue(project?.deadline),
  });
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    setError('');
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');

    const trimmedName = formData.name.trim();
    if (!trimmedName || trimmedName.length < 2) {
      setError('Project name must be at least 2 characters.');
      return;
    }

    if (
      formData.startDate &&
      formData.deadline &&
      new Date(formData.deadline) < new Date(formData.startDate)
    ) {
      setError('Deadline cannot be earlier than start date.');
      return;
    }

    const payload = {
      name: trimmedName,
      description: formData.description.trim(),
      status: formData.status,
      startDate: formData.startDate || null,
      deadline: formData.deadline || null,
    };

    setIsSubmitting(true);
    try {
      await onSubmit(payload);
      onClose();
    } catch (err) {
      setError(err?.response?.data?.message || err?.message || 'Failed to save project.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={isEditing ? 'Edit Project' : 'Create New Project'}
      subtitle={
        isEditing
          ? 'Update project details, timeline, or status.'
          : 'Organize tasks and collaborate with your team.'
      }
      size="md"
    >
      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        <AlertBanner variant="error" message={error} />

        <div>
          <label
            htmlFor="project-name"
            className="mb-1.5 block text-sm font-medium text-[#171923]"
          >
            Project Name
          </label>
          <input
            id="project-name"
            name="name"
            type="text"
            value={formData.name}
            onChange={handleChange}
            placeholder="e.g. Q1 Product Launch"
            disabled={isSubmitting}
            required
            className="w-full rounded-xl border border-[#E7E9F0] bg-white px-3.5 py-2.5 text-sm text-[#171923] placeholder:text-[#737987]/80 focus:border-[#6257E8] focus:ring-2 focus:ring-[#6257E8]/15 focus:outline-none"
          />
        </div>

        <div>
          <label
            htmlFor="project-description"
            className="mb-1.5 block text-sm font-medium text-[#171923]"
          >
            Description
          </label>
          <textarea
            id="project-description"
            name="description"
            rows={3}
            value={formData.description}
            onChange={handleChange}
            placeholder="Outline the scope, goals, and deliverables..."
            disabled={isSubmitting}
            className="w-full rounded-xl border border-[#E7E9F0] bg-white px-3.5 py-2.5 text-sm text-[#171923] placeholder:text-[#737987]/80 focus:border-[#6257E8] focus:ring-2 focus:ring-[#6257E8]/15 focus:outline-none"
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label
              htmlFor="project-status"
              className="mb-1.5 block text-sm font-medium text-[#171923]"
            >
              Status
            </label>
            <select
              id="project-status"
              name="status"
              value={formData.status}
              onChange={handleChange}
              disabled={isSubmitting}
              className="w-full rounded-xl border border-[#E7E9F0] bg-white px-3 py-2.5 text-sm text-[#171923] focus:border-[#6257E8] focus:ring-2 focus:ring-[#6257E8]/15 focus:outline-none"
            >
              <option value="active">Active</option>
              <option value="completed">Completed</option>
              <option value="archived">Archived</option>
            </select>
          </div>

          <div>
            <label
              htmlFor="project-startDate"
              className="mb-1.5 block text-sm font-medium text-[#171923]"
            >
              Start Date
            </label>
            <input
              id="project-startDate"
              name="startDate"
              type="date"
              value={formData.startDate}
              onChange={handleChange}
              disabled={isSubmitting}
              className="w-full rounded-xl border border-[#E7E9F0] bg-white px-3 py-2.5 text-sm text-[#171923] focus:border-[#6257E8] focus:ring-2 focus:ring-[#6257E8]/15 focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="project-deadline"
              className="mb-1.5 block text-sm font-medium text-[#171923]"
            >
              Deadline
            </label>
            <input
              id="project-deadline"
              name="deadline"
              type="date"
              value={formData.deadline}
              onChange={handleChange}
              disabled={isSubmitting}
              className="w-full rounded-xl border border-[#E7E9F0] bg-white px-3 py-2.5 text-sm text-[#171923] focus:border-[#6257E8] focus:ring-2 focus:ring-[#6257E8]/15 focus:outline-none"
            />
          </div>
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
            disabled={isSubmitting}
          >
            {isSubmitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                Saving...
              </>
            ) : isEditing ? (
              'Save Changes'
            ) : (
              'Create Project'
            )}
          </Button>
        </div>
      </form>
    </Modal>
  );
}

export default ProjectModal;
