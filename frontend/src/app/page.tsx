"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { jobService } from "@/services/job.service";
import { Job } from "@/types/job";
import { SearchBar } from "@/components/SearchBar";
import { FilterChips } from "@/components/FilterChips";
import { JobListItem } from "@/components/JobListItem";
import { JobDetails } from "@/components/JobDetails";
import { JobListSkeleton } from "@/components/JobListSkeleton";
import { JobDetailsSkeleton } from "@/components/JobDetailsSkeleton";
import { EmptyState } from "@/components/EmptyState";
import { Header } from "@/components/Header";
import { Loader2 } from "lucide-react";

export default function JobPortal() {
    const [jobs, setJobs] = useState<Job[]>([]);
    const [loading, setLoading] = useState(true); // Initial load
    const [fetchingMore, setFetchingMore] = useState(false); // Infinite scroll load

    // Filter States
    const [keyword, setKeyword] = useState("");
    const [location, setLocation] = useState("");
    const [source, setSource] = useState<"all" | "linkedin" | "indeed">("all");
    const [dateRange, setDateRange] = useState<"all" | "24h" | "7d" | "30d">("all");

    // Pagination States
    const [page, setPage] = useState(1);
    const [hasMore, setHasMore] = useState(true);

    const [selectedJobId, setSelectedJobId] = useState<string | null>(null);
    const observerTarget = useRef(null);

    // Auth Protection
    const { user, isLoading: authLoading } = useAuth();
    const router = useRouter();

    useEffect(() => {
        if (!authLoading && !user) {
            router.push("/login");
        }
    }, [user, authLoading, router]);

    // Debounce ref to prevent rapid API calls
    const debounceRef = useRef<NodeJS.Timeout>(null);

    const fetchJobs = useCallback(async (isReset = false, currentPage = 1) => {
        if (!user) return; // Don't fetch if not logged in

        try {
            if (isReset) {
                setLoading(true);
            } else {
                setFetchingMore(true);
            }

            const params = {
                page: currentPage,
                limit: 10,
                keyword,
                location,
                source,
                dateRange
            };

            const data = await jobService.getJobs(params);

            const newJobs = data.data || [];
            const pagination = data.pagination;

            if (isReset) {
                setJobs(newJobs);
                if (newJobs.length > 0) setSelectedJobId(newJobs[0].id);
            } else {
                setJobs((prev) => [...prev, ...newJobs]);
            }

            setHasMore(pagination ? pagination.hasMore : false);

        } catch (error) {
            console.error("Failed to fetch jobs:", error);
        } finally {
            setLoading(false);
            setFetchingMore(false);
        }
    }, [keyword, location, source, dateRange, user]);

    // Effect for Filters (Debounced)
    useEffect(() => {
        if (debounceRef.current) clearTimeout(debounceRef.current);

        debounceRef.current = setTimeout(() => {
            setPage(1);
            fetchJobs(true, 1);
        }, 500); // 500ms debounce

        return () => {
            if (debounceRef.current) clearTimeout(debounceRef.current);
        };
    }, [keyword, location, source, dateRange, fetchJobs]);

    // Effect for Infinite Scroll
    useEffect(() => {
        // Determine if we should load more
        if (page > 1) {
            fetchJobs(false, page);
        }
    }, [page]); // Removed fetchJobs from dependency to avoid loop, strictly page driven

    // Intersection Observer
    useEffect(() => {
        const observer = new IntersectionObserver(
            (entries) => {
                if (entries[0].isIntersecting && hasMore && !loading && !fetchingMore) {
                    setPage((prev) => prev + 1);
                }
            },
            { threshold: 1.0 }
        );

        if (observerTarget.current) {
            observer.observe(observerTarget.current);
        }

        return () => {
            if (observerTarget.current) observer.unobserve(observerTarget.current);
        };
    }, [hasMore, loading, fetchingMore]);

    const selectedJob = jobs.find((j) => j.id === selectedJobId) || null;

    return (
        <div className="flex flex-col h-screen bg-background">
            <Header />

            <div className="flex flex-1 overflow-hidden">
                <div className="flex flex-col w-full max-w-7xl mx-auto">
                    <SearchBar
                        keyword={keyword}
                        location={location}
                        onKeywordChange={setKeyword}
                        onLocationChange={setLocation}
                    />
                    <FilterChips
                        source={source}
                        onSourceChange={setSource}
                        dateRange={dateRange}
                        onDateRangeChange={setDateRange}
                    />

                    <div className="flex flex-1 overflow-hidden p-4 gap-4 bg-background">
                        {/* Left: Job List Card */}
                        <div className="w-[400px] flex flex-col bg-card rounded-xl border border-border/50 overflow-hidden">
                            <div className="flex-1 overflow-y-auto custom-scrollbar bg-card">
                                {loading && page === 1 ? (
                                    <JobListSkeleton />
                                ) : jobs.length > 0 ? (
                                    <div className="divide-y divide-border/50">
                                        {jobs.map((job) => (
                                            <JobListItem
                                                key={job.id}
                                                job={job}
                                                isSelected={selectedJobId === job.id}
                                                onClick={() => setSelectedJobId(job.id)}
                                            />
                                        ))}

                                        {/* Infinite Scroll Trigger & Loader */}
                                        <div ref={observerTarget} className="h-10 flex items-center justify-center p-4">
                                            {fetchingMore && <Loader2 className="h-5 w-5 animate-spin text-primary" />}
                                            {!hasMore && jobs.length > 0 && (
                                                <span className="text-xs text-muted-foreground">No more jobs</span>
                                            )}
                                        </div>
                                    </div>
                                ) : (
                                    <EmptyState onReset={() => {
                                        setKeyword("");
                                        setLocation("");
                                        setSource("all");
                                        setDateRange("all");
                                    }} />
                                )}
                            </div>
                        </div>

                        {/* Right: Job Details Card */}
                        <div className="flex-1 flex flex-col bg-card rounded-xl border border-border/50 overflow-hidden">
                            <div className="flex-1 overflow-y-auto bg-card custom-scrollbar">
                                {loading && page === 1 ? (
                                    <JobDetailsSkeleton />
                                ) : (
                                    <JobDetails job={selectedJob} />
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
