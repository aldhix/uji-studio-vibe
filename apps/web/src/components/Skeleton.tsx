export function Skeleton({ className = '' }: { className?: string }) {
  return <div data-testid="skeleton" aria-hidden="true" className={`animate-pulse rounded-md bg-surface-2 ${className}`} />;
}
