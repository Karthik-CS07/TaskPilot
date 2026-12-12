import { Link } from 'react-router-dom';

const VARIANT_CLASSES = {
  primary:
    'bg-[#6257E8] text-white hover:bg-[#5145CD] border border-[#6257E8] hover:border-[#5145CD] shadow-xs',
  secondary:
    'bg-white text-[#171923] hover:bg-[#F7F8FC] border border-[#E7E9F0] shadow-2xs',
  ghost:
    'bg-transparent text-[#737987] hover:bg-[#F7F8FC] hover:text-[#171923] border border-transparent',
  danger:
    'bg-[#E05252] text-white hover:bg-[#c94141] border border-[#E05252] shadow-xs',
};

const SIZE_CLASSES = {
  sm: 'px-3.5 py-2 text-sm',
  md: 'px-4 py-2.5 text-sm',
  lg: 'px-6 py-3 text-base',
};

/**
 * Reusable button primitive that renders either a React Router Link or a native button.
 */
function Button({
  children,
  to,
  variant = 'primary',
  size = 'md',
  className = '',
  type = 'button',
  ...props
}) {
  const baseClasses =
    'inline-flex items-center justify-center gap-2 rounded-lg font-medium transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#6257E8] focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60 cursor-pointer';
  const combinedClasses = `${baseClasses} ${VARIANT_CLASSES[variant] || VARIANT_CLASSES.primary} ${SIZE_CLASSES[size] || SIZE_CLASSES.md} ${className}`.trim();

  if (to) {
    return (
      <Link to={to} className={combinedClasses} {...props}>
        {children}
      </Link>
    );
  }

  return (
    <button type={type} className={combinedClasses} {...props}>
      {children}
    </button>
  );
}

export default Button;
