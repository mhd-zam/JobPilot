"use client";

import { cn } from "@/lib/utils";
import { Separator } from "@/components/ui/separator";

interface FilterChipsProps {
    source: "all" | "linkedin" | "indeed";
    onSourceChange: (value: "all" | "linkedin" | "indeed") => void;
    dateRange: "all" | "24h" | "7d" | "30d";
    onDateRangeChange: (value: "all" | "24h" | "7d" | "30d") => void;
}

export function FilterChips({
    source,
    onSourceChange,
    dateRange,
    onDateRangeChange
}: FilterChipsProps) {
    const sources = [
        { label: "All Sources", value: "all" },
        { label: "LinkedIn", value: "linkedin" },
        { label: "Indeed", value: "indeed" },
    ] as const;

    const dates = [
        { label: "Any time", value: "all" },
        { label: "Past 24h", value: "24h" },
        { label: "Past Week", value: "7d" },
        { label: "Past Month", value: "30d" },
    ] as const;

    return (
        <div className="border-b border-border/50 bg-background">
            <div className="max-w-7xl mx-auto px-5 py-2 flex items-center gap-4 overflow-x-auto no-scrollbar">
                {/* Source Filters */}
                <div className="flex items-center gap-1 shrink-0">
                    <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider mr-2">Source</span>
                    {sources.map((s) => (
                        <button
                            key={s.value}
                            onClick={() => onSourceChange(s.value)}
                            className={cn(
                                "px-3 py-1 rounded-md text-xs font-medium transition-colors border cursor-pointer",
                                source === s.value
                                    ? "bg-primary/10 border-primary/20 text-primary"
                                    : "bg-transparent border-transparent text-muted-foreground hover:bg-muted/50 hover:text-foreground"
                            )}
                        >
                            {s.label}
                        </button>
                    ))}
                </div>

                <Separator orientation="vertical" className="h-4 bg-border/50" />

                {/* Date Filters */}
                <div className="flex items-center gap-1 shrink-0">
                    <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider mr-2">Date Posted</span>
                    {dates.map((d) => (
                        <button
                            key={d.value}
                            onClick={() => onDateRangeChange(d.value)}
                            className={cn(
                                "px-3 py-1 rounded-md text-xs font-medium transition-colors border cursor-pointer",
                                dateRange === d.value
                                    ? "bg-primary/10 border-primary/20 text-primary"
                                    : "bg-transparent border-transparent text-muted-foreground hover:bg-muted/50 hover:text-foreground"
                            )}
                        >
                            {d.label}
                        </button>
                    ))}
                </div>
            </div>
        </div>
    );
}
