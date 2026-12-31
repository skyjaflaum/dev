const encoder = new TextEncoder();

async function sha256(value: string): Promise<Uint8Array> {
  return new Uint8Array(await crypto.subtle.digest("SHA-256", encoder.encode(value)));
}

/** Constant-time comparison of two equal-length digests. */
function constantTimeEqual(a: Uint8Array, b: Uint8Array): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) {
    diff |= (a[i] ?? 0) ^ (b[i] ?? 0);
  }
  return diff === 0;
}

export function extractBearer(header: string | null): string | undefined {
  if (!header) return undefined;
  const match = /^Bearer\s+(\S+)\s*$/i.exec(header);
  return match?.[1];
}

/**
 * True when the request carries a bearer token equal to one of `keys`.
 * Tokens are compared by SHA-256 digest in constant time and every key is always evaluated, so
 * neither length nor position of a matching key leaks through timing.
 */
export async function isAuthorized(request: Request, keys: readonly string[]): Promise<boolean> {
  const token = extractBearer(request.headers.get("authorization"));
  if (token === undefined) return false;
  const tokenDigest = await sha256(token);
  let matched = false;
  for (const key of keys) {
    if (constantTimeEqual(tokenDigest, await sha256(key))) matched = true;
  }
  return matched;
}
