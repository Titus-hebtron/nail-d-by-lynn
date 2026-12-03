export function CardSkeleton() {
  return (
    <div className="bg-surface border border-line rounded-2xl overflow-hidden animate-pulse">
      <div className="aspect-[4/3] bg-soft" />
      <div className="p-4 space-y-2">
        <div className="h-4 w-2/3 rounded bg-soft" />
        <div className="h-3 w-1/3 rounded bg-soft" />
        <div className="h-9 w-full rounded-xl bg-soft mt-2" />
      </div>
    </div>
  );
}

export function GridSkeleton({ count = 3 }) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
      {Array.from({ length: count }).map((_, i) => (
        <CardSkeleton key={i} />
      ))}
    </div>
  );
}