import { Skeleton } from "@/components/ui/skeleton";

export default function HubLoading() {
  return (
    <div className="w-full space-y-16 py-4 sm:py-6">
      <div className="border-b border-[#6A6A6A]/30 pb-8 space-y-3">
        <Skeleton className="h-12 w-64 bg-[#E7E2D4] border-[#A8A8A8]" />
        <Skeleton className="h-4 w-full max-w-lg bg-[#E7E2D4] border-[#A8A8A8]" />
      </div>

      <div className="space-y-4">
        <div className="flex justify-between">
          <Skeleton className="h-3 w-32 bg-[#E7E2D4] border-[#A8A8A8]" />
          <Skeleton className="h-3 w-20 bg-[#E7E2D4] border-[#A8A8A8]" />
        </div>
        <div className="border border-[#6A6A6A]/35 bg-[#FBFAF6] p-8 space-y-5">
          <div className="flex gap-2">
            <Skeleton className="h-5 w-16 bg-[#E7E2D4] border-[#A8A8A8]" />
            <Skeleton className="h-5 w-24 bg-[#E7E2D4] border-[#A8A8A8]" />
          </div>
          <Skeleton className="h-9 w-72 bg-[#E7E2D4] border-[#A8A8A8]" />
          <Skeleton className="h-4 w-full max-w-md bg-[#E7E2D4] border-[#A8A8A8]" />
          <div className="pt-4 border-t border-[#6A6A6A]/25 flex gap-3">
            <Skeleton className="h-10 w-36 bg-[#E7E2D4] border-[#A8A8A8]" />
            <Skeleton className="h-10 w-24 bg-[#E7E2D4] border-[#A8A8A8]" />
          </div>
        </div>
      </div>

      <div className="divide-y divide-[#A8A8A8]/60">
        {[1, 2, 3].map((i) => (
          <div key={i} className="py-6 space-y-3">
            <div className="flex justify-between">
              <Skeleton className="h-3 w-16 bg-[#E7E2D4] border-[#A8A8A8]" />
              <Skeleton className="h-3 w-20 bg-[#E7E2D4] border-[#A8A8A8]" />
            </div>
            <Skeleton className="h-7 w-3/4 bg-[#E7E2D4] border-[#A8A8A8]" />
            <Skeleton className="h-4 w-full max-w-md bg-[#E7E2D4] border-[#A8A8A8]" />
          </div>
        ))}
      </div>
    </div>
  );
}
