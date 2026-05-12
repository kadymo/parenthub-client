export const FEATURE_FLAGS = {
  MARKETPLACE_VIDEO: import.meta.env.VITE_FEATURE_MARKETPLACE_VIDEO === 'true',
  MARKETPLACE_IMAGE: import.meta.env.VITE_FEATURE_MARKETPLACE_IMAGE === 'true',
  MARKETPLACE_CREATE:
    import.meta.env.VITE_FEATURE_MARKETPLACE_CREATE === 'true',
} as const;

export function isFeatureEnabled(feature: keyof typeof FEATURE_FLAGS): boolean {
  return FEATURE_FLAGS[feature];
}
