// -----------------------------------------------------------------------------
// Integration configuration, filled in by the user from the manifest
// `config_schema`. This module provides the defaults and normalizes the
// received object, so the rest of the code never deals with `undefined`.
// -----------------------------------------------------------------------------

// Defaults: they MUST stay consistent with the `default` values declared in the
// `config_schema` of the manifest.
export const DEFAULT_CONFIG = {
  username: '',
  password: '',
  // Percentage below which the `low_level` scene trigger fires.
  low_level_threshold: 20,
  // Seconds between two reads of the cloud. The sensors report a few times a
  // day: reading faster only costs requests. Gladys polls at most once a
  // minute, slower intervals are applied by skipping polls.
  poll_frequency: 3600,
};

/**
 * Merge the user config with the defaults.
 * @param {Record<string, unknown>} raw config returned by the SDK
 */
export function normalizeConfig(raw = {}) {
  return {
    ...DEFAULT_CONFIG,
    ...raw,
    username: String(raw.username ?? DEFAULT_CONFIG.username).trim(),
    password: String(raw.password ?? DEFAULT_CONFIG.password),
    // Config may arrive as strings from a form.
    low_level_threshold: Number(raw.low_level_threshold ?? DEFAULT_CONFIG.low_level_threshold),
    poll_frequency: Number(raw.poll_frequency ?? DEFAULT_CONFIG.poll_frequency),
  };
}
