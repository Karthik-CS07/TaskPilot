import {
  Bell,
  Image,
  Loader2,
  LogOut,
  Mail,
  ShieldCheck,
  User,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import AlertBanner from '../components/common/AlertBanner';
import Button from '../components/common/Button';
import FormInput from '../components/common/FormInput';
import { useAuth } from '../hooks/useAuth';
import { getNotifications } from '../services/notificationService';
import { formatDate, getInitials } from '../utils/formatters';

/**
 * Settings and Profile page backed by PUT /api/auth/profile and POST /api/auth/logout.
 */
function SettingsPage() {
  const { user, updateProfile, logout } = useAuth();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: user?.name || '',
    avatar: user?.avatar || '',
  });
  const [fieldErrors, setFieldErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    let active = true;
    getNotifications({ limit: 1 })
      .then((data) => {
        if (active) setUnreadCount(data.unreadCount ?? 0);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    setFieldErrors((prev) => ({ ...prev, [name]: '' }));
    setServerError('');
  };

  const validateForm = () => {
    const errors = {};
    const trimmedName = formData.name.trim();
    const trimmedAvatar = formData.avatar.trim();

    if (!trimmedName) {
      errors.name = 'Name is required.';
    } else if (trimmedName.length < 2 || trimmedName.length > 80) {
      errors.name = 'Name must be between 2 and 80 characters.';
    }

    if (trimmedAvatar && !/^https?:\/\/\S+$/i.test(trimmedAvatar)) {
      errors.avatar = 'Avatar must be a valid http:// or https:// URL.';
    }

    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setServerError('');

    if (!validateForm()) return;

    setIsSaving(true);
    try {
      const updated = await updateProfile({
        name: formData.name.trim(),
        avatar: formData.avatar.trim(),
      });
      setFormData({
        name: updated?.name || '',
        avatar: updated?.avatar || '',
      });
    } catch (error) {
      setServerError(error.message);
    } finally {
      setIsSaving(false);
    }
  };

  const handleLogout = async () => {
    setIsLoggingOut(true);
    try {
      await logout();
      navigate('/login');
    } finally {
      setIsLoggingOut(false);
    }
  };

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-[#171923]">
          Settings &amp; Profile
        </h1>
        <p className="mt-1 text-sm text-[#737987]">
          Manage your TaskPilot AI profile information and account session.
        </p>
      </div>

      {/* Account summary */}
      <section className="rounded-2xl border border-[#E7E9F0] bg-white p-6 shadow-2xs">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-4">
            {user?.avatar ? (
              <img
                src={user.avatar}
                alt={user.name}
                className="h-14 w-14 rounded-full border border-[#E7E9F0] object-cover"
              />
            ) : (
              <div className="flex h-14 w-14 items-center justify-center rounded-full bg-[#6257E8]/12 text-lg font-semibold text-[#6257E8]">
                {getInitials(user?.name)}
              </div>
            )}

            <div>
              <h2 className="text-lg font-semibold text-[#171923]">{user?.name}</h2>
              <div className="mt-1 flex flex-wrap items-center gap-3 text-sm text-[#737987]">
                <span className="inline-flex items-center gap-1.5">
                  <Mail className="h-3.5 w-3.5" aria-hidden="true" />
                  {user?.email}
                </span>
                <span className="inline-flex items-center gap-1 rounded-md bg-[#6257E8]/10 px-2 py-0.5 text-xs font-medium text-[#6257E8]">
                  <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                  {user?.role}
                </span>
              </div>
            </div>
          </div>

          <div className="text-xs text-[#737987]">
            Member since{' '}
            <span className="font-medium text-[#171923]">
              {formatDate(user?.createdAt, '—')}
            </span>
          </div>
        </div>
      </section>

      {/* Profile Settings Form */}
      <section className="rounded-2xl border border-[#E7E9F0] bg-white p-6 shadow-2xs">
        <h2 className="text-base font-semibold text-[#171923]">
          Profile Settings
        </h2>
        <p className="mt-1 text-sm text-[#737987]">
          Update your display name or profile picture URL.
        </p>

        <form onSubmit={handleSubmit} noValidate className="mt-5 space-y-4">
          <AlertBanner variant="error" message={serverError} />

          <FormInput
            id="settings-name"
            name="name"
            label="Full name"
            type="text"
            icon={User}
            value={formData.name}
            onChange={handleChange}
            placeholder="Your name"
            error={fieldErrors.name}
            disabled={isSaving}
            required
          />

          <FormInput
            id="settings-avatar"
            name="avatar"
            label="Profile picture URL (optional)"
            type="url"
            icon={Image}
            value={formData.avatar}
            onChange={handleChange}
            placeholder="https://example.com/avatar.png"
            error={fieldErrors.avatar}
            disabled={isSaving}
          />

          <div className="flex justify-end pt-2">
            <Button
              type="submit"
              variant="primary"
              size="md"
              disabled={isSaving}
            >
              {isSaving ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  Saving...
                </>
              ) : (
                'Save Changes'
              )}
            </Button>
          </div>
        </form>
      </section>

      {/* Application & Session Preferences */}
      <section className="rounded-2xl border border-[#E7E9F0] bg-white p-6 shadow-2xs">
        <h2 className="text-base font-semibold text-[#171923]">
          Application &amp; Notification Settings
        </h2>

        <div className="mt-4 space-y-4 text-sm">
          <div className="flex items-start justify-between gap-4 rounded-xl border border-[#E7E9F0] bg-[#F7F8FC] p-4">
            <div className="flex items-start gap-3">
              <Bell className="mt-0.5 h-4 w-4 text-[#6257E8]" aria-hidden="true" />
              <div>
                <p className="font-medium text-[#171923]">
                  In-App Task &amp; Project Notifications
                </p>
                <p className="mt-0.5 text-xs text-[#737987]">
                  You currently have <strong>{unreadCount}</strong> unread{' '}
                  {unreadCount === 1 ? 'notification' : 'notifications'}. Granular
                  email/push notification preference toggles are not yet exposed by
                  the backend API.
                </p>
              </div>
            </div>
          </div>

          <div className="flex flex-col justify-between gap-4 rounded-xl border border-[#E7E9F0] p-4 sm:flex-row sm:items-center">
            <div>
              <p className="font-medium text-[#171923]">Sign Out</p>
              <p className="text-xs text-[#737987]">
                End your current authenticated HTTP-only cookie session on this device.
              </p>
            </div>

            <Button
              variant="danger"
              size="sm"
              onClick={handleLogout}
              disabled={isLoggingOut}
            >
              <LogOut className="h-4 w-4" aria-hidden="true" />
              {isLoggingOut ? 'Signing out...' : 'Logout'}
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
}

export default SettingsPage;
