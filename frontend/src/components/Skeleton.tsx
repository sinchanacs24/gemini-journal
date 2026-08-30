/** Placeholder blocks shown while data loads, so no screen is ever blank. */
export function Skeleton({ height = 16, width = '100%', radius = 8 }:
{ height?: number | string; width?: number | string; radius?: number }) {
  return <span className="skeleton" style={{ height, width, borderRadius: radius }} aria-hidden="true" />;
}

export function CardSkeleton() {
  return (
    <div className="card" aria-hidden="true">
      <Skeleton height={150} radius={0} />
      <div className="card__body">
        <Skeleton height={15} width="70%" />
        <Skeleton height={12} />
        <Skeleton height={12} width="45%" />
      </div>
    </div>
  );
}

export function LoadingBlock({ label = 'Loading' }: { label?: string }) {
  return (
    <div className="loading" role="status" aria-live="polite">
      <span className="spinner" /> {label}
    </div>
  );
}
