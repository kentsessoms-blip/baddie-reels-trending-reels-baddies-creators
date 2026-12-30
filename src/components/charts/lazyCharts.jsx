import React, { Suspense, lazy } from "react";

// recharts is heavy and each of these charts belongs to a single route, so they
// are imported on demand inside the page that shows them instead of at the top
// of that page's chunk. Desktop and web behaviour is unchanged.
export const LazyAdminAnalytics = lazy(() => import("@/components/admin/AdminAnalytics"));
export const LazyAdminAiCosts = lazy(() => import("@/components/admin/AdminAiCosts"));
export const LazyPerformanceChart = lazy(() => import("@/components/analytics/PerformanceChart"));
export const LazyDailyPerformancePanel = lazy(() => import("@/components/analytics/DailyPerformancePanel"));
export const LazyCardTapChart = lazy(() => import("@/components/CardTapChart"));
export const LazyAdminTapTraffic = lazy(() => import("@/components/admin/AdminTapTrafficPanel"));
export const LazyVibesGrowthTab = lazy(() => import("@/components/analytics/VibesGrowthTab"));

export function ChartSuspense({ children, label = "Loading chart" }) {
  return (
    <Suspense fallback={<div className="py-10 text-center text-sm text-white/40">{label}…</div>}>
      {children}
    </Suspense>
  );
}