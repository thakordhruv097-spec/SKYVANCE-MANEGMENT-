import React, { useEffect, useRef, useState } from 'react';
import { Menu, X } from 'lucide-react';
import { USER_PROFILE } from '../data/mockData';
import type { NotificationItem } from '../types/dashboard';
import { BellIcon, PlusIcon, SearchIcon } from './Icons';
import { WordsPullUpMultiStyle } from './WordsPullUp';

interface TopBarProps {
  searchQuery: string;
  onSearchChange: (value: string) => void;
  onOpenNewProject: () => void;
  notifications: NotificationItem[];
  onMarkAllRead: () => void;
  onOpenMobileMenu: () => void;
  showDashboardControls?: boolean;
  showSearch?: boolean;
  searchPlaceholder?: string;
}

export const TopBar: React.FC<TopBarProps> = ({
  searchQuery,
  onSearchChange,
  onOpenNewProject,
  notifications,
  onMarkAllRead,
  onOpenMobileMenu,
  showDashboardControls = true,
  showSearch = true,
  searchPlaceholder = 'Search projects, clients...',
}) => {
  const [notifOpen, setNotifOpen] = useState(false);
  const notifRef = useRef<HTMLDivElement>(null);
  const unreadCount = notifications.filter((n) => n.unread).length;

  useEffect(() => {
    const handleOutsideClick = (event: MouseEvent) => {
      if (
        notifRef.current &&
        !notifRef.current.contains(event.target as Node)
      ) {
        setNotifOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, []);

  if (!showDashboardControls && !showSearch) {
    return (
      <div className="flex items-center lg:hidden">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          className="ib shrink-0"
          aria-label="Open navigation menu"
        >
          <Menu size={20} color="#F2F3F5" />
        </button>
      </div>
    );
  }

  return (
    <header
      className={`flex flex-wrap items-center gap-3 ${
        showDashboardControls
          ? 'justify-between'
          : 'justify-between lg:justify-end'
      }`}
    >
      <div
        className={`flex min-w-0 items-center gap-3 ${
          showDashboardControls ? '' : 'lg:hidden'
        }`}
      >
        <button
          type="button"
          onClick={onOpenMobileMenu}
          className="ib shrink-0 lg:hidden"
          aria-label="Open navigation menu"
        >
          <Menu size={20} color="#F2F3F5" />
        </button>
        {showDashboardControls && (
          <div className="min-w-0">
            <h1 className="hi m-0">
              <WordsPullUpMultiStyle
                segments={[
                  { text: 'Hello,' },
                  { text: USER_PROFILE.firstName, className: 'text-[#C0FF00]' },
                ]}
              />
            </h1>
          </div>
        )}
      </div>

      <div
        className={`flex items-center gap-2.5 ${
          showDashboardControls
            ? 'w-full flex-wrap sm:w-auto sm:flex-nowrap'
            : 'flex-1 sm:flex-initial'
        }`}
      >
        {showSearch && (
          <label
            className={`sr w-full ${
              showDashboardControls ? 'sm:w-64 lg:w-72' : 'sm:w-72 lg:w-80'
            }`}
          >
            <SearchIcon size={18} stroke="#8C9199" />
            <span className="sr-only">Search</span>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder={searchPlaceholder}
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => onSearchChange('')}
                aria-label="Clear search"
                className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[#8C9199] hover:bg-[#282828] hover:text-[#FFFFFF]"
              >
                <X size={14} />
              </button>
            )}
          </label>
        )}

        {showDashboardControls && (
          <div className="flex shrink-0 items-center gap-2.5">
            <div className="relative" ref={notifRef}>
              <button
                type="button"
                className="ib"
                aria-label="Notifications"
                aria-expanded={notifOpen}
                onClick={() => setNotifOpen((prev) => !prev)}
              >
                <BellIcon size={20} stroke="#F2F3F5" />
                {unreadCount > 0 && <i aria-hidden="true" />}
              </button>

              {notifOpen && (
                <div className="absolute left-0 top-[52px] z-40 w-[300px] max-w-[calc(100vw-2rem)] rounded-[22px] border border-[#282828] bg-[#161616] p-4 shadow-[0_18px_44px_rgba(0,0,0,0.75)] sm:left-auto sm:right-0">
                  <div className="mb-3 flex items-center justify-between">
                    <span className="text-[15px] font-extrabold text-[#FFFFFF]">
                      Notifications
                    </span>
                    {unreadCount > 0 && (
                      <button
                        type="button"
                        onClick={onMarkAllRead}
                        className="text-[12px] font-bold text-[#C9CDD3] hover:text-[#FFFFFF] hover:underline"
                      >
                        Mark all read
                      </button>
                    )}
                  </div>
                  <div className="flex flex-col divide-y divide-[#282828]">
                    {notifications.map((item) => (
                      <div key={item.id} className="py-2.5 first:pt-1 last:pb-1">
                        <div className="flex items-start justify-between gap-2">
                          <span className="text-[13.5px] font-bold text-[#F2F3F5]">
                            {item.title}
                          </span>
                          {item.unread && (
                            <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-[#C0FF00] shadow-[0_0_8px_rgba(192,255,0,0.65)]" />
                          )}
                        </div>
                        <p className="mt-0.5 text-[12.5px] font-medium text-[#8C9199]">
                          {item.subtitle}
                        </p>
                        <span className="mt-1 block text-[11px] font-semibold text-[#787878]">
                          {item.time}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <button type="button" className="nw" onClick={onOpenNewProject}>
              <PlusIcon size={18} stroke="#0E0E0E" />
              <span>New project</span>
            </button>
          </div>
        )}
      </div>
    </header>
  );
};
