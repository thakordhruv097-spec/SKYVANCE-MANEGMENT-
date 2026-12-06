import React from 'react';

interface IconProps {
  size?: number;
  stroke?: string;
  strokeWidth?: number;
  className?: string;
}

export const LogoMarkIcon: React.FC<IconProps> = ({ size = 38 }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 100 100"
    fill="none"
    aria-hidden="true"
  >
    <defs>
      <radialGradient id="sv-icon-bg" cx="50%" cy="44%" r="60%">
        <stop offset="0%" stopColor="#282828" />
        <stop offset="62%" stopColor="#171717" />
        <stop offset="100%" stopColor="#0E0E0E" />
      </radialGradient>
      <linearGradient id="sv-logo-silver" x1="12%" y1="18%" x2="88%" y2="85%">
        <stop offset="0%" stopColor="#C9CDD3" />
        <stop offset="28%" stopColor="#FFFFFF" />
        <stop offset="50%" stopColor="#C9CDD3" />
        <stop offset="72%" stopColor="#F2F3F5" />
        <stop offset="92%" stopColor="#8C9199" />
        <stop offset="100%" stopColor="#C9CDD3" />
      </linearGradient>
      <linearGradient id="sv-chevron-silver" x1="15%" y1="15%" x2="85%" y2="90%">
        <stop offset="0%" stopColor="#FFFFFF" />
        <stop offset="48%" stopColor="#F2F3F5" />
        <stop offset="82%" stopColor="#C9CDD3" />
        <stop offset="100%" stopColor="#8C9199" />
      </linearGradient>
    </defs>
    <rect width="100" height="100" rx="24" fill="url(#sv-icon-bg)" />
    {/* Outer tapered flat-top A-arch */}
    <path
      d="M44.2 27.2 H55.8 L75.3 74.5 H62.7 L50 43 L37.3 74.5 H24.7 Z"
      fill="url(#sv-logo-silver)"
      stroke="url(#sv-logo-silver)"
      strokeWidth="1.2"
      strokeLinejoin="round"
    />
    {/* Inner rounded-cap chevron */}
    <path
      d="M44.7 66.5 L50 60.8 L55.3 66.5"
      stroke="url(#sv-chevron-silver)"
      strokeWidth="5.2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

export const DashboardIcon: React.FC<IconProps> = ({
  size = 22,
  stroke = 'currentColor',
  strokeWidth = 2,
}) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke={stroke}
    strokeWidth={strokeWidth}
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <rect x="4" y="4" width="7" height="7" rx="1.5" />
    <rect x="13" y="4" width="7" height="7" rx="1.5" />
    <rect x="4" y="13" width="7" height="7" rx="1.5" />
    <rect x="13" y="13" width="7" height="7" rx="1.5" />
  </svg>
);

export const ProjectsIcon: React.FC<IconProps> = ({
  size = 22,
  stroke = 'currentColor',
  strokeWidth = 2,
}) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke={stroke}
    strokeWidth={strokeWidth}
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7z" />
  </svg>
);

export const ClientsIcon: React.FC<IconProps> = ({
  size = 22,
  stroke = 'currentColor',
  strokeWidth = 2,
}) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke={stroke}
    strokeWidth={strokeWidth}
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <circle cx="9" cy="8" r="3.5" />
    <path d="M2.5 20c.8-3.6 3.3-5.5 6.5-5.5s5.7 1.9 6.5 5.5M16 4.5a3.5 3.5 0 0 1 0 7M18 14.8c1.8.7 3 2.4 3.5 5.2" />
  </svg>
);

export const TasksIcon: React.FC<IconProps> = ({
  size = 22,
  stroke = 'currentColor',
  strokeWidth = 2,
}) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke={stroke}
    strokeWidth={strokeWidth}
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <rect x="4" y="4" width="16" height="16" rx="3" />
    <path d="M8 12l3 3 5-6" />
  </svg>
);

export const InvoicesIcon: React.FC<IconProps> = ({
  size = 22,
  stroke = 'currentColor',
  strokeWidth = 2,
}) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke={stroke}
    strokeWidth={strokeWidth}
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d="M6 3h12v18l-3-2-3 2-3-2-3 2V3zM9 8h6M9 12h6" />
  </svg>
);

