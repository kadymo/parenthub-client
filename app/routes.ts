import { type RouteConfig, index, route } from '@react-router/dev/routes';

export default [
  index('pages/home/index.tsx'),
  route('login', 'pages/login/index.tsx'),
  route('profile', 'pages/profile/index.tsx'),
  route('become-seller', 'pages/become-seller/index.tsx'),
] satisfies RouteConfig;
