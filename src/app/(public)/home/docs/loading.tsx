import { Skeleton } from "@/components/ui/skeleton";

export default function DocsLoading() {
  return (
    <div className="space-y-10">
      <div className="border-b border-[#6A6A6A]/30 pb-8 space-y-3">
        <Skeleton className="h-11 w-64 bg-[#E7E2D4] border-[#A8A8A8]" />
        <Skeleton className="h-4 w-80 bg-[#E7E2D4] border-[#A8A8A8]" />
      </div>

      <div className="space-y-6">
        {[1, 2, 3].map((i) => (
          <div key={i} className="border border-[#6A6A6A]/35 bg-[#FBFAF6] p-7 space-y-3">
            <div className="flex justify-between">
              <Skeleton className="h-4 w-24 bg-[#E7E2D4] border-[#A8A8A8]" />
              <Skeleton className="h-3 w-20 bg-[#E7E2D4] border-[#A8A8A8]" />
            </div>
            <Skeleton className="h-7 w-5/6 bg-[#E7E2D4] border-[#A8A8A8]" />
            <Skeleton className="h-4 w-full bg-[#E7E2D4] border-[#A8A8A8]" />
            <Skeleton className="h-4 w-2/3 bg-[#E7E2D4] border-[#A8A8A8]" />
          </div>
        ))}
      </div>
    </div>
  );
}