export const ReportsIcon: React.FC<IconProps> = ({
  size = 22,
  stroke = 'currentColor',
  strokeWidth = 2,
}) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke={stroke}
    strokeWidth={strokeWidth}
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d="M4 20V10M10 20V4M16 20v-8M22 20H2" />
  </svg>
);

export const SettingsIcon: React.FC<IconProps> = ({
  size = 22,
  stroke = 'currentColor',
  strokeWidth = 2,
}) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke={stroke}
    strokeWidth={strokeWidth}
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <circle cx="12" cy="12" r="3" />
    <path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M4.9 19.1L7 17M17 7l2.1-2.1" />
  </svg>
);

export const LogoutIcon: React.FC<IconProps> = ({
  size = 22,
  stroke = 'currentColor',
  strokeWidth = 2,
}) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke={stroke}
    strokeWidth={strokeWidth}
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d="M10 4H6a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h4M15 8l4 4-4 4M19 12H9" />
  </svg>
);

export const SearchIcon: React.FC<IconProps> = ({
  size = 20,
  stroke = '#8C9199',
  strokeWidth = 2,
}) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke={stroke}
    strokeWidth={strokeWidth}
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <circle cx="11" cy="11" r="7" />
    <path d="M20 20l-4-4" />
  </svg>
);

export const BellIcon: React.FC<IconProps> = ({
  size = 22,
  stroke = '#F2F3F5',
  strokeWidth = 2,
}) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke={stroke}
    strokeWidth={strokeWidth}
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d="M6 17V11a6 6 0 0 1 12 0v6l2 2H4l2-2zM10 21h4" />
  </svg>
);

export const PlusIcon: React.FC<IconProps> = ({
  size = 20,
  stroke = '#0E0E0E',
  strokeWidth = 2.2,
}) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke={stroke}
    strokeWidth={strokeWidth}
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d="M12 5v14M5 12h14" />
  </svg>
);

export const ArrowUpIcon: React.FC<IconProps> = ({
  size = 12,
  stroke = '#A7F3D0',
  strokeWidth = 2.2,
}) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke={stroke}
    strokeWidth={strokeWidth}
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d="M12 19V5M6 11l6-6 6 6" />
  </svg>
);

export const MonitorIcon: React.FC<IconProps> = ({
  size = 22,
  stroke = '#F2F3F5',
  strokeWidth = 2,
}) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke={stroke}
    strokeWidth={strokeWidth}
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <rect x="3" y="4" width="18" height="12" rx="2" />
    <path d="M8 20h8M12 16v4" />
  </svg>
);

export const GlobeIcon: React.FC<IconProps> = ({
  size = 22,
  stroke = '#F2F3F5',
  strokeWidth = 2,
}) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke={stroke}
    strokeWidth={strokeWidth}
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <circle cx="12" cy="12" r="9" />
    <path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18" />
  </svg>
);

export const SmartphoneIcon: React.FC<IconProps> = ({
  size = 22,
  stroke = '#F2F3F5',
  strokeWidth = 2,
}) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke={stroke}
    strokeWidth={strokeWidth}
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <rect x="7" y="3" width="10" height="18" rx="2.5" />
    <path d="M11 18h2" />
  </svg>
);

export const CalendarIcon: React.FC<IconProps> = ({
  size = 16,
  stroke = '#8C9199',
  strokeWidth = 2,
}) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke={stroke}
    strokeWidth={strokeWidth}
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <rect x="4" y="5" width="16" height="15" rx="3" />
    <path d="M4 10h16M9 3v4M15 3v4" />
  </svg>
);

export const KebabIcon: React.FC<{ size?: number; fill?: string }> = ({
  size = 20,
  fill = '#8C9199',
}) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill={fill} aria-hidden="true">
    <circle cx="12" cy="5" r="1.8" />
    <circle cx="12" cy="12" r="1.8" />
    <circle cx="12" cy="19" r="1.8" />
  </svg>
);

export const CheckIcon: React.FC<IconProps> = ({
  size = 14,
  stroke = '#0E0E0E',
  strokeWidth = 3.5,
}) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke={stroke}
    strokeWidth={strokeWidth}
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d="M5 12.5l4.5 4.5L19 7.5" />
  </svg>
);
