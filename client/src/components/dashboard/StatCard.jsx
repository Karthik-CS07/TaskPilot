/**
 * Reusable KPI metric card for dashboards and analytics views.
 */
function StatCard({
  label,
  value,
  icon: Icon,
  helperText,
  accentColor = 'purple',
}) {
  const accentStyles = {
    purple: 'bg-[#6257E8]/10 text-[#6257E8]',
    blue: 'bg-[#4776E6]/10 text-[#4776E6]',
    green: 'bg-[#16A36A]/10 text-[#16A36A]',
    amber: 'bg-[#E8A23A]/12 text-[#b87b1d]',
    red: 'bg-[#E05252]/10 text-[#E05252]',
  };

  return (
    <div className="rounded-2xl border border-[#E7E9F0] bg-white p-5 shadow-2xs transition-shadow hover:shadow-xs">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-sm font-medium text-[#737987]">{label}</p>
          <p className="mt-2 text-2xl font-bold tracking-tight text-[#171923]">
            {value}
          </p>
        </div>

        {Icon ? (
          <div
            className={`inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
              accentStyles[accentColor] || accentStyles.purple
            }`}
            aria-hidden="true"
          >
            <Icon className="h-5 w-5" />
          </div>
        ) : null}
      </div>

      {helperText ? (
        <p className="mt-3 text-xs font-medium text-[#737987]">{helperText}</p>
      ) : null}
    </div>
  );
}

export default StatCard;
