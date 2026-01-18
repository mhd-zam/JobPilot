"use client";

import { Job } from "@/types/job";
import { useState, useEffect } from "react";
import { useAuth } from "@/context/AuthContext";
import { resumeService, MatchAnalysis } from "@/services/resume.service";
import { MatchScore } from "@/components/MatchScore";
import { AIProcessingSkeleton } from "@/components/AIProcessingSkeleton";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { ScrollArea } from "@/components/ui/scroll-area";
import { cn } from "@/lib/utils";
import {
    ExternalLink,
    Bookmark,
    Building2,
    MapPin,
    Clock,
    Share2,
    DollarSign,
    CheckCircle2,
    Briefcase
} from "lucide-react";

interface JobDetailsProps {
    job: Job | null;
}

import { ApplicationModal } from "./ApplicationModal";
import { applicationService, GeneratedApplication } from "@/services/application.service";
import { Sparkles, FileText } from "lucide-react";

export function JobDetails({ job }: JobDetailsProps) {
    // 1. Hooks (Must be at top)
    const { user } = useAuth();
    const [analysis, setAnalysis] = useState<MatchAnalysis | null>(null);
    const [analyzing, setAnalyzing] = useState(false);

    // Application Generation State
    const [application, setApplication] = useState<GeneratedApplication | null>(null);
    const [showAppModal, setShowAppModal] = useState(false);

    // Reset analysis and fetch application when job changes
    useEffect(() => {
        setAnalysis(null);
        setApplication(null);
        if (job) {
            if (user && user.resumeText) {
                analyzeJob(job.description || job.title);
            }
            // Fetch existing application
            applicationService.getByJob(job.id).then(setApplication).catch(console.error);
        }
    }, [job?.id, user?.resumeText]);

    const analyzeJob = async (description: string) => {
        setAnalyzing(true);
        try {
            const result = await resumeService.analyzeJobMatch(description);
            setAnalysis(result);
        } catch (error) {
            console.error("Analysis failed", error);
        } finally {
            setAnalyzing(false);
        }
    };

    // 2. Conditional Rendering (Early returns)
    if (!job) {
        return (
            <div className="flex flex-col items-center justify-center h-full text-muted-foreground bg-muted/5">
                <div className="h-16 w-16 bg-muted rounded-lg flex items-center justify-center mb-6">
                    <Briefcase className="h-8 w-8 opacity-20" />
                </div>
                <h3 className="text-lg font-semibold text-foreground">No Job Selected</h3>
            </div>
        );
    }

    const initial = job.company.charAt(0).toUpperCase();

    // 3. Main Return
    return (
        <div className="h-full flex flex-col bg-card overflow-hidden relative">
            {/* Scrollable Content */}
            <div className="flex-1 overflow-y-auto custom-scrollbar">
                {/* Header Section */}
                <div className="px-8 pt-8 pb-6 border-b border-border/50">
                    <div className="flex items-start gap-6">
                        {/* Flat Monochrome Avatar */}
                        <div className="h-16 w-16 rounded-md border bg-muted/20 flex items-center justify-center shrink-0">
                            <span className="text-2xl font-bold text-foreground font-mono">
                                {initial}
                            </span>
                        </div>

                        <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-3 mb-2">
                                <Badge variant="secondary" className="rounded-md px-2 py-0 h-6 font-normal text-primary bg-primary/10 border-0 hover:bg-primary/20">
                                    {job.source}
                                </Badge>
                                <span className="text-xs text-muted-foreground flex items-center gap-1.5">
                                    <Clock className="h-3.5 w-3.5" />
                                    {job.postedAt || "Recently posted"}
                                </span>
                            </div>

                            <h1 className="text-2xl font-bold tracking-tight text-foreground mb-3 leading-tight">
                                {job.title}
                            </h1>

                            <div className="flex flex-wrap items-center gap-y-2 gap-x-5 text-sm text-muted-foreground">
                                <span className="flex items-center gap-2 font-medium text-foreground/80">
                                    <Building2 className="h-4 w-4 text-primary" />
                                    {job.company}
                                </span>
                                <span className="flex items-center gap-2">
                                    <MapPin className="h-4 w-4" />
                                    {job.location}
                                </span>
                            </div>
                        </div>
                    </div>

                    <div className="flex items-center gap-3 mt-6">
                        <Button className="h-10 px-6 rounded-md bg-primary hover:bg-primary/90 text-primary-foreground font-medium shadow-none border-0" asChild>
                            <a href={job.applyUrl} target="_blank" rel="noopener noreferrer">
                                Apply Now
                                <ExternalLink className="ml-2 h-4 w-4" />
                            </a>
                        </Button>

                        <Button
                            variant="outline"
                            className="h-10 gap-2 rounded-md border-primary/20 hover:bg-primary/5 hover:border-primary/50 text-foreground"
                            onClick={() => setShowAppModal(true)}
                        >
                            {application ? (
                                <>
                                    <FileText className="h-4 w-4 text-primary" />
                                    View Application
                                </>
                            ) : (
                                <>
                                    <Sparkles className="h-4 w-4 text-primary" />
                                    Generate Application
                                </>
                            )}
                        </Button>

                        <Button variant="outline" size="icon" className="h-10 w-10 rounded-md border-border hover:bg-muted hover:border-primary/50 shadow-none">
                            <Bookmark className="h-4 w-4" />
                        </Button>
                        <Button variant="outline" size="icon" className="h-10 w-10 rounded-md border-border hover:bg-muted hover:border-primary/50 shadow-none">
                            <Share2 className="h-4 w-4" />
                        </Button>
                    </div>
                </div>

                {/* Content */}
                <div className="p-8 max-w-4xl">

                    {/* AI Match Score Section */}
                    {user?.resumeText && (
                        <div className="mb-8">
                            {analyzing ? (
                                <AIProcessingSkeleton />
                            ) : analysis ? (
                                <MatchScore analysis={analysis} />
                            ) : null}
                        </div>
                    )}

                    {/* Highlights */}
                    <div className="mb-8 p-0">
                        <h3 className="text-xs font-bold text-muted-foreground uppercase tracking-widest mb-3">
                            Role Highlights
                        </h3>
                        <div className="flex flex-wrap gap-2">
                            <div className="rounded-md border border-border px-3 py-1.5 text-sm text-foreground bg-muted/5">Full-time</div>
                            <div className="rounded-md border border-border px-3 py-1.5 text-sm text-foreground bg-muted/5">Remote / Hybrid</div>
                            <div className="rounded-md border border-border px-3 py-1.5 text-sm text-foreground bg-muted/5">Mid-Senior Level</div>
                        </div>
                    </div>

                    <div className="mb-4">
                        <h3 className="text-xs font-bold text-muted-foreground uppercase tracking-widest mb-4">
                            Description
                        </h3>
                        <div>
                            <div className="whitespace-pre-line">
                                {job.description || "No detailed description available."}
                            </div>
                        </div>
                    </div>

                    {/* Bottom Card - Flat */}
                    <div className="mt-12 p-6 rounded-lg bg-primary/5 border border-primary/20">
                        <h4 className="font-semibold text-primary mb-2 flex items-center gap-2">
                            <CheckCircle2 className="h-5 w-5" />
                            Interested in this role?
                        </h4>
                        <p className="text-sm text-muted-foreground mb-4">
                            Make sure to check the full requirements on the source platform.
                        </p>
                        <Button variant="outline" size="sm" className="bg-background hover:bg-muted border-primary/30 text-primary shadow-none" asChild>
                            <a href={job.applyUrl} target="_blank" rel="noopener noreferrer">
                                Continue on {job.source}
                            </a>
                        </Button>
                    </div>

                    <div className="h-8"></div>
                </div>
            </div>

            <ApplicationModal
                jobId={job.id}
                jobTitle={job.title}
                existingApplication={application}
                open={showAppModal}
                onOpenChange={setShowAppModal}
                onApplicationUpdated={setApplication}
            />
        </div>
    );
}
