import React, { Suspense, lazy, useEffect } from "react";
import { Routes, Route, Navigate, useNavigate } from "react-router-dom";
import { ClientLayout } from "../components/layout/ClientLayout";
import { ROUTES } from "../config/routes.config";
const RulesPage = lazy(() =>
  import("../modules/legal/pages/RulesPage").then((module) => ({
    default: module.RulesPage,
  })),
);
const PolicyPage = lazy(() =>
  import("../modules/legal/pages/PolicyPage").then((module) => ({
    default: module.PolicyPage,
  })),
);
const FaqPage = lazy(() =>
  import("../modules/legal/pages/FaqPage").then((module) => ({
    default: module.FaqPage,
  })),
);
const HomePage = lazy(() =>
  import("../modules/home/pages/HomePage").then((module) => ({
    default: module.HomePage,
  })),
);
const MovieListPage = lazy(() =>
  import("../modules/movies/pages/MovieListPage").then((module) => ({
    default: module.MovieListPage,
  })),
);
const MovieDetailPage = lazy(() =>
  import("../modules/movies/pages/MovieDetailPage").then((module) => ({
    default: module.MovieDetailPage,
  })),
);
const WatchPage = lazy(() =>
  import("../modules/watch/pages/WatchPage").then((module) => ({
    default: module.WatchPage,
  })),
);
const VipPricingPage = lazy(() =>
  import("../modules/membership/pages/VipPricingPage").then((module) => ({
    default: module.VipPricingPage,
  })),
);
const FavoritesPage = lazy(() =>
  import("../modules/favorites/pages/FavoritesPage").then((module) => ({
    default: module.FavoritesPage,
  })),
);
const HistoryPage = lazy(() =>
  import("../modules/history/pages/HistoryPage").then((module) => ({
    default: module.HistoryPage,
  })),
);
const AccountPage = lazy(() =>
  import("../modules/account/pages/AccountPage").then((module) => ({
    default: module.AccountPage,
  })),
);
const NotificationsPage = lazy(() =>
  import("../modules/notifications/NotificationsPage").then((module) => ({
    default: module.NotificationsPage,
  })),
);
const MyReportsPage = lazy(() =>
  import("../modules/watch/pages/MyReportsPage").then((module) => ({
    default: module.MyReportsPage,
  })),
);
const MyCommentsPage = lazy(() => import("../modules/comments/pages/MyCommentsPage"));
import { useAuthModal } from "../modules/auth/context/AuthModalContext";

const AuthRedirectHandler: React.FC = () => {
  const { openLogin } = useAuthModal();
  const navigate = useNavigate();

  useEffect(() => {
    openLogin();
    navigate(ROUTES.ROOT, { replace: true });
  }, [openLogin, navigate]);

  return null;
};

export const AppRoutes: React.FC = () => {
  return (
    <Suspense
      fallback={
        <div
          role="status"
          className="min-h-[60vh] grid place-items-center text-sm text-slate-600 dark:text-slate-300"
        >
          Đang tải trang…
        </div>
      }
    >
      <Routes>
        <Route path={ROUTES.ROOT} element={<ClientLayout />}>
          <Route index element={<HomePage />} />
          <Route path={ROUTES.MOVIES} element={<MovieListPage />} />
          <Route path={ROUTES.MOVIE_DETAIL} element={<MovieDetailPage />} />
          <Route path={ROUTES.WATCH} element={<WatchPage />} />
          <Route path={ROUTES.VIP} element={<VipPricingPage />} />
          <Route path={ROUTES.FAVORITES} element={<FavoritesPage />} />
          <Route path={ROUTES.HISTORY} element={<HistoryPage />} />
          <Route path={ROUTES.ACCOUNT} element={<AccountPage />} />
          <Route path={ROUTES.NOTIFICATIONS} element={<NotificationsPage />} />
          <Route path={ROUTES.REPORTS} element={<MyReportsPage />} />
          <Route path={ROUTES.MY_COMMENTS} element={<MyCommentsPage />} />
          <Route path={ROUTES.AUTH_LOGIN} element={<AuthRedirectHandler />} />
          <Route path={ROUTES.RULES} element={<RulesPage />} />
          <Route path={ROUTES.POLICY} element={<PolicyPage />} />
          <Route path={ROUTES.FAQ} element={<FaqPage />} />
          <Route path="*" element={<Navigate to={ROUTES.ROOT} replace />} />
        </Route>
      </Routes>
    </Suspense>
  );
};
