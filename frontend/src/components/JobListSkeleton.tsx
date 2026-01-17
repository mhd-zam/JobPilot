import { Skeleton } from "@/components/ui/skeleton";

export function JobListSkeleton() {
    return (
        <div className="divide-y divide-border/50">
            {[...Array(8)].map((_, i) => (
                <div key={i} className="p-4 flex items-start gap-3">
                    {/* Avatar Skeleton */}
                    <Skeleton className="h-10 w-10 rounded-md shrink-0" />

                    <div className="flex-1 min-w-0 space-y-2">
                        {/* Title & Date */}
                        <div className="flex items-center justify-between gap-2">
                            <Skeleton className="h-4 w-3/4" />
                            <Skeleton className="h-3 w-8" />
                        </div>

                        {/* Company */}
                        <Skeleton className="h-3 w-1/3" />

                        {/* Meta Tags */}
                        <div className="flex items-center gap-2 pt-1">
                            <Skeleton className="h-3 w-16" />
                            <Skeleton className="h-3 w-20" />
                        </div>
                    </div>
                </div>
            ))}
        </div>
    );
}
