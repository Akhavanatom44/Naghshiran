/* Reserved account name. Credentials must never be imported by client code. */
export const ADMIN_USERNAME = "admin";

/**
 * Hash retained for recognition and rotation of the legacy public first-run credential.
 * Kept only to recognize and rotate legacy installations when
 * ADMIN_INITIAL_PASSWORD is configured as a Cloudflare Worker secret.
 */
export const LEGACY_ADMIN_PASSWORD_HASH =
  "$2b$10$YAu5piv4291T1BiYxAcNGOH/qeyPCL9DPLeYaGcB1jZNZUhjENh5S";
