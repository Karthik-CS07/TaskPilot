import { AlertCircle, CheckCircle2, X } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';

/**
 * Floating toast notification driven by AuthContext.
 */
function NotificationToast() {
  const { notification, dismissNotification } = useAuth();

  if (!notification) return null;

  const isSuccess = notification.type === 'success';
  const Icon = isSuccess ? CheckCircle2 : AlertCircle;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed right-4 bottom-4 z-50 max-w-sm sm:top-20 sm:right-6 sm:bottom-auto"
    >
      <div
        className={`flex items-start gap-3 rounded-xl border bg-white p-4 shadow-md ${
          isSuccess ? 'border-[#16A36A]/30' : 'border-[#E05252]/30'
        }`}
      >
        <Icon
          className={`mt-0.5 h-5 w-5 shrink-0 ${
            isSuccess ? 'text-[#16A36A]' : 'text-[#E05252]'
          }`}
          aria-hidden="true"
        />
        <p className="text-sm font-medium text-[#171923]">{notification.message}</p>
        <button
          type="button"
          onClick={dismissNotification}
          aria-label="Dismiss notification"
          className="ml-1 rounded-md p-0.5 text-[#737987] hover:bg-[#F7F8FC] hover:text-[#171923]"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}

export default NotificationToast;
