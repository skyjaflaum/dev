import { isDeepStrictEqual } from 'node:util';

// Fixture assertions must never include compared values in a failing TAP record.
export function verifyProtectedEqual(actual, expected) {
  if (!isDeepStrictEqual(actual, expected)) throw new Error('protected fixture comparison failed');
}
