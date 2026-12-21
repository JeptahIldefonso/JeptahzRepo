import { Skeleton } from "@/components/ui/skeleton";

export default function HubLoading() {
  return (
    <div className="w-full space-y-16 py-4 sm:py-6">
      <div className="border-b border-[#6E6658]/30 pb-8 space-y-3">
        <Skeleton className="h-12 w-64 bg-[#D6CFC0] border-[#B8B09F]" />
        <Skeleton className="h-4 w-full max-w-lg bg-[#D6CFC0] border-[#B8B09F]" />
      </div>

      <div className="space-y-4">
        <div className="flex justify-between">
          <Skeleton className="h-3 w-32 bg-[#D6CFC0] border-[#B8B09F]" />
          <Skeleton className="h-3 w-20 bg-[#D6CFC0] border-[#B8B09F]" />
        </div>
        <div className="border border-[#6E6658]/35 bg-[#DFD9CC] p-8 space-y-5">
          <div className="flex gap-2">
            <Skeleton className="h-5 w-16 bg-[#D6CFC0] border-[#B8B09F]" />
            <Skeleton className="h-5 w-24 bg-[#D6CFC0] border-[#B8B09F]" />
          </div>
          <Skeleton className="h-9 w-72 bg-[#D6CFC0] border-[#B8B09F]" />
          <Skeleton className="h-4 w-full max-w-md bg-[#D6CFC0] border-[#B8B09F]" />
          <div className="pt-4 border-t border-[#6E6658]/25 flex gap-3">
            <Skeleton className="h-10 w-36 bg-[#D6CFC0] border-[#B8B09F]" />
            <Skeleton className="h-10 w-24 bg-[#D6CFC0] border-[#B8B09F]" />
          </div>
        </div>
      </div>

      <div className="divide-y divide-[#B8B09F]/60">
        {[1, 2, 3].map((i) => (
          <div key={i} className="py-6 space-y-3">
            <div className="flex justify-between">
              <Skeleton className="h-3 w-16 bg-[#D6CFC0] border-[#B8B09F]" />
              <Skeleton className="h-3 w-20 bg-[#D6CFC0] border-[#B8B09F]" />
            </div>
            <Skeleton className="h-7 w-3/4 bg-[#D6CFC0] border-[#B8B09F]" />
            <Skeleton className="h-4 w-full max-w-md bg-[#D6CFC0] border-[#B8B09F]" />
          </div>
        ))}
      </div>
    </div>
  );
}
