import React, { useId } from 'react';

interface IconProps {
  size?: number;
  stroke?: string;
  strokeWidth?: number;
  className?: string;
}

export const LogoMarkIcon: React.FC<IconProps> = ({ size = 38 }) => {
  const uid = useId();
  const bgId = `sv-icon-bg-${uid}`;
  const silverId = `sv-logo-silver-${uid}`;

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 100 100"
      fill="none"
      aria-hidden="true"
    >
      <defs>
        <radialGradient id={bgId} cx="50%" cy="44%" r="62%">
          <stop offset="0%" stopColor="#282828" />
          <stop offset="64%" stopColor="#151515" />
          <stop offset="100%" stopColor="#0B0B0B" />
        </radialGradient>
        <linearGradient
          id={silverId}
          gradientUnits="userSpaceOnUse"
          x1="18"
          y1="24"
          x2="80"
          y2="76"
        >
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="28%" stopColor="#F2F3F5" />
          <stop offset="56%" stopColor="#C9CDD3" />
          <stop offset="82%" stopColor="#DDE0E5" />
          <stop offset="100%" stopColor="#9CA2AB" />
        </linearGradient>
      </defs>
      <rect width="100" height="100" rx="24" fill={`url(#${bgId})`} />
      <g
        transform="translate(50 50) scale(1.16) translate(-50 -50)"
        stroke={`url(#${silverId})`}
        strokeWidth="3.25"
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      >
        <path d="M 24.4 28.4 C 25.2 29.7 26.4 30.1 28.4 30.1 H 64.2 C 70.9 30.1 75.0 33.8 75.0 40.3" />
        <path d="M 24.4 28.4 C 24.4 33.4 27.6 35.8 33.6 35.8 H 48.0" />
        <path d="M 30.6 35.8 C 30.6 40.0 33.7 42.1 39.2 42.1 H 51.4" />
        <path d="M 36.2 42.1 C 36.4 46.0 39.2 47.9 44.5 47.9 H 56.0" />
        <path d="M 41.8 47.9 C 42.2 51.6 45.0 53.2 49.6 53.2 H 54.4 C 57.0 53.2 58.3 54.4 59.6 56.6 L 62.6 62.1" />
        <path d="M 67.3 41.2 C 66.0 38.6 62.1 38.5 61.4 41.6 C 60.7 44.8 64.8 47.6 68.3 51.5 C 72.0 55.6 73.2 60.8 71.5 66.2 C 69.5 72.1 62.4 74.2 57.3 69.1 L 49.9 60.3" />
      </g>
    </svg>
  );
};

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

export const ProjectsIcon: React.FC<IconProps & { accentColor?: string }> = ({
  size = 22,
  stroke = 'currentColor',
  strokeWidth = 2,
  accentColor,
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
    {accentColor && (
      <path d="M7.5 13.5h5" stroke={accentColor} strokeWidth={2} />
    )}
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

export const VaultIcon: React.FC<IconProps & { accentColor?: string }> = ({
  size = 22,
  stroke = 'currentColor',
  strokeWidth = 2,
  accentColor,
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
    <path d="M12 3l7 3v5c0 5-3.4 8.7-7 10-3.6-1.3-7-5-7-10V6l7-3z" />
    <rect
      x="9.5"
      y="10.5"
      width="5"
      height="4.5"
      rx="1"
      stroke={accentColor ?? stroke}
    />
    <path
      d="M10.5 10.5V9a1.5 1.5 0 0 1 3 0v1.5"
      stroke={accentColor ?? stroke}
    />
  </svg>
);
