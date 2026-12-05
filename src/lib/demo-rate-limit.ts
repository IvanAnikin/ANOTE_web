const store = new Map<string, { count: number; resetAt: number }>();

const LIMITS: Record<string, { max: number; windowMs: number }> = {
  // One 10-minute demo uploads ~32 live segments (3 s, 4 s, then every 20 s);
  // the old limit of 20 cut a single long demo off after about 6 minutes.
  transcribe: { max: 80, windowMs: 60 * 60 * 1000 },
  report: { max: 30, windowMs: 60 * 60 * 1000 },
  // Whole recordings sent once at the end to tell the speakers apart.
  diarize: { max: 10, windowMs: 60 * 60 * 1000 },
};

/**
 * Returns true if the request should be rejected (rate limit exceeded).
 */
export function isRateLimited(
  ip: string,
  endpoint: "transcribe" | "report" | "diarize",
): boolean {
  const { max, windowMs } = LIMITS[endpoint];
  const key = `${endpoint}:${ip}`;
  const now = Date.now();
  const entry = store.get(key);

  if (!entry || now > entry.resetAt) {
    store.set(key, { count: 1, resetAt: now + windowMs });
    return false;
  }

  entry.count++;
  return entry.count > max;
}
