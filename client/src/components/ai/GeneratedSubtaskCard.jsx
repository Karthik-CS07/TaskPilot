import { Check, Clock, Edit2, Trash2, X } from 'lucide-react';
import { useState } from 'react';
import Button from '../common/Button';
import PriorityBadge from '../common/PriorityBadge';

/**
 * Editable card representing an AI-generated subtask awaiting user review and approval.
 */
function GeneratedSubtaskCard({
  subtask,
  selected,
  onToggleSelect,
  onUpdate,
  onRemove,
  disabled = false,
}) {
  const [isEditing, setIsEditing] = useState(false);
  const [draft, setDraft] = useState({
    title: subtask.title,
    description: subtask.description || '',
    priority: subtask.priority || 'medium',
    estimatedHours: subtask.estimatedHours ?? 1,
  });

  const handleSaveDraft = () => {
    const trimmedTitle = draft.title.trim();
    if (!trimmedTitle) return;

    const numHours = Number(draft.estimatedHours);
    onUpdate({
      ...subtask,
      title: trimmedTitle,
      description: draft.description.trim(),
      priority: draft.priority,
      estimatedHours:
        Number.isFinite(numHours) && numHours >= 0
          ? Math.round(numHours * 10) / 10
          : subtask.estimatedHours,
    });
    setIsEditing(false);
  };

  const handleCancelEdit = () => {
    setDraft({
      title: subtask.title,
      description: subtask.description || '',
      priority: subtask.priority || 'medium',
      estimatedHours: subtask.estimatedHours ?? 1,
    });
    setIsEditing(false);
  };

  return (
    <article
      className={`rounded-2xl border bg-white p-5 shadow-2xs transition-colors ${
        selected ? 'border-[#6257E8]/45' : 'border-[#E7E9F0] opacity-75'
      }`}
    >
      {isEditing ? (
        <div className="space-y-3">
          <div>
            <label className="mb-1 block text-xs font-medium text-[#737987]">
              Subtask Title
            </label>
            <input
              type="text"
              value={draft.title}
              onChange={(e) => setDraft((prev) => ({ ...prev, title: e.target.value }))}
              className="w-full rounded-xl border border-[#E7E9F0] bg-white px-3 py-2 text-sm text-[#171923] focus:border-[#6257E8] focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-[#737987]">
              Description
            </label>
            <textarea
              rows={2}
              value={draft.description}
              onChange={(e) =>
                setDraft((prev) => ({ ...prev, description: e.target.value }))
              }
              className="w-full rounded-xl border border-[#E7E9F0] bg-white px-3 py-2 text-sm text-[#171923] focus:border-[#6257E8] focus:outline-none"
            />
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-medium text-[#737987]">
                Priority
              </label>
              <select
                value={draft.priority}
                onChange={(e) =>
                  setDraft((prev) => ({ ...prev, priority: e.target.value }))
                }
                className="w-full rounded-xl border border-[#E7E9F0] bg-white px-3 py-2 text-sm text-[#171923] focus:border-[#6257E8] focus:outline-none"
              >
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
                <option value="urgent">Urgent</option>
              </select>
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-[#737987]">
                Estimated Hours
              </label>
              <input
                type="number"
                min="0"
                step="0.5"
                value={draft.estimatedHours}
                onChange={(e) =>
                  setDraft((prev) => ({ ...prev, estimatedHours: e.target.value }))
                }
                className="w-full rounded-xl border border-[#E7E9F0] bg-white px-3 py-2 text-sm text-[#171923] focus:border-[#6257E8] focus:outline-none"
              />
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-1">
            <Button variant="secondary" size="sm" onClick={handleCancelEdit}>
              <X className="h-3.5 w-3.5" aria-hidden="true" />
              Cancel
            </Button>
            <Button
              variant="primary"
              size="sm"
              onClick={handleSaveDraft}
              disabled={!draft.title.trim()}
            >
              <Check className="h-3.5 w-3.5" aria-hidden="true" />
              Apply Edit
            </Button>
          </div>
        </div>
      ) : (
        <div className="flex items-start gap-3">
          <input
            type="checkbox"
            checked={selected}
            disabled={disabled}
            onChange={onToggleSelect}
            aria-label={`Select subtask ${subtask.title}`}
            className="mt-1 h-4 w-4 rounded border-[#E7E9F0] accent-[#6257E8]"
          />

          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex h-6 min-w-6 items-center justify-center rounded-md bg-[#6257E8]/10 px-1.5 text-xs font-semibold text-[#6257E8]">
                  #{subtask.sequence}
                </span>
                <PriorityBadge priority={subtask.priority} />
                <span className="inline-flex items-center gap-1 rounded-full border border-[#E7E9F0] bg-[#F7F8FC] px-2.5 py-0.5 text-xs font-medium text-[#737987]">
                  <Clock className="h-3 w-3" aria-hidden="true" />
                  {subtask.estimatedHours}h
                </span>
              </div>

              <div className="flex items-center gap-1">
                <button
                  type="button"
                  disabled={disabled}
                  onClick={() => setIsEditing(true)}
                  aria-label={`Edit ${subtask.title}`}
                  className="rounded-lg p-1.5 text-[#737987] hover:bg-[#F7F8FC] hover:text-[#171923] disabled:opacity-50"
                >
                  <Edit2 className="h-4 w-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  disabled={disabled}
                  onClick={onRemove}
                  aria-label={`Remove ${subtask.title}`}
                  className="rounded-lg p-1.5 text-[#737987] hover:bg-[#E05252]/10 hover:text-[#E05252] disabled:opacity-50"
                >
                  <Trash2 className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </div>

            <h3 className="mt-2.5 text-sm font-semibold text-[#171923]">
              {subtask.title}
            </h3>
            {subtask.description ? (
              <p className="mt-1 text-xs leading-relaxed text-[#737987]">
                {subtask.description}
              </p>
            ) : null}
          </div>
        </div>
      )}
    </article>
  );
}

export default GeneratedSubtaskCard;
