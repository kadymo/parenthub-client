import { type RouteConfig, index, route } from '@react-router/dev/routes';

export default [
  index('pages/home/index.tsx'),
  route('login', 'pages/login/index.tsx'),
  route('dashboard', 'pages/dashboard/dashboard-layout.tsx', [
    index('pages/dashboard/pages/home.page.tsx'),
    route('listings', 'pages/dashboard/pages/listings.page.tsx'),
    route('become-seller', 'pages/dashboard/pages/become-seller.page.tsx'),
    route('profile', 'pages/dashboard/pages/profile.page.tsx'),
    route('offers-received', 'pages/dashboard/pages/offers-received.page.tsx'),
    route('offers-sent', 'pages/dashboard/pages/offers-sent.page.tsx'),
    route('orders', 'pages/dashboard/pages/orders/orders.page.tsx'),
    route(
      'orders/:orderId/pay',
      'pages/dashboard/pages/orders/payment.page.tsx'
    ),
    route(
      'orders/:orderId/schedule',
      'pages/dashboard/pages/orders/schedule.page.tsx'
    ),
    route('reviews', 'pages/dashboard/pages/reviews.page.tsx'),
    route('admin', 'pages/dashboard/pages/admin/admin-dashboard.page.tsx'),
    route(
      'admin/listings',
      'pages/dashboard/pages/admin/draft-listings-dashboard.page.tsx'
    ),
    route(
      'admin/seller-requests',
      'pages/dashboard/pages/admin/seller-requests-dashboard.page.tsx'
    ),
    route(
      'admin/categories',
      'pages/dashboard/pages/admin/categories-dashboard.page.tsx'
    ),
    route('chats', 'pages/dashboard/pages/chats/view/chats.view.tsx'),
  ]),
  route('dashboard/create-listing', 'pages/dashboard/create-listing.tsx'),
  route('dashboard/edit-listing/:id', 'pages/dashboard/edit-listing.tsx'),
  route('marketplace', 'pages/marketplace/index.tsx'),
  route('marketplace/:id', 'pages/marketplace/details/index.tsx'),
] satisfies RouteConfig;
