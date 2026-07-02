import { TableHTMLAttributes, TdHTMLAttributes, ThHTMLAttributes } from "react";

export function Table(props: TableHTMLAttributes<HTMLTableElement>) {
  return (
    <div className="overflow-x-auto rounded-card border border-border bg-surface">
      <table className="w-full text-left text-sm" {...props} />
    </div>
  );
}

export function Thead(props: React.HTMLAttributes<HTMLTableSectionElement>) {
  return (
    <thead
      className="border-b border-border bg-surface-muted text-xs font-medium tracking-wide text-text-muted uppercase"
      {...props}
    />
  );
}

type TbodyProps = React.HTMLAttributes<HTMLTableSectionElement> & { zebra?: boolean };

export function Tbody({ zebra = false, className = "", ...props }: TbodyProps) {
  return (
    <tbody
      className={`divide-y divide-border ${zebra ? "[&>tr:nth-child(even)]:bg-surface-muted/50" : ""} ${className}`}
      {...props}
    />
  );
}

export function Tr(props: React.HTMLAttributes<HTMLTableRowElement>) {
  return <tr className="transition-colors duration-150 hover:bg-surface-muted/60" {...props} />;
}

export function Th({
  numeric = false,
  className = "",
  ...props
}: ThHTMLAttributes<HTMLTableCellElement> & { numeric?: boolean }) {
  return (
    <th className={`px-4 py-3 ${numeric ? "text-right" : ""} ${className}`} {...props} />
  );
}

export function Td({
  numeric = false,
  className = "",
  ...props
}: TdHTMLAttributes<HTMLTableCellElement> & { numeric?: boolean }) {
  return (
    <td
      className={`px-4 py-3 ${numeric ? "text-right tabular-nums" : ""} ${className}`}
      {...props}
    />
  );
}
