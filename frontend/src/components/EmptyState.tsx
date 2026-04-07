"use client";

import { Button } from "@/components/ui/button";
import { SearchX } from "lucide-react";

interface EmptyStateProps {
    onReset?: () => void;
}

export function EmptyState({ onReset }: EmptyStateProps) {
    return (
        <div className="flex flex-col items-center justify-center py-12 px-6 text-center space-y-4">
            <div className="h-16 w-16 bg-muted rounded-full flex items-center justify-center">
                <SearchX className="h-8 w-8 text-muted-foreground" />
            </div>
            <div className="space-y-1">
                <h3 className="font-semibold text-lg">No jobs found</h3>
                <p className="text-sm text-muted-foreground max-w-xs mx-auto">
                    We couldn&apos;t find any jobs matching your current filters. Try adjusting your search or sync new jobs.
                </p>
            </div>
            {onReset && (
                <Button variant="outline" onClick={onReset}>
                    Clear Filters
                </Button>
            )}
        </div>
    );
}
