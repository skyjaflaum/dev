// Bounded subset of the pinned Hook0 429 retry policy. The ordinary fixture
// still uses its fixed first retry delay and does not claim schedule parity.
const baseDelayMs = 3_000;
const maximumHintMs = 10 * 60 * 60 * 1_000;
const httpDate = /^(Mon|Tue|Wed|Thu|Fri|Sat|Sun), \d{2} (Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec) \d{4} \d{2}:\d{2}:\d{2} GMT$/;

export function ordinaryRetryDelay(status, retryAfter, now) {
  if (!Number.isSafeInteger(now)) throw new TypeError('invalid retry clock');
  if (status !== 429 || typeof retryAfter !== 'string') return baseDelayMs;
  const value = retryAfter.trim();
  let hintMs = 0;
  if (/^\d+$/.test(value)) {
    const significant = value.replace(/^0+/, '');
    const validU64 = significant.length < 20 ||
      (significant.length === 20 && significant <= '18446744073709551615');
    if (validU64) {
      hintMs = significant.length > 5 ? maximumHintMs : Math.min(maximumHintMs, Number(significant || 0) * 1_000);
    }
  } else if (httpDate.test(value)) {
    const timestamp = Date.parse(value);
    if (Number.isFinite(timestamp) && new Date(timestamp).toUTCString() === value) {
      hintMs = Math.max(0, Math.min(maximumHintMs, timestamp - now));
    }
  }
  return Math.max(baseDelayMs, hintMs);
}
