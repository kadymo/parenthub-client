import { type RouteConfig, index, route } from '@react-router/dev/routes';

export default [
  index('pages/home/index.tsx'),
  route('login', 'pages/login/index.tsx'),
  route('profile', 'pages/profile/index.tsx'),
  route('become-seller', 'pages/become-seller/index.tsx'),
  route('dashboard', 'pages/dashboard/dashboard-layout.tsx', [
    index('pages/dashboard/pages/home.page.tsx'),
    route('listings', 'pages/dashboard/pages/listings.page.tsx'),
    route('offers', 'pages/dashboard/pages/offers.page.tsx'),
    route('admin', 'pages/dashboard/pages/admin/admin-dashboard.page.tsx'),
    route('admin/listings', 'pages/dashboard/pages/admin/draft-listings-dashboard.page.tsx'),
  ]),
  route('dashboard/create-listing', 'pages/dashboard/create-listing.tsx'),
  route('dashboard/edit-listing/:id', 'pages/dashboard/edit-listing.tsx'),
  route('marketplace', 'pages/marketplace/index.tsx'),
  route('marketplace/:id', 'pages/marketplace/details/index.tsx'),
] satisfies RouteConfig;
