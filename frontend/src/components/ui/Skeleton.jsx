const Skeleton = ({ className = '', variant = 'rect' }) => {
  const shapes = {
    rect: 'rounded-lg',
    circle: 'rounded-full',
    text: 'rounded-md h-4',
    card: 'rounded-xl',
  };

  return (
    <div
      className={`animate-shimmer ${shapes[variant]} ${className}`}
      aria-hidden="true"
    />
  );
};

export const SkeletonCard = () => (
  <div className="bg-surface rounded-xl border border-border p-5 space-y-4 shadow-sm">
    <Skeleton className="h-40 w-full" variant="rect" />
    <Skeleton className="h-5 w-3/4" variant="text" />
    <Skeleton className="h-4 w-1/2" variant="text" />
  </div>
);

export const SkeletonProductCard = () => (
  <div className="bg-surface rounded-xl border border-border overflow-hidden shadow-sm">
    <Skeleton className="h-48 w-full rounded-none" variant="rect" />
    <div className="p-5 space-y-3">
      <div className="flex justify-between">
        <Skeleton className="h-5 w-1/2" variant="text" />
        <Skeleton className="h-5 w-16" variant="rect" />
      </div>
      <Skeleton className="h-4 w-1/3" variant="text" />
      <div className="pt-3">
        <Skeleton className="h-10 w-full" variant="rect" />
      </div>
    </div>
  </div>
);

export const SkeletonStatsRow = () => (
  <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-10">
    {[1, 2, 3, 4].map((i) => (
      <div key={i} className="bg-surface p-5 rounded-xl border border-border shadow-sm flex items-center gap-4">
        <Skeleton className="h-12 w-12" variant="circle" />
        <div className="space-y-2 flex-1">
          <Skeleton className="h-4 w-1/2" variant="text" />
          <Skeleton className="h-6 w-3/4" variant="text" />
        </div>
      </div>
    ))}
  </div>
);

export const SkeletonTable = ({ rows = 5 }) => (
  <div className="space-y-3">
    <Skeleton className="h-11 w-full rounded-lg" />
    {Array.from({ length: rows }).map((_, i) => (
      <Skeleton key={i} className="h-14 w-full rounded-lg" />
    ))}
  </div>
);

export default Skeleton;
