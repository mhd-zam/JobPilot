"use client";

import { Job } from "@/types/job";
import {
    Sheet,
    SheetContent,
    SheetHeader,
    SheetTitle,
    SheetFooter,
} from "@/components/ui/sheet";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Building2, Calendar, ExternalLink, MapPin, Globe } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

interface JobDetailSheetProps {
    job: Job | null;
    open: boolean;
    onOpenChange: (open: boolean) => void;
}

export function JobDetailSheet({ job, open, onOpenChange }: JobDetailSheetProps) {
    if (!job) return null;

    // Generate a consistent color for the avatar fallback based on company name
    const getAvatarColor = (name: string) => {
        const colors = [
            "bg-blue-500", "bg-emerald-500", "bg-violet-500",
            "bg-amber-500", "bg-rose-500", "bg-indigo-500"
        ];
        const index = name.length % colors.length;
        return colors[index];
    };

    const initial = job.company.charAt(0).toUpperCase();

    return (
        <Sheet open={open} onOpenChange={onOpenChange}>
            <SheetContent className="sm:max-w-2xl w-[95vw] p-0 flex flex-col h-full border-l border-zinc-200 dark:border-zinc-800 shadow-2xl">
                {/* Header Section */}
                <SheetHeader className="p-6 md:p-8 bg-zinc-50/50 dark:bg-zinc-900/50 backdrop-blur-sm border-b">
                    <div className="flex flex-col gap-6">
                        <div className="flex justify-between items-start gap-4">
                            <div className="flex items-start gap-4">
                                <div className={`h-16 w-16 rounded-xl ${getAvatarColor(job.company)} flex items-center justify-center shadow-sm`}>
                                    <span className="text-white text-2xl font-bold">{initial}</span>
                                </div>
                                <div className="space-y-1.5">
                                    <SheetTitle className="text-2xl md:text-3xl font-bold leading-tight tracking-tight">
                                        {job.title}
                                    </SheetTitle>
                                    <div className="flex items-center gap-2 text-base font-medium text-muted-foreground">
                                        <span className="text-foreground">{job.company}</span>
                                        <span className="text-zinc-300 dark:text-zinc-700">•</span>
                                        <span className="flex items-center gap-1 text-sm">
                                            <MapPin className="h-3.5 w-3.5" />
                                            {job.location}
                                        </span>
                                    </div>
                                </div>
                            </div>
                            <Badge
                                variant="secondary"
                                className="h-7 px-3 text-sm font-medium bg-white dark:bg-zinc-800 border-zinc-200 dark:border-zinc-700 shadow-sm shrink-0"
                            >
                                {job.source}
                            </Badge>
                        </div>

                        <div className="flex items-center gap-6 text-sm text-muted-foreground">
                            <div className="flex items-center gap-2 bg-background px-3 py-1.5 rounded-lg border shadow-sm">
                                <Calendar className="h-4 w-4 text-zinc-500" />
                                <span>Posted on {job.postedAt || "Unknown date"}</span>
                            </div>
                            <div className="flex items-center gap-2 bg-background px-3 py-1.5 rounded-lg border shadow-sm">
                                <Globe className="h-4 w-4 text-zinc-500" />
                                <span>Remote friendly</span> {/* Placeholder for now */}
                            </div>
                        </div>
                    </div>
                </SheetHeader>

                {/* Scrollable Content */}
                {/* Using native overflow-auto for reliable scrolling */}
                <div className="flex-1 overflow-y-auto">
                    <div className="p-6 md:p-8 max-w-none">
                        <div className="prose prose-zinc dark:prose-invert max-w-none">
                            <h3 className="text-lg font-semibold mb-3 text-foreground">About the role</h3>
                            {job.description ? (
                                <div className="whitespace-pre-line text-muted-foreground leading-relaxed text-[15px]">
                                    {job.description}
                                </div>
                            ) : (
                                <p className="italic text-muted-foreground">No description available.</p>
                            )}
                        </div>
                    </div>
                </div>

                {/* Footer */}
                <div className="p-6 border-t bg-background/95 backdrop-blur z-10">
                    <Button className="w-full h-12 text-base font-medium shadow-lg hover:shadow-xl transition-all" size="lg" asChild>
                        <a href={job.applyUrl} target="_blank" rel="noopener noreferrer">
                            Apply Now on {job.source}
                            <ExternalLink className="ml-2 h-4 w-4" />
                        </a>
                    </Button>
                </div>
            </SheetContent>
        </Sheet>
    );
}
