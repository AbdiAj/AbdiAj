/**
 * Skeleton for the dashboard only. A root-level loading.tsx would open a Suspense
 * boundary around every route, flushing a 200 before pages that call notFound()
 * can set a 404 status.
 */
export default function DashboardLoading() {
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        {[0, 1, 2, 3, 4, 5].map((item) => (
          <div key={item} className="rounded-2xl border border-ink-100 bg-white p-4 shadow-card">
            <div className="h-9 w-9 animate-pulse rounded-xl bg-ink-100" />
            <div className="mt-3 h-7 w-14 animate-pulse rounded bg-ink-100" />
            <div className="mt-2 h-3 w-20 animate-pulse rounded bg-ink-100" />
          </div>
        ))}
      </div>
      <div className="h-48 animate-pulse rounded-2xl bg-ink-100" />
      <div className="space-y-4">
        {[0, 1].map((item) => (
          <div key={item} className="h-28 animate-pulse rounded-2xl bg-ink-100" />
        ))}
      </div>
    </div>
  );
}
