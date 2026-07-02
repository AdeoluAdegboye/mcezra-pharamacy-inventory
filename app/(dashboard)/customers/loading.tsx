import { Skeleton, SkeletonTable } from "@/components/ui/skeleton";

export default function CustomersLoading() {
  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <Skeleton className="h-10 w-72" />
        <Skeleton className="h-10 w-36" />
      </div>
      <SkeletonTable rows={5} cols={5} />
    </div>
  );
}
