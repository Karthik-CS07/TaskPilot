import { LayoutDashboard, LogOut } from 'lucide-react';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import BrandLogo from '../components/common/BrandLogo';
import Button from '../components/common/Button';
import { useAuth } from '../hooks/useAuth';

const CURRENT_YEAR = new Date().getFullYear();

/**
 * Shared public layout with auth-aware top navigation bar and footer.
 */
function PublicLayout({ children }) {
  const { isAuthenticated, logout } = useAuth();
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const navigate = useNavigate();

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
    <div className="flex min-h-screen flex-col bg-[#F7F8FC] text-[#171923]">
      <header className="sticky top-0 z-20 border-b border-[#E7E9F0] bg-white">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <BrandLogo />

          <nav aria-label="Primary navigation" className="flex items-center gap-3">
            {isAuthenticated ? (
              <>
                <Button to="/dashboard" variant="ghost" size="sm">
                  <LayoutDashboard className="h-4 w-4" aria-hidden="true" />
                  Dashboard
                </Button>
                <Button
                  onClick={handleLogout}
                  disabled={isLoggingOut}
                  variant="secondary"
                  size="sm"
                >
                  <LogOut className="h-4 w-4" aria-hidden="true" />
                  {isLoggingOut ? 'Signing out...' : 'Logout'}
                </Button>
              </>
            ) : (
              <>
                <Button to="/login" variant="ghost" size="sm">
                  Login
                </Button>
                <Button to="/register" variant="primary" size="sm">
                  Get Started
                </Button>
              </>
            )}
          </nav>
        </div>
      </header>

      <main className="flex-1">{children}</main>

      <footer className="border-t border-[#E7E9F0] bg-white">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-2 px-4 py-6 text-sm text-[#737987] sm:flex-row sm:px-6 lg:px-8">
          <p className="font-semibold text-[#171923]">TaskPilot AI</p>
          <p>Plan Smarter. Work Faster. Achieve More. &copy; {CURRENT_YEAR}</p>
        </div>
      </footer>
    </div>
  );
}

export default PublicLayout;
