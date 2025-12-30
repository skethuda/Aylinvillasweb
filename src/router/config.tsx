import { lazy } from 'react';
import { RouteObject } from 'react-router-dom';

const Home = lazy(() => import('../pages/home/page'));
const PropertyDetail = lazy(() => import('../pages/property-detail/page'));
const NotFound = lazy(() => import('../pages/NotFound'));

// Admin Pages
const AdminLogin = lazy(() => import('../pages/admin/login/page'));
const AdminDashboard = lazy(() => import('../pages/admin/dashboard/page'));
const AdminProperties = lazy(() => import('../pages/admin/properties/page'));
const AdminPropertiesNew = lazy(() => import('../pages/admin/properties/new/page'));
const AdminBookings = lazy(() => import('../pages/admin/bookings/page'));
const AdminReviews = lazy(() => import('../pages/admin/reviews/page'));

const routes: RouteObject[] = [
  {
    path: '/',
    element: <Home />,
  },
  {
    path: '/property/:id',
    element: <PropertyDetail />,
  },
  // Admin Routes
  {
    path: '/admin/login',
    element: <AdminLogin />,
  },
  {
    path: '/admin/dashboard',
    element: <AdminDashboard />,
  },
  {
    path: '/admin/properties',
    element: <AdminProperties />,
  },
  {
    path: '/admin/properties/new',
    element: <AdminPropertiesNew />,
  },
  {
    path: '/admin/properties/edit/:id',
    element: <AdminPropertiesNew />,
  },
  {
    path: '/admin/bookings',
    element: <AdminBookings />,
  },
  {
    path: '/admin/reviews',
    element: <AdminReviews />,
  },
  {
    path: '*',
    element: <NotFound />,
  },
];

export default routes;
