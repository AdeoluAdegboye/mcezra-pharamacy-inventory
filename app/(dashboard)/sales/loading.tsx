import { Skeleton, SkeletonTable } from "@/components/ui/skeleton";

export default function SalesLoading() {
  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-end">
        <Skeleton className="h-10 w-32" />
      </div>
      <SkeletonTable rows={5} cols={5} />
    </div>
  );
}
