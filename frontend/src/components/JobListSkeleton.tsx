import { Skeleton } from "@/components/ui/skeleton";

export function JobListSkeleton() {
    return (
        <div className="divide-y divide-zinc-100">
            {[...Array(8)].map((_, i) => (
                <div key={i} className="p-4">
                    <Skeleton className="h-5 w-3/4 bg-zinc-100" />
                    <Skeleton className="h-4 w-1/2 mt-2 bg-zinc-100" />
                    <div className="flex gap-3 mt-3">
                        <Skeleton className="h-3 w-20 bg-zinc-100" />
                        <Skeleton className="h-3 w-16 bg-zinc-100" />
                    </div>
                </div>
            ))}
        </div>
    );
}
