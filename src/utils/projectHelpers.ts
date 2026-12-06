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

function formatLatLngPair(lat: number, lng: number): string {
  const latDir = lat >= 0 ? 'N' : 'S';
  const lngDir = lng >= 0 ? 'E' : 'W';
  return `${Math.abs(lat).toFixed(4)}° ${latDir}, ${Math.abs(lng).toFixed(4)}° ${lngDir}`;
}

export interface ParsedGoogleMapsUrl {
  coordinates: string | null;
  locationName: string | null;
  rawLatLng: { lat: number; lng: number } | null;
  searchQuery: string | null;
  isShortLink: boolean;
}

function cleanMapsLabel(raw: string): string {
  const withSpaces = raw.replace(/\+/g, ' ');
  try {
    return decodeURIComponent(withSpaces).replace(/\s+/g, ' ').trim();
  } catch {
    return withSpaces.replace(/\s+/g, ' ').trim();
  }
}

function isPlainCoordString(text: string): boolean {
  return /^-?\d+(?:\.\d+)?\s*,\s*-?\d+(?:\.\d+)?$/.test(text.trim());
}

/**
 * Extracts coordinates and place/query string directly from a Google Maps URL or pasted share text.
 */
export function parseGoogleMapsUrl(input: string): ParsedGoogleMapsUrl {
  const raw = input.trim();
  if (!raw) {
    return {
      coordinates: null,
      locationName: null,
      rawLatLng: null,
      searchQuery: null,
      isShortLink: false,
    };
  }

  // Support share text containing a URL anywhere inside (e.g. mobile Share copy)
  const embeddedUrlMatch = /https?:\/\/[^\s]+/i.exec(raw);
  const trimmed = embeddedUrlMatch ? embeddedUrlMatch[0] : raw;
  const decodedUrl = (() => {
    try {
      return decodeURIComponent(trimmed);
    } catch {
      return trimmed;
    }
  })();

  const isShortLink =
    /(?:^https?:\/\/)?(?:maps\.app\.goo\.gl|goo\.gl\/maps|g\.co)\//i.test(trimmed);

  let rawLatLng: { lat: number; lng: number } | null = null;
  let coordinates: string | null = null;

  const coordPatterns = [
    /@(-?\d+(?:\.\d+)?),\s*(-?\d+(?:\.\d+)?)/,
    /[?&](?:q|ll|center|sll|destination|query)=(-?\d+(?:\.\d+)?),\s*(-?\d+(?:\.\d+)?)/,
    /!3d(-?\d+(?:\.\d+)?)!4d(-?\d+(?:\.\d+)?)/,
    /^(-?\d+(?:\.\d+)?),\s*(-?\d+(?:\.\d+)?)$/,
  ];

  for (const source of [decodedUrl, trimmed]) {
    for (const regex of coordPatterns) {
      const match = regex.exec(source);
      if (match) {
        const lat = Number(match[1]);
        const lng = Number(match[2]);
        if (
          Number.isFinite(lat) &&
          Number.isFinite(lng) &&
          lat >= -90 &&
          lat <= 90 &&
          lng >= -180 &&
          lng <= 180
        ) {
          rawLatLng = { lat, lng };
          coordinates = formatLatLngPair(lat, lng);
          break;
        }
      }
    }
    if (coordinates) break;
  }

  let locationName: string | null = null;
  let searchQuery: string | null = null;

  const placeMatch = /\/maps\/place\/([^/@?#]+)/i.exec(trimmed);
  if (placeMatch?.[1]) {
    const decoded = cleanMapsLabel(placeMatch[1]);
    if (decoded && !isPlainCoordString(decoded)) {
      locationName = decoded;
      searchQuery = decoded;
    }
  }

  if (!locationName) {
    const queryMatch = /[?&](?:q|query|destination)=([^&#]+)/i.exec(trimmed);
    if (queryMatch?.[1]) {
      const decoded = cleanMapsLabel(queryMatch[1]);
      if (decoded && !isPlainCoordString(decoded)) {
        locationName = decoded;
        searchQuery = decoded;
      }
    }
  }

  return {
    coordinates,
    locationName,
    rawLatLng,
    searchQuery,
    isShortLink,
  };
}

export function extractCoordsFromGoogleMapsUrl(url: string): string | null {
  return parseGoogleMapsUrl(url).coordinates;
}

function formatNominatimAddress(data: {
  name?: string;
  display_name?: string;
  address?: Record<string, string | undefined>;
}): string | null {
  const addr = data.address;
  if (addr) {
    const rawParts = [
      addr.neighbourhood || addr.suburb || addr.industrial || addr.commercial || addr.road,
      addr.city || addr.town || addr.village || addr.state_district || addr.county,
      addr.state,
    ];
    const unique: string[] = [];
    const seen = new Set<string>();
    for (const part of rawParts) {
      const clean = part?.trim();
      if (clean && !seen.has(clean.toLowerCase())) {
        seen.add(clean.toLowerCase());
        unique.push(clean);
      }
    }
    if (unique.length > 0) {
      return unique.slice(0, 3).join(', ');
    }
  }

  if (data.display_name) {
    const short = data.display_name
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean)
      .slice(0, 2)
      .join(', ');
    if (short) return short;
  }

  return data.name?.trim() || null;
}

async function resolveViaDevServer(
  rawUrl: string,
  signal?: AbortSignal
): Promise<{
  resolvedUrl?: string | null;
  locationName?: string | null;
  coordinates?: string | null;
} | null> {
  if (!/^https?:\/\//i.test(rawUrl.trim())) return null;
  try {
    const res = await fetch(
      `/api/resolve-maps?url=${encodeURIComponent(rawUrl.trim())}`,
      { signal }
    );
    if (!res.ok) return null;
    const data = (await res.json()) as {
      resolvedUrl?: string | null;
      locationName?: string | null;
      coordinates?: string | null;
    };
    return data;
  } catch {
    return null;
  }
}

async function reverseGeocodeFallback(
  lat: number,
  lng: number,
  signal?: AbortSignal
): Promise<string | null> {
  try {
    const res = await fetch(
      `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${encodeURIComponent(
        String(lat)
      )}&lon=${encodeURIComponent(String(lng))}&zoom=14&accept-language=en`,
      { signal }
    );
    if (res.ok) {
      const json = (await res.json()) as {
        name?: string;
        display_name?: string;
        address?: Record<string, string | undefined>;
      };
      const formatted = formatNominatimAddress(json);
      if (formatted) return formatted;
    }
  } catch {
    // Fall through to secondary CORS geocoder
  }

  try {
    const res = await fetch(
      `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${encodeURIComponent(
        String(lat)
      )}&longitude=${encodeURIComponent(String(lng))}&localityLanguage=en`,
      { signal }
    );
    if (!res.ok) return null;
    const data = (await res.json()) as {
      locality?: string;
      city?: string;
      principalSubdivision?: string;
    };
    const parts = [data.locality, data.city, data.principalSubdivision];
    const unique: string[] = [];
    const seen = new Set<string>();
    for (const p of parts) {
      const clean = p?.trim();
      if (clean && !seen.has(clean.toLowerCase())) {
        seen.add(clean.toLowerCase());
        unique.push(clean);
      }
    }
    return unique.length > 0 ? unique.slice(0, 3).join(', ') : null;
  } catch {
    return null;
  }
}

/**
 * Resolves human-readable address & coordinates from full or short Google Maps links.
 */
export async function lookupGoogleMapsLocation(
  rawInput: string,
  parsed: ParsedGoogleMapsUrl,
  signal?: AbortSignal
): Promise<{
  locationName?: string;
  coordinates?: string;
  resolvedUrl?: string;
} | null> {
  const embeddedUrl = /https?:\/\/[^\s]+/i.exec(rawInput.trim())?.[0] ?? rawInput.trim();

  // 1. Try local Vite /api/resolve-maps resolver first (handles maps.app.goo.gl redirects & HTML tags)
  if (/^https?:\/\//i.test(embeddedUrl)) {
    const serverRes = await resolveViaDevServer(embeddedUrl, signal);
    if (serverRes && (serverRes.locationName || serverRes.coordinates)) {
      return {
        locationName: serverRes.locationName ?? undefined,
        coordinates: serverRes.coordinates ?? undefined,
        resolvedUrl: serverRes.resolvedUrl ?? undefined,
      };
    }
  }

  if (parsed.isShortLink) return null;

  try {
    if (parsed.rawLatLng && !parsed.locationName) {
      const locationName = await reverseGeocodeFallback(
        parsed.rawLatLng.lat,
        parsed.rawLatLng.lng,
        signal
      );
      return locationName ? { locationName } : null;
    }

    if (!parsed.rawLatLng && parsed.searchQuery) {
      const res = await fetch(
        `https://nominatim.openstreetmap.org/search?format=jsonv2&limit=1&addressdetails=1&accept-language=en&q=${encodeURIComponent(
          parsed.searchQuery
        )}`,
        { signal }
      );
      if (!res.ok) return null;
      const list = (await res.json()) as Array<{
        lat?: string;
        lon?: string;
        name?: string;
        display_name?: string;
        address?: Record<string, string | undefined>;
      }>;
      const top = list[0];
      if (!top) return null;
      const lat = Number(top.lat);
      const lng = Number(top.lon);
      const coordinates =
        Number.isFinite(lat) && Number.isFinite(lng)
          ? formatLatLngPair(lat, lng)
          : undefined;
      const locationName = formatNominatimAddress(top) ?? undefined;
      return coordinates || locationName ? { coordinates, locationName } : null;
    }
  } catch {
    return null;
  }

  return null;
}

export function buildGoogleMapsUrl(
  location?: string,
  coordinates?: string,
  rawUrl?: string
): string | null {
  const cleanUrl = rawUrl?.trim();
  if (cleanUrl && /^https?:\/\//i.test(cleanUrl)) {
    return cleanUrl;
  }

  const query = location?.trim() || coordinates?.trim();
  if (!query) return null;

  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;
}
