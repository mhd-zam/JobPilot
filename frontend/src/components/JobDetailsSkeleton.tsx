import { Skeleton } from "@/components/ui/skeleton";

export function JobDetailsSkeleton() {
    return (
        <div className="h-full flex flex-col bg-card overflow-hidden">
            <div className="flex-1 overflow-y-auto p-4 custom-scrollbar">
                {/* Header Section */}
                <div className="px-4 py-6 border-b border-border/50">
                    <div className="flex items-start gap-6">
                        <Skeleton className="h-16 w-16 rounded-md shrink-0" />
                        <div className="flex-1 space-y-3">
                            <Skeleton className="h-4 w-24" />
                            <Skeleton className="h-8 w-3/4" />
                            <div className="flex gap-4">
                                <Skeleton className="h-4 w-32" />
                                <Skeleton className="h-4 w-32" />
                            </div>
                        </div>
                    </div>

                    <div className="flex items-center gap-3 mt-6">
                        <Skeleton className="h-10 w-32 rounded-md" />
                        <Skeleton className="h-10 w-10 rounded-md" />
                        <Skeleton className="h-10 w-10 rounded-md" />
                    </div>
                </div>

                {/* Content */}
                <div className="p-8 max-w-4xl space-y-8">
                    {/* Highlights */}
                    <div className="space-y-3">
                        <Skeleton className="h-3 w-24" />
                        <div className="flex gap-2">
                            <Skeleton className="h-8 w-24 rounded-md" />
                            <Skeleton className="h-8 w-32 rounded-md" />
                            <Skeleton className="h-8 w-28 rounded-md" />
                        </div>
                    </div>

                    {/* Description */}
                    <div className="space-y-4">
                        <Skeleton className="h-3 w-20" />
                        <Skeleton className="h-4 w-full" />
                        <Skeleton className="h-4 w-full" />
                        <Skeleton className="h-4 w-5/6" />
                        <Skeleton className="h-4 w-full" />
                        <Skeleton className="h-4 w-4/5" />
                    </div>
                </div>
            </div>
        </div>
    );
}
