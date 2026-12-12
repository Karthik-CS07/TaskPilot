import { Loader2 } from 'lucide-react';

/**
 * Reusable loading indicator with optional label.
 */
function LoadingSpinner({ label = 'Loading...', fullHeight = false }) {
  return (
    <div
      className={`flex items-center justify-center ${
        fullHeight ? 'min-h-[60vh]' : 'py-12'
      }`}
    >
      <div className="inline-flex items-center gap-2.5 rounded-xl border border-[#E7E9F0] bg-white px-5 py-3 text-sm font-medium text-[#737987] shadow-2xs">
        <Loader2 className="h-4 w-4 animate-spin text-[#6257E8]" aria-hidden="true" />
        <span>{label}</span>
      </div>
    </div>
  );
}

export default LoadingSpinner;
