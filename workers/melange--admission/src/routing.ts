import type { Routing } from "./config";

export const slotName = (index: number): string => `slot-${index}`;

/** 32-bit FNV-1a. Tiny, dependency-free and stable across runtimes. */
export function fnv1a32(input: string): number {
  let hash = 0x811c9dc5;
  for (let i = 0; i < input.length; i++) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193);
  }
  return hash >>> 0;
}

function objectKey(prefix: string, ref: unknown): string | undefined {
  if (!ref || typeof ref !== "object") return undefined;
  const { objectType, objectId } = ref as Record<string, unknown>;
  if (typeof objectType !== "string" || typeof objectId !== "string") return undefined;
  return `${prefix}:${objectType}:${objectId}`;
}

const subjectObject = (subject: unknown): unknown =>
  subject && typeof subject === "object" ? (subject as Record<string, unknown>).object : undefined;

/**
 * Read endpoints whose results depend only on the datastore revision. They are safe to replay
 * against another slot if the first attempt fails before returning anything.
 */
export const RETRYABLE_READ_PATHS: ReadonlySet<string> = new Set([
  "/v1/permissions/check",
  "/v1/permissions/checkbulk",
  "/v1/permissions/expand",
  "/v1/permissions/resources",
  "/v1/permissions/subjects",
  "/v1/relationships/read",
  "/v1/schema/read",
]);

/**
 * Derives a stable routing key so repeated questions about the same object land on the same
 * container and hit its in-process dispatch cache (SpiceDB caches per node). Returns undefined
 * when there is nothing sensible to hash on, in which case the caller picks a slot at random.
 */
export function routeKey(pathname: string, body: unknown): string | undefined {
  if (!body || typeof body !== "object") return undefined;
  const b = body as Record<string, unknown>;
  switch (pathname) {
    case "/v1/permissions/check":
    case "/v1/permissions/expand":
    case "/v1/permissions/subjects":
      return objectKey("r", b.resource);
    case "/v1/permissions/resources":
      return objectKey("s", subjectObject(b.subject));
    case "/v1/permissions/checkbulk": {
      const first = Array.isArray(b.items) ? (b.items[0] as Record<string, unknown> | undefined) : undefined;
      return objectKey("r", first?.resource);
    }
    default:
      return undefined;
  }
}

export interface PickSlotInput {
  key: string | undefined;
  poolSize: number;
  mode: Routing;
  random?: () => number;
}

export function pickSlot({ key, poolSize, mode, random = Math.random }: PickSlotInput): number {
  if (mode === "hash" && key !== undefined) return fnv1a32(key) % poolSize;
  return Math.floor(random() * poolSize) % poolSize;
}
