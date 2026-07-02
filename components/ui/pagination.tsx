import Link from "next/link";

type PaginationProps = {
  page: number;
  totalPages: number;
  basePath: string;
  searchParams?: Record<string, string | undefined>;
};

function buildHref(basePath: string, searchParams: Record<string, string | undefined> | undefined, targetPage: number) {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(searchParams ?? {})) {
    if (value) params.set(key, value);
  }
  if (targetPage > 1) params.set("page", String(targetPage));
  const query = params.toString();
  return query ? `${basePath}?${query}` : basePath;
}

export function Pagination({ page, totalPages, basePath, searchParams }: PaginationProps) {
  if (totalPages <= 1) return null;

  const prevHref = page > 1 ? buildHref(basePath, searchParams, page - 1) : null;
  const nextHref = page < totalPages ? buildHref(basePath, searchParams, page + 1) : null;

  return (
    <div className="flex items-center justify-between px-1 pt-3">
      <span className="text-sm text-text-muted">
        Page {page} of {totalPages}
      </span>
      <div className="flex gap-2">
        {prevHref ? (
          <Link
            href={prevHref}
            className="inline-flex h-9 items-center rounded-md border border-border px-3 text-sm text-foreground transition-colors duration-150 hover:bg-surface-muted"
          >
            Previous
          </Link>
        ) : (
          <span className="inline-flex h-9 cursor-not-allowed items-center rounded-md border border-border px-3 text-sm text-text-subtle">
            Previous
          </span>
        )}
        {nextHref ? (
          <Link
            href={nextHref}
            className="inline-flex h-9 items-center rounded-md border border-border px-3 text-sm text-foreground transition-colors duration-150 hover:bg-surface-muted"
          >
            Next
          </Link>
        ) : (
          <span className="inline-flex h-9 cursor-not-allowed items-center rounded-md border border-border px-3 text-sm text-text-subtle">
            Next
          </span>
        )}
      </div>
    </div>
  );
}
