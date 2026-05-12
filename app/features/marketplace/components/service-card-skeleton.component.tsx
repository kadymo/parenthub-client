import { Skeleton } from '@/components/common/skeleton/skeleton.component';

export function ServiceCardSkeleton() {
  return (
    <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-3xl overflow-hidden flex flex-col h-full">
      {/* Header Skeleton */}
      <Skeleton className="h-32 rounded-none" />

      {/* Content Skeleton */}
      <div className="p-6 pt-0 -mt-10 relative z-10">
        {/* Seller Info Skeleton */}
        <div className="flex items-end gap-3 mb-4">
          <Skeleton className="w-16 h-16 rounded-2xl border-4 border-secondary shadow-xl" />
          <div className="pb-1 space-y-2">
            <Skeleton className="w-24 h-4" />
            <Skeleton className="w-16 h-3" />
          </div>
        </div>

        {/* Listing Info Skeleton */}
        <Skeleton className="w-full h-6 mb-2" />
        <div className="space-y-2 mb-6">
          <Skeleton className="w-full h-3" />
          <Skeleton className="w-4/5 h-3" />
        </div>

        {/* Footer Info Skeleton */}
        <div className="flex items-center justify-between mb-6">
          <Skeleton className="w-20 h-3" />
          <Skeleton className="w-16 h-5" />
        </div>

        {/* Button Skeleton */}
        <Skeleton className="w-full h-12 rounded-xl" />
      </div>
    </div>
  );
}
