import { AlertCircle, CheckCircle2 } from 'lucide-react';

/**
 * Inline alert banner for form errors and status messages.
 */
function AlertBanner({ variant = 'error', message }) {
  if (!message) return null;

  const isSuccess = variant === 'success';
  const Icon = isSuccess ? CheckCircle2 : AlertCircle;
  const styleClasses = isSuccess
    ? 'border-[#16A36A]/25 bg-[#16A36A]/10 text-[#128355]'
    : 'border-[#E05252]/25 bg-[#E05252]/10 text-[#c94141]';

  return (
    <div
      role="alert"
      className={`flex items-start gap-2.5 rounded-xl border px-4 py-3 text-sm ${styleClasses}`}
    >
      <Icon className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
      <span>{message}</span>
    </div>
  );
}

export default AlertBanner;
