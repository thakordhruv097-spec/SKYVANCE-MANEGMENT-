import { defineConfig, type Connect } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

const ALLOWED_MAPS_HOST =
  /^(?:maps\.app\.goo\.gl|goo\.gl|g\.co|maps\.google\.com|(?:www\.)?google\.(?:com|co\.in|co\.uk))$/i;

function formatLatLng(lat: number, lng: number): string {
  const latDir = lat >= 0 ? 'N' : 'S';
  const lngDir = lng >= 0 ? 'E' : 'W';
  return `${Math.abs(lat).toFixed(4)}° ${latDir}, ${Math.abs(lng).toFixed(4)}° ${lngDir}`;
}

function decodeLabel(raw: string): string {
  const spaced = raw.replace(/\+/g, ' ');
  try {
    return decodeURIComponent(spaced).replace(/\s+/g, ' ').trim();
  } catch {
    return spaced.replace(/\s+/g, ' ').trim();
  }
}

function extractFromUrlOrHtml(
  resolvedUrl: string,
  html: string
): {
  lat: number | null;
  lng: number | null;
  locationName: string | null;
} {
  let lat: number | null = null;
  let lng: number | null = null;
  let locationName: string | null = null;

  const decodedUrl = (() => {
    try {
      return decodeURIComponent(resolvedUrl);
    } catch {
      return resolvedUrl;
    }
  })();

  const placeMatch = /\/maps\/place\/([^/@?#]+)/i.exec(resolvedUrl);
  if (placeMatch?.[1]) {
    const label = decodeLabel(placeMatch[1]);
    if (label && !/^-?\d+(?:\.\d+)?\s*,\s*-?\d+(?:\.\d+)?$/.test(label)) {
      locationName = label;
    }
  }

  if (!locationName) {
    const qMatch = /[?&](?:q|query|destination)=([^&#]+)/i.exec(resolvedUrl);
    if (qMatch?.[1]) {
      const label = decodeLabel(qMatch[1]);
      if (label && !/^-?\d+(?:\.\d+)?\s*,\s*-?\d+(?:\.\d+)?$/.test(label)) {
        locationName = label;
      }
    }
  }

  const urlCoordPatterns = [
    /@(-?\d+(?:\.\d+)?),(-?\d+(?:\.\d+)?)/,
    /[?&](?:q|ll|center|sll|destination|query)=(-?\d+(?:\.\d+)?),\s*(-?\d+(?:\.\d+)?)/,
    /!3d(-?\d+(?:\.\d+)?)!4d(-?\d+(?:\.\d+)?)/,
  ];

  for (const source of [decodedUrl, html]) {
    for (const regex of urlCoordPatterns) {
      const m = regex.exec(source);
      if (m) {
        const parsedLat = Number(m[1]);
        const parsedLng = Number(m[2]);
        if (
          Number.isFinite(parsedLat) &&
          Number.isFinite(parsedLng) &&
          parsedLat >= -90 &&
          parsedLat <= 90 &&
          parsedLng >= -180 &&
          parsedLng <= 180
        ) {
          lat = parsedLat;
          lng = parsedLng;
          break;
        }
      }
    }
    if (lat !== null && lng !== null) break;
  }

  // Extract place title from Google Maps HTML meta og:title if URL lacked /place/
  if (!locationName && html) {
    const ogMatch =
      /<meta[^>]+property=["']og:title["'][^>]+content=["']([^"']+)["']/i.exec(
        html
      ) ??
      /<meta[^>]+content=["']([^"']+)["'][^>]+property=["']og:title["']/i.exec(
        html
      );
    const rawOg = ogMatch?.[1]
      ?.replace(/\s*·\s*Google Maps.*$/i, '')
      ?.replace(/\s*-\s*Google Maps.*$/i, '')
      ?.trim();
    if (
      rawOg &&
      !/^google maps$/i.test(rawOg) &&
      !/^-?\d+(?:\.\d+)?°/.test(rawOg)
    ) {
      locationName = rawOg
        .replace(/&#39;/g, "'")
        .replace(/&amp;/g, '&')
        .replace(/&quot;/g, '"');
    }
  }

  return { lat, lng, locationName };
}

async function reverseGeocodeServer(
  lat: number,
  lng: number
): Promise<string | null> {
  try {
    const res = await fetch(
      `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${lat}&lon=${lng}&zoom=14&accept-language=en`,
      {
        headers: { 'User-Agent': 'SkyvanceDashboard/1.0' },
        signal: AbortSignal.timeout(5000),
      }
    );
    if (!res.ok) return null;
    const json = (await res.json()) as {
      display_name?: string;
      address?: Record<string, string | undefined>;
    };
    const addr = json.address;
    if (addr) {
      const parts = [
        addr.neighbourhood || addr.suburb || addr.industrial || addr.road,
        addr.city || addr.town || addr.village || addr.state_district || addr.county,
        addr.state,
      ];
      const out: string[] = [];
      const seen = new Set<string>();
      for (const p of parts) {
        const clean = p?.trim();
        if (clean && !seen.has(clean.toLowerCase())) {
          seen.add(clean.toLowerCase());
          out.push(clean);
        }
      }
      if (out.length > 0) return out.slice(0, 3).join(', ');
    }
    if (json.display_name) {
      return json.display_name
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean)
        .slice(0, 2)
        .join(', ');
    }
  } catch {
    return null;
  }
  return null;
}

const mapsResolverMiddleware: Connect.NextHandleFunction = async (
  req,
  res,
  next
) => {
  const rawReqUrl = (req as { url?: string }).url;
  if (!rawReqUrl?.startsWith('/api/resolve-maps')) {
    next();
    return;
  }

  const httpRes = res as unknown as {
    setHeader(name: string, value: string): void;
    statusCode: number;
    end(chunk?: string): void;
  };
  httpRes.setHeader('Content-Type', 'application/json; charset=utf-8');

  try {
    const parsedReqUrl = new URL(rawReqUrl, 'http://localhost');
    const rawTarget = parsedReqUrl.searchParams.get('url')?.trim();
    if (!rawTarget) {
      httpRes.statusCode = 400;
      httpRes.end(JSON.stringify({ error: 'Missing url parameter' }));
      return;
    }

    const targetUrl = new URL(rawTarget);
    if (
      (targetUrl.protocol !== 'https:' && targetUrl.protocol !== 'http:') ||
      !ALLOWED_MAPS_HOST.test(targetUrl.hostname)
    ) {
      httpRes.statusCode = 400;
      httpRes.end(JSON.stringify({ error: 'Unsupported Google Maps hostname' }));
      return;
    }

    const upstream = await fetch(targetUrl.toString(), {
      redirect: 'follow',
      headers: {
        'User-Agent':
          'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
        'Accept-Language': 'en-US,en;q=0.9',
      },
      signal: AbortSignal.timeout(7000),
    });

    const finalUrl = upstream.url || targetUrl.toString();
    const html = await upstream.text();
    const extracted = extractFromUrlOrHtml(finalUrl, html);

    let locationName = extracted.locationName;
    if (!locationName && extracted.lat !== null && extracted.lng !== null) {
      locationName = await reverseGeocodeServer(extracted.lat, extracted.lng);
    }

    const coordinates =
      extracted.lat !== null && extracted.lng !== null
        ? formatLatLng(extracted.lat, extracted.lng)
        : null;

    httpRes.statusCode = 200;
    httpRes.end(
      JSON.stringify({
        resolvedUrl: finalUrl,
        locationName,
        coordinates,
      })
    );
  } catch {
    httpRes.statusCode = 200;
    httpRes.end(JSON.stringify({ resolvedUrl: null, locationName: null, coordinates: null }));
  }
};

const envVars = (
  globalThis as { process?: { env?: Record<string, string | undefined> } }
).process?.env;
const isGitHubActions = Boolean(envVars?.GITHUB_ACTIONS);
const repoSlug = envVars?.GITHUB_REPOSITORY?.split('/')[1] || 'Skyvance-dashboard';

export default defineConfig({
  base: isGitHubActions ? `/${repoSlug}/` : '/',
  plugins: [
    react(),
    tailwindcss(),
    {
      name: 'skyvance-maps-resolver',
      configureServer(server) {
        server.middlewares.use(mapsResolverMiddleware);
      },
      configurePreviewServer(server) {
        server.middlewares.use(mapsResolverMiddleware);
      },
    },
  ],
  server: {
    port: 5174,
  },
});
