import React, { useEffect, useRef, useState } from 'react';
import { X } from 'lucide-react';
import { RECENT_CLIENTS_BADGES, USER_PROFILE } from '../data/mockData';
import type { NavSection } from '../types/dashboard';
import {
  ClientsIcon,
  DashboardIcon,
  InvoicesIcon,
  LogoMarkIcon,
  LogoutIcon,
  ProjectsIcon,
  ReportsIcon,
  SettingsIcon,
  TasksIcon,
  VaultIcon,
} from './Icons';

interface SidebarProps {
  activeSection: NavSection;
  onSelectSection: (section: NavSection) => void;
  onSelectRecentClient?: (filterTerm: string, fullName: string) => void;
  activeClientFilter?: string;
  onLogout: () => void;
  mobileOpen?: boolean;
  onCloseMobile?: () => void;
}

const NAV_ITEMS: {
  id: NavSection;
  label: string;
  Icon: React.FC<{ size?: number; stroke?: string }>;
}[] = [
  { id: 'dashboard', label: 'Dashboard', Icon: DashboardIcon },
  { id: 'projects', label: 'Projects', Icon: ProjectsIcon },
  { id: 'clients', label: 'Clients', Icon: ClientsIcon },
  { id: 'tasks', label: 'Tasks', Icon: TasksIcon },
  { id: 'invoices', label: 'Invoices', Icon: InvoicesIcon },
  { id: 'vault', label: 'Vault', Icon: VaultIcon },
  { id: 'reports', label: 'Reports', Icon: ReportsIcon },
  { id: 'settings', label: 'Settings', Icon: SettingsIcon },
];

interface SidebarContentProps {
  activeSection: NavSection;
  onSelectSection: (section: NavSection) => void;
  onSelectRecentClient?: (filterTerm: string, fullName: string) => void;
  activeClientFilter?: string;
  onLogout: () => void;
  expanded: boolean;
  showMobileClose?: boolean;
  onCloseMobile?: () => void;
}

