import { X } from 'lucide-react';
import { useEffect } from 'react';

const MAX_WIDTH_CLASSES = {
  sm: 'max-w-md',
  md: 'max-w-lg',
  lg: 'max-w-2xl',
  xl: 'max-w-3xl',
};

/**
 * Accessible modal dialog with Escape-key and backdrop dismissal.
 */
function Modal({ isOpen, onClose, title, subtitle, children, size = 'lg' }) {
  useEffect(() => {
    if (!isOpen) return undefined;

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#171923]/40 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-title"
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
    >
      <div
        className={`flex max-h-[90vh] w-full flex-col overflow-hidden rounded-2xl border border-[#E7E9F0] bg-white shadow-xl ${
          MAX_WIDTH_CLASSES[size] || MAX_WIDTH_CLASSES.lg
        }`}
      >
        <div className="flex items-start justify-between gap-4 border-b border-[#E7E9F0] px-6 py-4">
          <div>
            <h2 id="modal-title" className="text-lg font-semibold text-[#171923]">
              {title}
            </h2>
            {subtitle ? (
              <p className="mt-0.5 text-sm text-[#737987]">{subtitle}</p>
            ) : null}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="rounded-lg p-1.5 text-[#737987] hover:bg-[#F7F8FC] hover:text-[#171923]"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <div className="overflow-y-auto px-6 py-5">{children}</div>
      </div>
    </div>
  );
}

export default Modal;
