const PRIORITY_STYLES = {
  low: {
    label: 'Low',
    classes: 'bg-[#F7F8FC] text-[#737987] border-[#E7E9F0]',
    dot: 'bg-[#737987]',
  },
  medium: {
    label: 'Medium',
    classes: 'bg-[#4776E6]/10 text-[#4776E6] border-[#4776E6]/20',
    dot: 'bg-[#4776E6]',
  },
  high: {
    label: 'High',
    classes: 'bg-[#E8A23A]/12 text-[#b87b1d] border-[#E8A23A]/25',
    dot: 'bg-[#E8A23A]',
  },
  urgent: {
    label: 'Urgent',
    classes: 'bg-[#E05252]/10 text-[#E05252] border-[#E05252]/20',
    dot: 'bg-[#E05252]',
  },
};

/**
 * Displays a semantic priority badge for tasks.
 */
function PriorityBadge({ priority = 'medium' }) {
  const config = PRIORITY_STYLES[priority] || PRIORITY_STYLES.medium;

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium ${config.classes}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${config.dot}`} aria-hidden="true" />
      {config.label}
    </span>
  );
}

export default PriorityBadge;
