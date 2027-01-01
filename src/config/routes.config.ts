export const ROUTES = {
  ROOT: "/",
  MOVIES: "/movies",
  MOVIE_DETAIL: "/movies/:slug",
  WATCH: "/watch/:slug",
  VIP: "/vip",
  FAVORITES: "/favorites",
  HISTORY: "/history",
  ACCOUNT: "/account",
  NOTIFICATIONS: "/notifications",
  REPORTS: "/reports",
  MY_COMMENTS: "/my-comments",
  AUTH_LOGIN: "/auth/login",
  RULES: "/rules",
  POLICY: "/policy",
  FAQ: "/faq",
} as const;

export const routeTo = {
  movie: (slug: string) =>
    ROUTES.MOVIE_DETAIL.replace(":slug", encodeURIComponent(slug)),
  watch: (slug: string) =>
    ROUTES.WATCH.replace(":slug", encodeURIComponent(slug)),
  movies: (params: Record<string, string>) => {
    const query = new URLSearchParams(params).toString();
    return query ? `${ROUTES.MOVIES}?${query}` : ROUTES.MOVIES;
  },
  accountTab: (tab: "profile" | "membership" | "security") =>
    tab === "profile"
      ? ROUTES.ACCOUNT
      : `${ROUTES.ACCOUNT}?${new URLSearchParams({ tab })}`,
};

export type AppRoutes = typeof ROUTES;
