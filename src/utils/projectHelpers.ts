import type { ProjectCategory, ProjectItem, ProjectType } from '../types/dashboard';

const SHORT_MONTHS = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
] as const;

export const DEFAULT_START_ISO = '2026-12-06';

export function formatInrNumber(amount: number): string {
  const safe = Number.isFinite(amount) ? Math.max(0, Math.round(amount)) : 0;
  return safe.toLocaleString('en-IN');
}

export function formatInr(amount: number): string {
  return `₹${formatInrNumber(amount)}`;
}

/**
 * Formats ISO YYYY-MM-DD (or existing short display date) strictly as "25 Dec 2026".
 */
export function formatDisplayDate(input: string): string {
  const trimmed = input.trim();
  if (!trimmed) return '';

  const isoMatch = /^(\d{4})-(\d{2})-(\d{2})$/.exec(trimmed);
  if (isoMatch) {
    const year = isoMatch[1];
    const monthIndex = Number(isoMatch[2]) - 1;
    const day = isoMatch[3];
    const monthName = SHORT_MONTHS[monthIndex];
    if (monthName) {
      return `${day} ${monthName} ${year}`;
    }
  }

  const shortNoYear = /^(\d{1,2})\s+([A-Za-z]{3})$/.exec(trimmed);
  if (shortNoYear) {
    return `${shortNoYear[1].padStart(2, '0')} ${shortNoYear[2]} 2026`;
  }

  return trimmed;
}

/**
 * Parses "25 Dec 2026", "30 Dec", or "2026-12-25" to ISO "YYYY-MM-DD" for date inputs.
 */
export function parseToIsoDate(input?: string): string {
  if (!input) return '';
  const trimmed = input.trim();
  if (!trimmed) return '';

  if (/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) {
    return trimmed;
  }

  const displayMatch = /^(\d{1,2})\s+([A-Za-z]{3})(?:\s+(\d{4}))?$/.exec(trimmed);
  if (displayMatch) {
    const day = displayMatch[1].padStart(2, '0');
    const monthIdx = SHORT_MONTHS.findIndex(
      (m) => m.toLowerCase() === displayMatch[2].toLowerCase()
    );
    const year = displayMatch[3] ?? '2026';
    if (monthIdx >= 0) {
      const month = String(monthIdx + 1).padStart(2, '0');
      return `${year}-${month}-${day}`;
    }
  }

  return '';
}

/**
 * Computes integer days from startIso to deadlineIso using UTC calendar math.
 */
export function diffDaysFromStart(
  startIso: string,
  deadlineIso: string
): number | null {
  const startMatch = /^(\d{4})-(\d{2})-(\d{2})$/.exec(startIso);
  const endMatch = /^(\d{4})-(\d{2})-(\d{2})$/.exec(deadlineIso);
  if (!startMatch || !endMatch) return null;

  const startUtc = Date.UTC(
    Number(startMatch[1]),
    Number(startMatch[2]) - 1,
    Number(startMatch[3])
  );
  const endUtc = Date.UTC(
    Number(endMatch[1]),
    Number(endMatch[2]) - 1,
    Number(endMatch[3])
  );

  return Math.round((endUtc - startUtc) / 86_400_000);
}

export function mapTypeToCategoryAndIcon(type: ProjectType): {
  category: Exclude<ProjectCategory, 'All'>;
  iconType: ProjectItem['iconType'];
} {
  switch (type) {
    case 'Mobile app':
      return { category: 'App', iconType: 'smartphone' };
    case 'ERP / Software':
      return { category: 'ERP', iconType: 'monitor' };
    case 'Website':
    case 'Web app':
    case 'Other':
    default:
      return { category: 'Web', iconType: 'globe' };
  }
}

export function inferProjectType(project: ProjectItem): ProjectType {
  if (project.projectType) return project.projectType;
  if (project.category === 'ERP') return 'ERP / Software';
  if (project.category === 'App') return 'Mobile app';
  if (project.name.toLowerCase().includes('system')) return 'Web app';
  return 'Website';
}

export function getInitials(name: string): string {
  const parts = name
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (parts.length === 0) return 'TM';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}