const SidebarContent: React.FC<SidebarContentProps> = ({
  activeSection,
  onSelectSection,
  onSelectRecentClient,
  activeClientFilter = '',
  onLogout,
  expanded,
  showMobileClose,
  onCloseMobile,
}) => {
  const [hoveredClient, setHoveredClient] = useState<{
    label: string;
    status: string;
  } | null>(null);

  return (
    <>
      <div className="flex items-center justify-between gap-2">
        <div
          className={`lg flex-1 ${
            expanded ? 'justify-start' : 'justify-center px-0'
          }`}
        >
          <span className="lm">
            <LogoMarkIcon size={38} />
          </span>
          <span
            className={`overflow-hidden whitespace-nowrap transition-all duration-400 ease-[cubic-bezier(0.22,1,0.36,1)] ${
              expanded
                ? 'ml-2.5 max-w-[140px] opacity-100 delay-75'
                : 'ml-0 max-w-0 opacity-0'
            }`}
          >
            Skyvance
          </span>
        </div>
        {showMobileClose && onCloseMobile && (
          <button
            type="button"
            onClick={onCloseMobile}
            aria-label="Close navigation menu"
            className="mb-3 flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#282828] bg-[#1E1E1E] text-[#F2F3F5] hover:bg-[#282828]"
          >
            <X size={18} />
          </button>
        )}
      </div>

      <div className="pf">
        <span
          className={`av ${
            expanded
              ? 'h-[48px] w-[48px] text-[16px]'
              : 'h-[38px] w-[38px] text-[13px]'
          }`}
          title={!expanded ? `${USER_PROFILE.name} — ${USER_PROFILE.role}` : undefined}
        >
          {USER_PROFILE.initials}
        </span>
        <div
          className={`overflow-hidden whitespace-nowrap transition-all duration-400 ease-[cubic-bezier(0.22,1,0.36,1)] ${
            expanded
              ? 'mt-1 max-h-14 opacity-100 delay-75'
              : 'mt-0 max-h-0 opacity-0'
          }`}
        >
          <div className="text-[15px] font-extrabold text-[#FFFFFF]">
            {USER_PROFILE.name}
          </div>
          <div className="text-[12px] font-medium text-[#787878]">
            {USER_PROFILE.role}
          </div>
        </div>
      </div>

      <nav className="flex flex-col gap-0.5" aria-label="Primary navigation">
        {NAV_ITEMS.map(({ id, label, Icon }) => {
          const isActive = activeSection === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => onSelectSection(id)}
              title={!expanded ? label : undefined}
              aria-label={label}
              className={`nv ${isActive ? 'on' : ''} ${
                expanded
                  ? 'w-full justify-start gap-3 px-3.5'
                  : 'mx-auto w-[40px] justify-center gap-0 px-0'
              }`}
              aria-current={isActive ? 'page' : undefined}
            >
              <span className="flex shrink-0 items-center justify-center">
                <Icon size={20} stroke={isActive ? '#0E0E0E' : '#C9CDD3'} />
              </span>
              <span
                className={`overflow-hidden whitespace-nowrap transition-all duration-400 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                  expanded
                    ? 'max-w-[140px] opacity-100 delay-75'
                    : 'max-w-0 opacity-0'
                }`}
              >
                {label}
              </span>
            </button>
          );
        })}
      </nav>

      <div className="sl">
        <div
          className={`transition-all duration-400 ease-[cubic-bezier(0.22,1,0.36,1)] ${
            expanded
              ? 'max-h-28 overflow-visible pb-1.5 opacity-100 delay-75'
              : 'max-h-0 overflow-hidden pb-0 opacity-0'
          }`}
        >
          <div className="flex items-center">
            <span className="t whitespace-nowrap">RECENT CLIENTS</span>
          </div>

          <div
            className="client-dock"
            aria-label="Recent clients quick dock"
            onMouseLeave={() => setHoveredClient(null)}
          >
            {RECENT_CLIENTS_BADGES.map((badge) => {
              const isSelected =
                activeClientFilter.toLowerCase() === badge.filterTerm.toLowerCase();
              return (
                <button
                  key={badge.initials}
                  type="button"
                  onMouseEnter={() =>
                    setHoveredClient({ label: badge.name, status: badge.status })
                  }
                  onFocus={() =>
                    setHoveredClient({ label: badge.name, status: badge.status })
                  }
                  onClick={() =>
                    onSelectRecentClient?.(badge.filterTerm, badge.name)
                  }
                  title={`${badge.name} (${badge.status})`}
                  className={`client-tile ${isSelected ? 'active' : ''}`}
                >
                  <span>{badge.initials}</span>
                  <span
                    className="absolute right-0 top-0 h-2.5 w-2.5 rounded-full border-2 border-[#141414]"
                    style={{ background: badge.dotColor }}
                    aria-hidden="true"
                  />
                </button>
              );
            })}

            <button
              type="button"
              onMouseEnter={() =>
                setHoveredClient({ label: 'All 12 clients', status: 'View list' })
              }
              onFocus={() =>
                setHoveredClient({ label: 'All 12 clients', status: 'View list' })
              }
              onClick={() => onSelectSection('clients')}
              title="View all clients"
              className="client-tile client-tile-volt"
            >
              +8
            </button>
          </div>

          <div className="mt-1 flex h-4 items-center justify-between gap-2 overflow-hidden text-[11px] font-semibold">
            {hoveredClient && (
              <>
                <span className="truncate text-[#F2F3F5]">
                  {hoveredClient.label}
                </span>
                <span className="shrink-0 text-[#C0FF00]">
                  {hoveredClient.status}
                </span>
              </>
            )}
          </div>
        </div>

        <button
          type="button"
          onClick={onLogout}
          title={!expanded ? 'Logout' : undefined}
          aria-label="Logout"
          className={`nv ${
            expanded
              ? 'w-full justify-start gap-3 px-3.5'
              : 'mx-auto w-[40px] justify-center gap-0 px-0'
          }`}
        >
          <span className="flex shrink-0 items-center justify-center">
            <LogoutIcon size={20} stroke="#8C9199" />
          </span>
          <span
            className={`overflow-hidden whitespace-nowrap transition-all duration-400 ease-[cubic-bezier(0.22,1,0.36,1)] ${
              expanded
                ? 'max-w-[140px] opacity-100 delay-75'
                : 'max-w-0 opacity-0'
            }`}
          >
            Logout
          </span>
        </button>
      </div>
    </>
  );
};

