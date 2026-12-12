import { Loader2, Lock, Mail, User } from 'lucide-react';
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import AlertBanner from '../components/common/AlertBanner';
import Button from '../components/common/Button';
import FormInput from '../components/common/FormInput';
import { useAuth } from '../hooks/useAuth';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PASSWORD_STRENGTH_REGEX = /^(?=.*[A-Za-z])(?=.*\d).{8,}$/;

/**
 * Registration page with client-side validation, password strength check, and loading state.
 */
function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
  });
  const [fieldErrors, setFieldErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    setFieldErrors((prev) => ({ ...prev, [name]: '' }));
    setServerError('');
  };

  const validateForm = () => {
    const errors = {};
    const trimmedName = formData.name.trim();
    const trimmedEmail = formData.email.trim();

    if (!trimmedName) {
      errors.name = 'Full name is required.';
    } else if (trimmedName.length < 2 || trimmedName.length > 80) {
      errors.name = 'Name must be between 2 and 80 characters.';
    }

    if (!trimmedEmail) {
      errors.email = 'Email is required.';
    } else if (!EMAIL_REGEX.test(trimmedEmail)) {
      errors.email = 'Please enter a valid email address.';
    }

    if (!formData.password) {
      errors.password = 'Password is required.';
    } else if (!PASSWORD_STRENGTH_REGEX.test(formData.password)) {
      errors.password =
        'Use at least 8 characters with at least one letter and one number.';
    }

    if (!formData.confirmPassword) {
      errors.confirmPassword = 'Please confirm your password.';
    } else if (formData.password !== formData.confirmPassword) {
      errors.confirmPassword = 'Passwords do not match.';
    }

    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setServerError('');

    if (!validateForm()) {
      return;
    }

    setIsSubmitting(true);
    try {
      await register({
        name: formData.name.trim(),
        email: formData.email.trim().toLowerCase(),
        password: formData.password,
      });
      navigate('/dashboard', { replace: true });
    } catch (error) {
      setServerError(error.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="mx-auto flex max-w-md px-4 py-12 sm:px-6 sm:py-16">
      <div className="w-full rounded-2xl border border-[#E7E9F0] bg-white p-6 shadow-xs sm:p-8">
        <div className="mb-6 text-center">
          <h1 className="text-2xl font-bold tracking-tight text-[#171923]">
            Create your account
          </h1>
          <p className="mt-1.5 text-sm text-[#737987]">
            Start organizing projects and tasks with TaskPilot AI.
          </p>
        </div>

        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          <AlertBanner variant="error" message={serverError} />

          <FormInput
            id="register-name"
            name="name"
            label="Full name"
            type="text"
            icon={User}
            value={formData.name}
            onChange={handleChange}
            placeholder="Alex Morgan"
            autoComplete="name"
            error={fieldErrors.name}
            disabled={isSubmitting}
            required
          />

          <FormInput
            id="register-email"
            name="email"
            label="Email address"
            type="email"
            icon={Mail}
            value={formData.email}
            onChange={handleChange}
            placeholder="you@example.com"
            autoComplete="email"
            error={fieldErrors.email}
            disabled={isSubmitting}
            required
          />

          <FormInput
            id="register-password"
            name="password"
            label="Password"
            type="password"
            icon={Lock}
            value={formData.password}
            onChange={handleChange}
            placeholder="At least 8 characters (letters + numbers)"
            autoComplete="new-password"
            error={fieldErrors.password}
            disabled={isSubmitting}
            required
          />

          <FormInput
            id="register-confirm-password"
            name="confirmPassword"
            label="Confirm password"
            type="password"
            icon={Lock}
            value={formData.confirmPassword}
            onChange={handleChange}
            placeholder="Re-enter your password"
            autoComplete="new-password"
            error={fieldErrors.confirmPassword}
            disabled={isSubmitting}
            required
          />

          <Button
            type="submit"
            variant="primary"
            size="md"
            disabled={isSubmitting}
            className="mt-2 w-full"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                Creating account...
              </>
            ) : (
              'Create Account'
            )}
          </Button>
        </form>

        <p className="mt-6 text-center text-sm text-[#737987]">
          Already have an account?{' '}
          <Link
            to="/login"
            className="font-semibold text-[#6257E8] hover:text-[#5145CD]"
          >
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}

export default RegisterPage;
