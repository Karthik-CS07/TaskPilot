import {
  Bell,
  Check,
  ChevronDown,
  LogOut,
  Menu,
  Search,
  Settings,
} from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import {
  getNotifications,
  markNotificationRead,
} from '../../services/notificationService';
import { formatRelativeTime, getInitials } from '../../utils/formatters';

/**
 * Top white application bar with global search, live notifications, and user profile menu.
 */
function Navbar({ onOpenMobileMenu }) {
  const { user, logout, showNotification } = useAuth();
  const navigate = useNavigate();

  const [searchQuery, setSearchQuery] = useState('');
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loadingNotifs, setLoadingNotifs] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const notifRef = useRef(null);
  const profileRef = useRef(null);

  const loadNotifications = useCallback(async () => {
    setLoadingNotifs(true);
    try {
      const data = await getNotifications({ limit: 8 });
      setNotifications(data.notifications || []);
      setUnreadCount(data.unreadCount ?? 0);
    } catch {
      // Non-blocking in navbar
    } finally {
      setLoadingNotifs(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    getNotifications({ limit: 8 })
      .then((data) => {
        if (!active) return;
        setNotifications(data.notifications || []);
        setUnreadCount(data.unreadCount ?? 0);
      })
      .catch(() => {});

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    const handleOutsideClick = (event) => {
      if (notifRef.current && !notifRef.current.contains(event.target)) {
        setNotifOpen(false);
      }
      if (profileRef.current && !profileRef.current.contains(event.target)) {
        setProfileOpen(false);
      }
    };

    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, []);

  const handleGlobalSearch = (event) => {
    event.preventDefault();
    const trimmed = searchQuery.trim();
    if (!trimmed) {
      navigate('/tasks');
      return;
    }
    navigate(`/tasks?search=${encodeURIComponent(trimmed)}`);
  };

  const handleMarkAsRead = async (notificationId) => {
    try {
      await markNotificationRead(notificationId);
      setNotifications((prev) =>
        prev.map((n) => (n._id === notificationId ? { ...n, isRead: true } : n))
      );
      setUnreadCount((prev) => Math.max(0, prev - 1));
    } catch {
      showNotification('error', 'Failed to mark notification as read.');
    }
  };

  const handleLogout = async () => {
    setIsLoggingOut(true);
    try {
      await logout();
      setProfileOpen(false);
      navigate('/login');
    } finally {
      setIsLoggingOut(false);
    }
  };

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b border-[#E7E9F0] bg-white px-4 sm:px-6">
      <div className="flex flex-1 items-center gap-3">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          aria-label="Open navigation menu"
          className="rounded-lg p-2 text-[#737987] hover:bg-[#F7F8FC] hover:text-[#171923] lg:hidden"
        >
          <Menu className="h-5 w-5" aria-hidden="true" />
        </button>

        <form onSubmit={handleGlobalSearch} className="relative w-full max-w-md">
          <Search
            className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#737987]"
            aria-hidden="true"
          />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search tasks across projects..."
            aria-label="Global task search"
            className="w-full rounded-xl border border-[#E7E9F0] bg-[#F7F8FC] py-2 pr-3 pl-9 text-sm text-[#171923] placeholder:text-[#737987] focus:border-[#6257E8] focus:bg-white focus:ring-2 focus:ring-[#6257E8]/15 focus:outline-none"
          />
        </form>
      </div>

      <div className="flex items-center gap-2 sm:gap-3">
        {/* Notifications dropdown */}
        <div className="relative" ref={notifRef}>
          <button
            type="button"
            onClick={() => {
              const next = !notifOpen;
              setNotifOpen(next);
              setProfileOpen(false);
              if (next) loadNotifications();
            }}
            aria-label="Open notifications"
            className="relative rounded-xl border border-[#E7E9F0] bg-white p-2 text-[#737987] hover:bg-[#F7F8FC] hover:text-[#171923]"
          >
            <Bell className="h-4 w-4" aria-hidden="true" />
            {unreadCount > 0 ? (
              <span className="absolute -top-1 -right-1 inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-[#6257E8] px-1 text-[10px] font-semibold text-white">
                {unreadCount > 9 ? '9+' : unreadCount}
              </span>
            ) : null}
          </button>

          {notifOpen ? (
            <div className="absolute right-0 mt-2 w-80 overflow-hidden rounded-2xl border border-[#E7E9F0] bg-white shadow-lg sm:w-96">
              <div className="flex items-center justify-between border-b border-[#E7E9F0] px-4 py-3">
                <h3 className="text-sm font-semibold text-[#171923]">Notifications</h3>
                <span className="text-xs font-medium text-[#6257E8]">
                  {unreadCount} unread
                </span>
              </div>

              <div className="max-h-80 divide-y divide-[#E7E9F0] overflow-y-auto">
                {loadingNotifs ? (
                  <p className="px-4 py-6 text-center text-sm text-[#737987]">
                    Loading notifications...
                  </p>
                ) : notifications.length === 0 ? (
                  <p className="px-4 py-6 text-center text-sm text-[#737987]">
                    You have no notifications yet.
                  </p>
                ) : (
                  notifications.map((item) => (
                    <div
                      key={item._id}
                      className={`flex items-start justify-between gap-3 px-4 py-3 ${
                        item.isRead ? 'bg-white' : 'bg-[#6257E8]/[0.04]'
                      }`}
                    >
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-medium text-[#171923]">
                          {item.title}
                        </p>
                        <p className="mt-0.5 text-xs text-[#737987]">
                          {item.message}
                        </p>
                        <p className="mt-1 text-[11px] text-[#737987]">
                          {formatRelativeTime(item.createdAt)}
                        </p>
                      </div>

                      {!item.isRead ? (
                        <button
                          type="button"
                          onClick={() => handleMarkAsRead(item._id)}
                          title="Mark as read"
                          className="shrink-0 rounded-lg border border-[#E7E9F0] bg-white p-1.5 text-[#6257E8] hover:bg-[#6257E8]/10"
                        >
                          <Check className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                      ) : null}
                    </div>
                  ))
                )}
              </div>
            </div>
          ) : null}
        </div>

        {/* User profile dropdown */}
        <div className="relative" ref={profileRef}>
          <button
            type="button"
            onClick={() => {
              setProfileOpen((prev) => !prev);
              setNotifOpen(false);
            }}
            className="flex items-center gap-2.5 rounded-xl border border-[#E7E9F0] bg-white px-2.5 py-1.5 text-left hover:bg-[#F7F8FC]"
          >
            {user?.avatar ? (
              <img
                src={user.avatar}
                alt={user.name}
                className="h-7 w-7 rounded-full border border-[#E7E9F0] object-cover"
              />
            ) : (
              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#6257E8]/12 text-xs font-semibold text-[#6257E8]">
                {getInitials(user?.name)}
              </span>
            )}
            <span className="hidden text-sm font-medium text-[#171923] sm:inline">
              {user?.name}
            </span>
            <ChevronDown className="h-4 w-4 text-[#737987]" aria-hidden="true" />
          </button>

          {profileOpen ? (
            <div className="absolute right-0 mt-2 w-56 overflow-hidden rounded-2xl border border-[#E7E9F0] bg-white py-1.5 shadow-lg">
              <div className="border-b border-[#E7E9F0] px-4 py-2.5">
                <p className="truncate text-sm font-semibold text-[#171923]">
                  {user?.name}
                </p>
                <p className="truncate text-xs text-[#737987]">{user?.email}</p>
              </div>

              <Link
                to="/settings"
                onClick={() => setProfileOpen(false)}
                className="flex items-center gap-2.5 px-4 py-2 text-sm text-[#171923] hover:bg-[#F7F8FC]"
              >
                <Settings className="h-4 w-4 text-[#737987]" aria-hidden="true" />
                Settings &amp; Profile
              </Link>

              <button
                type="button"
                onClick={handleLogout}
                disabled={isLoggingOut}
                className="flex w-full items-center gap-2.5 px-4 py-2 text-left text-sm text-[#E05252] hover:bg-[#E05252]/8 disabled:opacity-60"
              >
                <LogOut className="h-4 w-4" aria-hidden="true" />
                {isLoggingOut ? 'Signing out...' : 'Logout'}
              </button>
            </div>
          ) : null}
        </div>
      </div>
    </header>
  );
}

export default Navbar;
