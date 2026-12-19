/** Suspense boundary for countries pages: instant navigation with a skeleton while params resolve. */
export default function Loading() {
  return (
    <div className="mx-auto max-w-7xl animate-pulse px-4 pt-8 pb-10 sm:px-6" aria-busy="true" aria-label="Loading country profile">
      <div className="h-3 w-40 rounded bg-surface-2" />
      <div className="mt-6 h-7 w-28 rounded-full bg-surface-2" />
      <div className="mt-4 h-9 w-2/3 max-w-xl rounded bg-surface-2" />
      <div className="mt-3 h-4 w-72 rounded bg-surface-2" />
      <div className="mt-8 grid grid-cols-2 gap-3 md:grid-cols-4">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="card h-20" />
        ))}
      </div>
      <div className="mt-10 grid gap-8 lg:grid-cols-[1fr_20rem]">
        <div className="space-y-3">
          <div className="h-4 w-full rounded bg-surface-2" />
          <div className="h-4 w-5/6 rounded bg-surface-2" />
          <div className="h-4 w-4/6 rounded bg-surface-2" />
        </div>
        <div className="card h-64" />
      </div>
    </div>
  );
}
