"use client";

import { Input } from "@/components/ui/input";
import { Search, MapPin } from "lucide-react";

interface SearchBarProps {
    keyword: string;
    location: string;
    onKeywordChange: (value: string) => void;
    onLocationChange: (value: string) => void;
}

export function SearchBar({
    keyword,
    location,
    onKeywordChange,
    onLocationChange,
}: SearchBarProps) {
    return (
        <div className="sticky top-0 z-20 bg-background border-b border-border/50">
            <div className="max-w-7xl mx-auto px-5 py-3">
                <div className="flex items-center gap-3">
                    {/* Keyword Search - Flat */}
                    <div className="relative flex-1">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground/70" />
                        <Input
                            placeholder="Search by company, title, or keywords"
                            value={keyword}
                            onChange={(e) => onKeywordChange(e.target.value)}
                            className="pl-9 h-10 bg-muted/20 border-border hover:border-primary/30 focus-visible:ring-1 focus-visible:ring-primary/50 shadow-none rounded-md transition-colors"
                        />
                    </div>

                    {/* Location Search - Flat */}
                    <div className="relative flex-1 max-w-sm">
                        <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground/70" />
                        <Input
                            placeholder="City, state, or remote"
                            value={location}
                            onChange={(e) => onLocationChange(e.target.value)}
                            className="pl-9 h-10 bg-muted/20 border-border hover:border-primary/30 focus-visible:ring-1 focus-visible:ring-primary/50 shadow-none rounded-md transition-colors"
                        />
                    </div>
                </div>
            </div>
        </div>
    );
}
