import { Skeleton } from "@/components/ui/skeleton";

export default function AppsLoading() {
  return (
    <div className="space-y-10">
      <div className="border-b border-[#6E6658]/30 pb-8 space-y-3">
        <Skeleton className="h-11 w-56 bg-[#D6CFC0] border-[#B8B09F]" />
        <Skeleton className="h-4 w-80 bg-[#D6CFC0] border-[#B8B09F]" />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
        {[1, 2, 3].map((i) => (
          <div key={i} className="border border-[#6E6658]/35 bg-[#DFD9CC] overflow-hidden space-y-4 p-5">
            <Skeleton className="aspect-video w-full bg-[#D6CFC0] border-[#B8B09F]" />
            <Skeleton className="h-6 w-3/4 bg-[#D6CFC0] border-[#B8B09F]" />
            <Skeleton className="h-4 w-full bg-[#D6CFC0] border-[#B8B09F]" />
            <div className="flex gap-2 pt-2">
              <Skeleton className="h-8 w-24 bg-[#D6CFC0] border-[#B8B09F]" />
              <Skeleton className="h-8 w-16 bg-[#D6CFC0] border-[#B8B09F]" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
