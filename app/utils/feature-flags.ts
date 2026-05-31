const viteEnv =
  typeof import.meta !== 'undefined' && import.meta.env
    ? import.meta.env
    : undefined;

function readFlag(name: string): boolean {
  const raw =
    viteEnv?.[name] ??
    (typeof process !== 'undefined' ? process.env[name] : undefined);
  return String(raw).toLowerCase() === 'true';
}

export const FEATURE_FLAGS = {
  MARKETPLACE_VIDEO: readFlag('VITE_FEATURE_MARKETPLACE_VIDEO'),
  MARKETPLACE_IMAGE: readFlag('VITE_FEATURE_MARKETPLACE_IMAGE'),
  MARKETPLACE_CREATE: readFlag('VITE_FEATURE_MARKETPLACE_CREATE'),
} as const;

export function isFeatureEnabled(feature: keyof typeof FEATURE_FLAGS): boolean {
  return FEATURE_FLAGS[feature];
}
