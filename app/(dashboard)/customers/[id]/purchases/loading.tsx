import { Skeleton, SkeletonTable } from "@/components/ui/skeleton";

export default function CustomerPurchasesLoading() {
  return (
    <div className="flex flex-col gap-4">
      <div>
        <Skeleton className="h-4 w-28" />
        <Skeleton className="mt-2 h-7 w-64" />
        <Skeleton className="mt-2 h-4 w-48" />
      </div>
      <SkeletonTable rows={4} cols={3} />
    </div>
  );
}
