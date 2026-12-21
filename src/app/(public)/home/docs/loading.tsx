import { Skeleton } from "@/components/ui/skeleton";

export default function DocsLoading() {
  return (
    <div className="space-y-10">
      <div className="border-b border-[#6E6658]/30 pb-8 space-y-3">
        <Skeleton className="h-11 w-64 bg-[#D6CFC0] border-[#B8B09F]" />
        <Skeleton className="h-4 w-80 bg-[#D6CFC0] border-[#B8B09F]" />
      </div>

      <div className="space-y-6">
        {[1, 2, 3].map((i) => (
          <div key={i} className="border border-[#6E6658]/35 bg-[#DFD9CC] p-7 space-y-3">
            <div className="flex justify-between">
              <Skeleton className="h-4 w-24 bg-[#D6CFC0] border-[#B8B09F]" />
              <Skeleton className="h-3 w-20 bg-[#D6CFC0] border-[#B8B09F]" />
            </div>
            <Skeleton className="h-7 w-5/6 bg-[#D6CFC0] border-[#B8B09F]" />
            <Skeleton className="h-4 w-full bg-[#D6CFC0] border-[#B8B09F]" />
            <Skeleton className="h-4 w-2/3 bg-[#D6CFC0] border-[#B8B09F]" />
          </div>
        ))}
      </div>
    </div>
  );
}
