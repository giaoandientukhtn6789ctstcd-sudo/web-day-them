'use client'

export function SkeletonBlock({ className = 'h-4 w-full' }: { className?: string }) {
  return <div className={`skeleton-shimmer rounded-xl ${className}`} />
}

export function StatCardSkeleton({ count = 4 }: { count?: number }) {
  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
      {Array.from({ length: count }).map((_, idx) => (
        <div key={idx} className="study-card p-4 space-y-2.5">
          <div className="flex items-center justify-between">
            <SkeletonBlock className="h-3 w-20" />
            <SkeletonBlock className="h-8 w-8 rounded-xl" />
          </div>
          <SkeletonBlock className="h-7 w-16" />
          <SkeletonBlock className="h-2.5 w-28" />
        </div>
      ))}
    </div>
  )
}

export function ListCardSkeleton({ rows = 4 }: { rows?: number }) {
  return (
    <div className="divide-y divide-slate-100">
      {Array.from({ length: rows }).map((_, idx) => (
        <div key={idx} className="p-5 space-y-3">
          <div className="flex items-center justify-between gap-4">
            <div className="space-y-2 flex-1">
              <SkeletonBlock className="h-5 w-48 sm:w-64" />
              <SkeletonBlock className="h-3.5 w-full max-w-md" />
            </div>
            <SkeletonBlock className="h-7 w-24 rounded-full shrink-0" />
          </div>
          <div className="flex gap-2">
            <SkeletonBlock className="h-8 w-32 rounded-xl" />
            <SkeletonBlock className="h-8 w-28 rounded-xl" />
          </div>
        </div>
      ))}
    </div>
  )
}

export function TableSkeleton({ rows = 5, cols = 4 }: { rows?: number; cols?: number }) {
  return (
    <div className="p-4 space-y-3">
      {Array.from({ length: rows }).map((_, rIdx) => (
        <div key={rIdx} className="grid gap-3" style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` }}>
          {Array.from({ length: cols }).map((__, cIdx) => (
            <SkeletonBlock key={cIdx} className="h-8 w-full" />
          ))}
        </div>
      ))}
    </div>
  )
}
