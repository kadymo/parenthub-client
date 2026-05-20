import { TextEncoder, TextDecoder } from 'util';

Object.assign(globalThis, { TextEncoder, TextDecoder });

if (typeof window !== 'undefined') {
  window.URL.createObjectURL = () => 'mock-url';
  window.URL.revokeObjectURL = () => {};
}

// @ts-expect-error: import.meta.env is from Vite
import.meta.env = {
  DEV: true,
  PROD: false,
  MODE: 'test',
  BASE_URL: '/',
  VITE_API_URL: 'http://localhost:8080',
  VITE_AUTH0_DOMAIN: 'test.auth0.com',
  VITE_AUTH0_CLIENT_ID: 'test-client-id',
  VITE_AUTH0_CALLBACK_URL: 'http://localhost:5173',
  VITE_AUTH0_AUDIENCE: 'https://test-api',
  VITE_FEATURE_MARKETPLACE_VIDEO: 'true',
  VITE_FEATURE_MARKETPLACE_IMAGE: 'true',
  VITE_FEATURE_MARKETPLACE_CREATE: 'true',
};
