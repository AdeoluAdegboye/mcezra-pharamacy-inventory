import { Skeleton, SkeletonTable } from "@/components/ui/skeleton";

export default function StaffUsersLoading() {
  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-end">
        <Skeleton className="h-10 w-44" />
      </div>
      <SkeletonTable rows={4} cols={5} />
    </div>
  );
}
