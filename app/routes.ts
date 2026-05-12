import { type RouteConfig, index, route } from '@react-router/dev/routes';

export default [
  index('pages/home/index.tsx'),
  route('login', 'pages/login/index.tsx'),
  route('profile', 'pages/profile/index.tsx'),
  route('dashboard', 'pages/dashboard/index.tsx'),
  route('dashboard/create-listing', 'pages/dashboard/create-listing.tsx'),
  route('dashboard/edit-listing/:id', 'pages/dashboard/edit-listing.tsx'),
  route('marketplace', 'pages/marketplace/index.tsx'),
  route('marketplace/:id', 'pages/marketplace/details/index.tsx'),
] satisfies RouteConfig;
