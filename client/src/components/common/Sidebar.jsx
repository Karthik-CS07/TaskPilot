import {
  BarChart3,
  Bot,
  CheckSquare,
  Columns3,
  FolderKanban,
  LayoutDashboard,
  PanelLeftClose,
  PanelLeftOpen,
  Settings,
  Users,
  X,
} from 'lucide-react';
import { NavLink } from 'react-router-dom';
import BrandLogo from './BrandLogo';

const NAV_ITEMS = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/tasks', label: 'My Tasks', icon: CheckSquare },
  { to: '/projects', label: 'Projects', icon: FolderKanban },
  { to: '/kanban', label: 'Kanban Board', icon: Columns3 },
  { to: '/ai-assistant', label: 'AI Assistant', icon: Bot },
  { to: '/analytics', label: 'Analytics', icon: BarChart3 },
  { to: '/team', label: 'Team Workspace', icon: Users },
  { to: '/settings', label: 'Settings', icon: Settings },
];

/**
 * Responsive white application sidebar with desktop collapse and mobile drawer support.
 */
function Sidebar({
  collapsed = false,
  onToggleCollapse,
  mobileOpen = false,
  onCloseMobile,
}) {
  const renderNavLinks = (isCollapsed) => (
    <nav aria-label="Workspace navigation" className="flex-1 space-y-1 px-3 py-4">
      {NAV_ITEMS.map((item) => {
        const Icon = item.icon;
        return (
          <NavLink
            key={item.to}
            to={item.to}
            onClick={onCloseMobile}
            title={isCollapsed ? item.label : undefined}
            className={({ isActive }) =>
              `group relative flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors ${
                isActive
                  ? 'bg-[#6257E8]/10 text-[#6257E8]'
                  : 'text-[#737987] hover:bg-[#F7F8FC] hover:text-[#171923]'
              } ${isCollapsed ? 'justify-center' : ''}`
            }
          >
            {({ isActive }) => (
              <>
                {isActive ? (
                  <span
                    className="absolute top-2 bottom-2 left-0 w-1 rounded-r-full bg-[#6257E8]"
                    aria-hidden="true"
                  />
                ) : null}
                <Icon
                  className={`h-[18px] w-[18px] shrink-0 ${
                    isActive
                      ? 'text-[#6257E8]'
                      : 'text-[#737987] group-hover:text-[#171923]'
                  }`}
                  aria-hidden="true"
                />
                {!isCollapsed ? <span>{item.label}</span> : null}
              </>
            )}
          </NavLink>
        );
      })}
    </nav>
  );

  return (
    <>
      {/* Desktop sidebar */}
      <aside
        className={`hidden shrink-0 flex-col border-r border-[#E7E9F0] bg-white transition-all duration-200 lg:flex ${
          collapsed ? 'w-[76px]' : 'w-64'
        }`}
      >
        <div
          className={`flex h-16 items-center border-b border-[#E7E9F0] px-4 ${
            collapsed ? 'justify-center' : 'justify-between'
          }`}
        >
          <BrandLogo to="/dashboard" collapsed={collapsed} />
          {!collapsed ? (
            <button
              type="button"
              onClick={onToggleCollapse}
              aria-label="Collapse sidebar"
              className="rounded-lg p-1.5 text-[#737987] hover:bg-[#F7F8FC] hover:text-[#171923]"
            >
              <PanelLeftClose className="h-4 w-4" aria-hidden="true" />
            </button>
          ) : null}
        </div>

        {renderNavLinks(collapsed)}

        {collapsed ? (
          <div className="border-t border-[#E7E9F0] p-3 text-center">
            <button
              type="button"
              onClick={onToggleCollapse}
              aria-label="Expand sidebar"
              className="inline-flex rounded-lg p-2 text-[#737987] hover:bg-[#F7F8FC] hover:text-[#171923]"
            >
              <PanelLeftOpen className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        ) : null}
      </aside>

      {/* Mobile slide-over drawer */}
      {mobileOpen ? (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-[#171923]/40"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <aside className="relative z-10 flex w-72 max-w-[85vw] flex-col border-r border-[#E7E9F0] bg-white shadow-xl">
            <div className="flex h-16 items-center justify-between border-b border-[#E7E9F0] px-4">
              <BrandLogo to="/dashboard" />
              <button
                type="button"
                onClick={onCloseMobile}
                aria-label="Close navigation menu"
                className="rounded-lg p-1.5 text-[#737987] hover:bg-[#F7F8FC] hover:text-[#171923]"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>
            {renderNavLinks(false)}
          </aside>
        </div>
      ) : null}
    </>
  );
}

export default Sidebar;
