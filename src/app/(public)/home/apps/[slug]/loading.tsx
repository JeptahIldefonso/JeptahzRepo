import { Skeleton } from "@/components/ui/skeleton";

export default function AppDetailLoading() {
  return (
    <div className="space-y-8 max-w-5xl mx-auto">
      <Skeleton className="h-4 w-32 rounded-none bg-[#D6CFC0] border-[#B8B09F]" />

      <div className="text-center pb-4 space-y-3 max-w-2xl mx-auto">
        <Skeleton className="h-5 w-24 mx-auto rounded-none bg-[#D6CFC0] border-[#B8B09F]" />
        <Skeleton className="h-12 w-80 mx-auto rounded-none bg-[#D6CFC0] border-[#B8B09F]" />
      </div>

      <Skeleton className="aspect-video w-full rounded-none bg-[#D6CFC0] border-[#B8B09F]" />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 pt-4">
        <div className="lg:col-span-2 border border-[#6E6658]/30 bg-[#DFD9CC] p-7 space-y-4">
          <Skeleton className="h-4 w-full rounded-none bg-[#D6CFC0] border-[#B8B09F]" />
          <Skeleton className="h-4 w-5/6 rounded-none bg-[#D6CFC0] border-[#B8B09F]" />
          <Skeleton className="h-4 w-4/6 rounded-none bg-[#D6CFC0] border-[#B8B09F]" />
        </div>
        <div className="border border-[#6E6658]/30 bg-[#DFD9CC] p-6 space-y-4">
          <Skeleton className="h-4 w-28 rounded-none bg-[#D6CFC0] border-[#B8B09F]" />
          <div className="flex gap-2">
            <Skeleton className="h-6 w-16 rounded-none bg-[#D6CFC0] border-[#B8B09F]" />
            <Skeleton className="h-6 w-16 rounded-none bg-[#D6CFC0] border-[#B8B09F]" />
          </div>
        </div>
      </div>
    </div>
  );
}
