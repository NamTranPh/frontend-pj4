import React, { Suspense, lazy, useEffect } from 'react';
import { Routes, Route, Navigate, useNavigate } from 'react-router-dom';
import { ClientLayout } from '../components/layout/ClientLayout';
const HomePage = lazy(() => import('../modules/home/pages/HomePage').then((module) => ({ default: module.HomePage })));
const MovieListPage = lazy(() => import('../modules/movies/pages/MovieListPage').then((module) => ({ default: module.MovieListPage })));
const MovieDetailPage = lazy(() => import('../modules/movies/pages/MovieDetailPage').then((module) => ({ default: module.MovieDetailPage })));
const WatchPage = lazy(() => import('../modules/watch/pages/WatchPage').then((module) => ({ default: module.WatchPage })));
const VipPricingPage = lazy(() => import('../modules/membership/pages/VipPricingPage').then((module) => ({ default: module.VipPricingPage })));
const FavoritesPage = lazy(() => import('../modules/favorites/pages/FavoritesPage').then((module) => ({ default: module.FavoritesPage })));
const HistoryPage = lazy(() => import('../modules/history/pages/HistoryPage').then((module) => ({ default: module.HistoryPage })));
const AccountPage = lazy(() => import('../modules/account/pages/AccountPage').then((module) => ({ default: module.AccountPage })));
const NotificationsPage = lazy(() => import('../modules/notifications/NotificationsPage').then((module) => ({ default: module.NotificationsPage })));
const MyReportsPage = lazy(() => import('../modules/watch/pages/MyReportsPage').then((module) => ({ default: module.MyReportsPage })));
import { useAuthModal } from '../modules/auth/context/AuthModalContext';

const AuthRedirectHandler: React.FC = () => {
  const { openLogin } = useAuthModal();
  const navigate = useNavigate();

  useEffect(() => {
    openLogin();
    navigate('/', { replace: true });
  }, [openLogin, navigate]);

  return null;
};

export const AppRoutes: React.FC = () => {
  return (
    <Suspense fallback={<div role="status" className="min-h-[60vh] grid place-items-center text-sm text-slate-600 dark:text-slate-300">Đang tải trang…</div>}>
      <Routes>
        <Route path="/" element={<ClientLayout />}>
          <Route index element={<HomePage />} />
          <Route path="movies" element={<MovieListPage />} />
          <Route path="movies/:slug" element={<MovieDetailPage />} />
          <Route path="watch/:slug" element={<WatchPage />} />
          <Route path="vip" element={<VipPricingPage />} />
          <Route path="favorites" element={<FavoritesPage />} />
          <Route path="history" element={<HistoryPage />} />
          <Route path="account" element={<AccountPage />} />
          <Route path="notifications" element={<NotificationsPage />} />
          <Route path="reports" element={<MyReportsPage />} />
          <Route path="auth/login" element={<AuthRedirectHandler />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    </Suspense>
  );
};
