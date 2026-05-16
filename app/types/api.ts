import type { components } from './api.generated';

/**
 * Convenience types for common API schemas.
 */
export type Schemas = components['schemas'];

export type UserResponse = Schemas['UserResponse'];
export type ProductResponse = Schemas['ProductResponse'];
export type AuthTokenResponse = Schemas['AuthTokenResponse'];
export type SellerResponse = Schemas['SellerResponse'];
export type OrderResponse = Schemas['OrderResponse'];

// Export all paths if needed
export type { paths } from './api.generated';
