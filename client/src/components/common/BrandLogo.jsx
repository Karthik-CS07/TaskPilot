import { Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';

/**
 * Reusable TaskPilot AI brand wordmark and icon badge.
 */
function BrandLogo({ to = '/', size = 'md', collapsed = false }) {
  const iconBoxClasses =
    size === 'lg' ? 'h-10 w-10 rounded-xl' : 'h-9 w-9 rounded-xl';
  const iconClasses = size === 'lg' ? 'h-5 w-5' : 'h-4 w-4';
  const textClasses = size === 'lg' ? 'text-xl' : 'text-[17px]';

  return (
    <Link
      to={to}
      className="inline-flex items-center gap-2.5 rounded-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-[#6257E8]"
    >
      <span
        className={`inline-flex shrink-0 items-center justify-center bg-[#6257E8] text-white shadow-xs ${iconBoxClasses}`}
        aria-hidden="true"
      >
        <Sparkles className={iconClasses} />
      </span>
      {!collapsed ? (
        <span className={`font-semibold tracking-tight text-[#171923] ${textClasses}`}>
          TaskPilot <span className="text-[#6257E8]">AI</span>
        </span>
      ) : null}
    </Link>
  );
}

export default BrandLogo;
