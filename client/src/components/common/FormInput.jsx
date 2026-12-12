import { Eye, EyeOff } from 'lucide-react';
import { useState } from 'react';

/**
 * Reusable form input supporting labels, leading icons, password visibility toggles, and field errors.
 */
function FormInput({
  id,
  name,
  label,
  type = 'text',
  value,
  onChange,
  placeholder,
  autoComplete,
  error,
  icon: Icon,
  disabled = false,
  required = false,
}) {
  const [showPassword, setShowPassword] = useState(false);
  const isPasswordField = type === 'password';
  const inputType = isPasswordField && showPassword ? 'text' : type;

  return (
    <div>
      <label
        htmlFor={id}
        className="mb-1.5 block text-sm font-medium text-[#171923]"
      >
        {label}
      </label>

      <div className="relative">
        {Icon ? (
          <span
            className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 text-[#737987]"
            aria-hidden="true"
          >
            <Icon className="h-4 w-4" />
          </span>
        ) : null}

        <input
          id={id}
          name={name}
          type={inputType}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          autoComplete={autoComplete}
          disabled={disabled}
          required={required}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? `${id}-error` : undefined}
          className={`w-full rounded-xl border bg-white py-2.5 text-sm text-[#171923] placeholder:text-[#737987]/80 focus:ring-2 focus:outline-none disabled:cursor-not-allowed disabled:bg-[#F7F8FC] ${
            Icon ? 'pl-10' : 'pl-3.5'
          } ${isPasswordField ? 'pr-10' : 'pr-3.5'} ${
            error
              ? 'border-[#E05252] focus:border-[#E05252] focus:ring-[#E05252]/15'
              : 'border-[#E7E9F0] focus:border-[#6257E8] focus:ring-[#6257E8]/15'
          }`}
        />

        {isPasswordField ? (
          <button
            type="button"
            onClick={() => setShowPassword((prev) => !prev)}
            aria-label={showPassword ? 'Hide password' : 'Show password'}
            className="absolute inset-y-0 right-0 flex items-center pr-3 text-[#737987] hover:text-[#171923] focus:outline-none focus-visible:text-[#6257E8]"
          >
            {showPassword ? (
              <EyeOff className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Eye className="h-4 w-4" aria-hidden="true" />
            )}
          </button>
        ) : null}
      </div>

      {error ? (
        <p id={`${id}-error`} className="mt-1.5 text-xs font-medium text-[#E05252]">
          {error}
        </p>
      ) : null}
    </div>
  );
}

export default FormInput;
