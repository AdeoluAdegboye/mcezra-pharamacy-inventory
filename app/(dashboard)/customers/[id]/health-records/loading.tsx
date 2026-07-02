import { Skeleton, SkeletonTable } from "@/components/ui/skeleton";

export default function HealthRecordsLoading() {
  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <div>
          <Skeleton className="h-4 w-28" />
          <Skeleton className="mt-2 h-7 w-64" />
        </div>
        <Skeleton className="h-10 w-40" />
      </div>
      <SkeletonTable rows={4} cols={7} />
    </div>
  );
}
