"use client";

import { Job } from "@/types/job";
import { cn } from "@/lib/utils";
import { Building2, MapPin } from "lucide-react";

interface JobListItemProps {
    job: Job;
    isSelected: boolean;
    onClick: () => void;
}

export function JobListItem({ job, isSelected, onClick }: JobListItemProps) {
    const initial = job.company.charAt(0).toUpperCase();

    return (
        <button
            onClick={onClick}
            className={cn(
                "w-full text-left p-4 border-b border-border/50 transition-colors group cursor-pointer",
                "hover:bg-muted/40",
                isSelected
                    ? "bg-primary/5"
                    : "bg-card"
            )}
        >
            <div className="flex items-start gap-3">
                {/* Flat Minimal Avatar */}
                <div className={cn(
                    "h-10 w-10 rounded-md border flex items-center justify-center shrink-0 font-mono text-sm transition-colors",
                    isSelected
                        ? "bg-background border-primary/30 text-primary"
                        : "bg-muted/10 border-border text-muted-foreground group-hover:border-primary/20 group-hover:text-foreground"
                )}>
                    {initial}
                </div>

                <div className="flex-1 min-w-0 space-y-1">
                    <div className="flex items-center justify-between gap-2">
                        <h3 className={cn(
                            "font-medium text-sm leading-tight truncate",
                            isSelected ? "text-primary" : "text-foreground"
                        )}>
                            {job.title}
                        </h3>
                        {job.postedAt && (
                            <span className="text-[10px] text-muted-foreground shrink-0 tabular-nums">
                                Now
                            </span>
                        )}
                    </div>

                    <div className="flex items-center gap-2">
                        <span className="text-xs text-muted-foreground truncate flex items-center gap-1.5">
                            <Building2 className="h-3 w-3" />
                            {job.company}
                        </span>
                    </div>

                    <div className="flex items-center gap-2 text-[10px] text-muted-foreground/80 pt-0.5">
                        <span className="uppercase tracking-wider font-semibold text-[9px] text-primary/70">
                            {job.source}
                        </span>
                        <span>•</span>
                        <span className="flex items-center gap-1 truncate">
                            <MapPin className="h-3 w-3" />
                            {job.location}
                        </span>
                    </div>
                </div>
            </div>
        </button>
    );
}
