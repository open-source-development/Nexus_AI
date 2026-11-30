export default function Loading() {
  return (
    <div className="shell grid gap-4 py-10">
      <div className="h-8 w-56 animate-pulse rounded-lg bg-surface-hover" />
      <div className="h-4 w-96 max-w-full animate-pulse rounded-lg bg-surface-hover" />
      <div className="grid gap-4 lg:grid-cols-2">
        <div className="h-64 animate-pulse rounded-2xl border border-line bg-surface" />
        <div className="h-64 animate-pulse rounded-2xl border border-line bg-surface" />
      </div>
      <div className="h-40 animate-pulse rounded-2xl border border-line bg-surface" />
    </div>
  );
}
