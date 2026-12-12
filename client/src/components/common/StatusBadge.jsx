const STATUS_STYLES = {
  todo: {
    label: 'To Do',
    classes: 'bg-[#F7F8FC] text-[#737987] border-[#E7E9F0]',
  },
  'in-progress': {
    label: 'In Progress',
    classes: 'bg-[#6257E8]/10 text-[#6257E8] border-[#6257E8]/20',
  },
  completed: {
    label: 'Completed',
    classes: 'bg-[#16A36A]/10 text-[#16A36A] border-[#16A36A]/20',
  },
  active: {
    label: 'Active',
    classes: 'bg-[#6257E8]/10 text-[#6257E8] border-[#6257E8]/20',
  },
  archived: {
    label: 'Archived',
    classes: 'bg-[#F7F8FC] text-[#737987] border-[#E7E9F0]',
  },
};

/**
 * Displays a semantic status badge for tasks and projects.
 */
function StatusBadge({ status = 'todo' }) {
  const config = STATUS_STYLES[status] || STATUS_STYLES.todo;

  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium ${config.classes}`}
    >
      {config.label}
    </span>
  );
}

export default StatusBadge;