export const Sidebar: React.FC<SidebarProps> = ({
  activeSection,
  onSelectSection,
  onSelectRecentClient,
  activeClientFilter,
  onLogout,
  mobileOpen = false,
  onCloseMobile,
}) => {
  const [expanded, setExpanded] = useState(false);
  const openTimerRef = useRef<number | null>(null);
  const closeTimerRef = useRef<number | null>(null);

  const clearTimers = () => {
    if (openTimerRef.current !== null) {
      window.clearTimeout(openTimerRef.current);
      openTimerRef.current = null;
    }
    if (closeTimerRef.current !== null) {
      window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
  };

  useEffect(() => {
    return () => clearTimers();
  }, []);

  const handleMouseEnter = () => {
    if (closeTimerRef.current !== null) {
      window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
    if (!expanded && openTimerRef.current === null) {
      openTimerRef.current = window.setTimeout(() => {
        setExpanded(true);
        openTimerRef.current = null;
      }, 150);
    }
  };

  const handleMouseLeave = () => {
    if (openTimerRef.current !== null) {
      window.clearTimeout(openTimerRef.current);
      openTimerRef.current = null;
    }
    if (closeTimerRef.current === null) {
      closeTimerRef.current = window.setTimeout(() => {
        setExpanded(false);
        closeTimerRef.current = null;
      }, 160);
    }
  };

  return (
    <>
      {/* Collapsed icon-rail slot in flex flow + deliberate smooth overlay expansion */}
      <aside
        className="relative z-30 hidden lg:block lg:h-screen lg:w-[88px] lg:shrink-0 xl:w-[92px]"
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
        onFocus={() => {
          clearTimers();
          setExpanded(true);
        }}
        onBlur={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
            clearTimers();
            setExpanded(false);
          }
        }}
      >
        <div
          className={`sd absolute bottom-2.5 left-3 top-2.5 overflow-x-hidden overflow-y-auto xl:bottom-3 xl:left-4 xl:top-3 ${
            expanded ? 'sd-expanded w-[240px]' : 'w-[72px]'
          }`}
        >
          <SidebarContent
            activeSection={activeSection}
            onSelectSection={onSelectSection}
            onSelectRecentClient={onSelectRecentClient}
            activeClientFilter={activeClientFilter}
            onLogout={onLogout}
            expanded={expanded}
          />
        </div>
      </aside>

      {mobileOpen && (
        <div
          className="fixed inset-0 z-50 flex bg-black/70 p-3 backdrop-blur-xs lg:hidden"
          onClick={onCloseMobile}
        >
          <aside
            className="sd sd-expanded h-full w-64 max-w-[85vw] overflow-y-auto shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <SidebarContent
              activeSection={activeSection}
              onSelectSection={(sec) => {
                onSelectSection(sec);
                onCloseMobile?.();
              }}
              onSelectRecentClient={(term, name) => {
                onSelectRecentClient?.(term, name);
                onCloseMobile?.();
              }}
              activeClientFilter={activeClientFilter}
              onLogout={() => {
                onLogout();
                onCloseMobile?.();
              }}
              expanded={true}
              onCloseMobile={onCloseMobile}
              showMobileClose
            />
          </aside>
        </div>
      )}
    </>
  );
};
