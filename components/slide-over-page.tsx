"use client";

import { useRouter } from "next/navigation";
import { SlideOver } from "@/components/ui/slide-over";

export function SlideOverPage({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  const router = useRouter();
  return (
    <SlideOver title={title} onClose={() => router.back()}>
      {children}
    </SlideOver>
  );
}
