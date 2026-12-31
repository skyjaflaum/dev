export const IMAGE_KEY: string;
export function validateRef(ref: unknown): string;
export function isPlaceholder(ref: string | undefined): boolean;
export function readRef(text: string, env: string): string | undefined;
export function withRef(text: string, env: string, ref: string): string;
