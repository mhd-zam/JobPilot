"use client";

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Separator } from "@/components/ui/separator";
import { Search, Filter } from "lucide-react";

interface FilterState {
    search: string;
    sourceLinkedin: boolean;
    sourceIndeed: boolean;
}

interface SidebarFiltersProps {
    filters: FilterState;
    setFilters: (filters: FilterState) => void;
}

export function SidebarFilters({ filters, setFilters }: SidebarFiltersProps) {
    const handleChange = (key: keyof FilterState, value: string | boolean) => {
        setFilters({ ...filters, [key]: value });
    };

    return (
        <div className="space-y-6">
            <div className="space-y-2">
                <Label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                    Search
                </Label>
                <div className="relative">
                    <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                    <Input
                        placeholder="Search roles, companies..."
                        className="pl-9"
                        value={filters.search}
                        onChange={(e) => handleChange("search", e.target.value)}
                    />
                </div>
            </div>

            <Separator />

            <div className="space-y-4">
                <div className="flex items-center gap-2">
                    <Filter className="h-4 w-4 text-primary" />
                    <h3 className="font-semibold">Filters</h3>
                </div>

                <div className="space-y-3">
                    <Label className="text-sm font-medium">Platform</Label>
                    <div className="flex items-center space-x-2">
                        <Checkbox
                            id="linkedin"
                            checked={filters.sourceLinkedin}
                            onCheckedChange={(checked) => handleChange("sourceLinkedin", checked)}
                        />
                        <Label htmlFor="linkedin" className="font-normal cursor-pointer">LinkedIn</Label>
                    </div>
                    <div className="flex items-center space-x-2">
                        <Checkbox
                            id="indeed"
                            checked={filters.sourceIndeed}
                            onCheckedChange={(checked) => handleChange("sourceIndeed", checked)}
                        />
                        <Label htmlFor="indeed" className="font-normal cursor-pointer">Indeed</Label>
                    </div>
                </div>
            </div>
        </div>
    );
}
