import { Skeleton } from "@/components/ui/skeleton";

export default function DocDetailLoading() {
  return (
    <div className="max-w-3xl mx-auto space-y-10">
      <Skeleton className="h-4 w-40 rounded-none bg-[#E7E2D4] border-[#A8A8A8]" />

      <div className="border-b border-[#6A6A6A]/30 pb-8 space-y-4">
        <div className="flex gap-2">
          <Skeleton className="h-5 w-16 rounded-none bg-[#E7E2D4] border-[#A8A8A8]" />
          <Skeleton className="h-5 w-20 rounded-none bg-[#E7E2D4] border-[#A8A8A8]" />
        </div>
        <Skeleton className="h-12 w-full rounded-none bg-[#E7E2D4] border-[#A8A8A8]" />
        <Skeleton className="h-4 w-5/6 rounded-none bg-[#E7E2D4] border-[#A8A8A8]" />
        <div className="flex gap-4 pt-2">
          <Skeleton className="h-4 w-24 rounded-none bg-[#E7E2D4] border-[#A8A8A8]" />
          <Skeleton className="h-4 w-24 rounded-none bg-[#E7E2D4] border-[#A8A8A8]" />
        </div>
      </div>

      <div className="space-y-4">
        <Skeleton className="h-4 w-full rounded-none bg-[#E7E2D4] border-[#A8A8A8]" />
        <Skeleton className="h-4 w-full rounded-none bg-[#E7E2D4] border-[#A8A8A8]" />
        <Skeleton className="h-4 w-3/4 rounded-none bg-[#E7E2D4] border-[#A8A8A8]" />
        <Skeleton className="h-32 w-full rounded-none bg-[#E7E2D4] border-[#A8A8A8]" />
      </div>
    </div>
  );
}
