/**
 * Reusable empty state container with icon, message, and optional action.
 */
function EmptyState({ icon: Icon, title, description, action = null }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-[#E7E9F0] bg-white px-6 py-12 text-center">
      {Icon ? (
        <div
          className="mb-3 inline-flex h-12 w-12 items-center justify-center rounded-xl bg-[#6257E8]/10 text-[#6257E8]"
          aria-hidden="true"
        >
          <Icon className="h-6 w-6" />
        </div>
      ) : null}
      <h3 className="text-base font-semibold text-[#171923]">{title}</h3>
      {description ? (
        <p className="mt-1 max-w-md text-sm text-[#737987]">{description}</p>
      ) : null}
      {action ? <div className="mt-5">{action}</div> : null}
    </div>
  );
}

export default EmptyState;
