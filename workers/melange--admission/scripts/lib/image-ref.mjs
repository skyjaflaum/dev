// Reads and rewrites the digest-pinned SpiceDB image reference in wrangler.jsonc.
// Uses jsonc-parser so comments and formatting survive edits.
import { applyEdits, modify, parse } from "jsonc-parser";

export const IMAGE_KEY = "spicedb";
const REF_PATTERN = /^registry\.cloudflare\.com\/([0-9a-f]{32})\/([a-z0-9][a-z0-9._/-]*)@sha256:([0-9a-f]{64})$/;

/** Path of the image reference for an environment inside the parsed config. */
const refPath = (env) => ["env", env, "containers", 0, "images", IMAGE_KEY, "image"];

export function validateRef(ref) {
  if (typeof ref !== "string" || !REF_PATTERN.test(ref)) {
    throw new Error(
      `invalid image reference "${ref}". Expected registry.cloudflare.com/<32-hex account id>/<repo>@sha256:<64-hex digest>`,
    );
  }
  return ref;
}

/** A reference is a placeholder while either the account id or the digest is all zeros. */
export function isPlaceholder(ref) {
  const match = REF_PATTERN.exec(ref ?? "");
  if (!match) return true;
  return /^0+$/.test(match[1]) || /^0+$/.test(match[3]);
}

export function readRef(text, env) {
  const config = parse(text);
  return config?.env?.[env]?.containers?.[0]?.images?.[IMAGE_KEY]?.image;
}

export function withRef(text, env, ref) {
  validateRef(ref);
  if (readRef(text, env) === undefined) {
    throw new Error(`wrangler.jsonc has no env.${env}.containers[0].images.${IMAGE_KEY}.image to update`);
  }
  const edits = modify(text, refPath(env), ref, { formattingOptions: { insertSpaces: true, tabSize: 2 } });
  return applyEdits(text, edits);
}
