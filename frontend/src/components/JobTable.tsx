"use client";

import { useState } from "react";
import { Job } from "@/types/job";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Building2, Calendar, ChevronRight, MapPin } from "lucide-react";
import { JobDetailSheet } from "./JobDetailSheet";

interface JobTableProps {
    jobs: Job[];
}

export function JobTable({ jobs }: JobTableProps) {
    const [selectedJob, setSelectedJob] = useState<Job | null>(null);
    const [sheetOpen, setSheetOpen] = useState(false);

    const handleViewDetails = (job: Job) => {
        setSelectedJob(job);
        setSheetOpen(true);
    };

    return (
        <>
            <div className="rounded-xl border bg-card shadow-sm overflow-hidden">
                <Table>
                    <TableHeader>
                        <TableRow className="bg-muted/50 hover:bg-muted/50">
                            <TableHead className="w-[300px]">Role</TableHead>
                            <TableHead>Company</TableHead>
                            <TableHead>Location</TableHead>
                            <TableHead>Source</TableHead>
                            <TableHead className="text-right">Action</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {jobs.length === 0 ? (
                            <TableRow>
                                <TableCell colSpan={6} className="h-32 text-center text-muted-foreground">
                                    <div className="flex flex-col items-center gap-2">
                                        <p>No jobs found.</p>
                                        <p className="text-sm">Run a scraper to get started.</p>
                                    </div>
                                </TableCell>
                            </TableRow>
                        ) : (
                            jobs.map((job) => (
                                <TableRow
                                    key={job.id}
                                    className="cursor-pointer hover:bg-muted/50 transition-colors"
                                    onClick={() => handleViewDetails(job)}
                                >
                                    <TableCell className="font-medium">
                                        <div className="flex flex-col gap-1">
                                            <span className="text-base font-semibold text-foreground">{job.title}</span>
                                            <div className="flex items-center gap-2 text-xs text-muted-foreground lg:hidden">
                                                <Building2 className="h-3 w-3" />
                                                {job.company}
                                            </div>
                                        </div>
                                    </TableCell>
                                    <TableCell className="hidden lg:table-cell">
                                        <div className="flex items-center gap-2 font-medium">
                                            <Building2 className="h-4 w-4 text-muted-foreground" />
                                            {job.company}
                                        </div>
                                    </TableCell>
                                    <TableCell>
                                        <div className="flex items-center gap-2 text-muted-foreground">
                                            <MapPin className="h-4 w-4" />
                                            <span className="truncate max-w-[150px]">{job.location}</span>
                                        </div>
                                    </TableCell>
                                    <TableCell>
                                        <Badge
                                            variant={
                                                job.source.toLowerCase().includes("linkedin")
                                                    ? "default"
                                                    : "secondary"
                                            }
                                            className="capitalize"
                                        >
                                            {job.source}
                                        </Badge>
                                    </TableCell>
                                    <TableCell className="text-right">
                                        <Button
                                            variant="ghost"
                                            size="sm"
                                            className="h-8 w-8 p-0"
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                handleViewDetails(job);
                                            }}
                                        >
                                            <ChevronRight className="h-4 w-4 text-muted-foreground" />
                                            <span className="sr-only">View Details</span>
                                        </Button>
                                    </TableCell>
                                </TableRow>
                            ))
                        )}
                    </TableBody>
                </Table>
            </div>

            <JobDetailSheet
                job={selectedJob}
                open={sheetOpen}
                onOpenChange={setSheetOpen}
            />
        </>
    );
}
