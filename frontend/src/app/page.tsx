"use client";

import { useState, useEffect } from "react";
import axios from "axios";
import { Job } from "@/types/job";
import { SearchBar } from "@/components/SearchBar";
import { FilterChips } from "@/components/FilterChips";
import { JobListItem } from "@/components/JobListItem";
import { JobDetails } from "@/components/JobDetails";
import { JobListSkeleton } from "@/components/JobListSkeleton";
import { EmptyState } from "@/components/EmptyState";
import { Header } from "@/components/Header";

export default function JobPortal() {
    const [jobs, setJobs] = useState<Job[]>([]);
    const [loading, setLoading] = useState(true);

    // Filter States
    const [keyword, setKeyword] = useState("");
    const [location, setLocation] = useState("");
    const [source, setSource] = useState<"all" | "linkedin" | "indeed">("all");

    const [selectedJobId, setSelectedJobId] = useState<string | null>(null);

    // Fetch Jobs
    const fetchJobs = async () => {
        setLoading(true);
        try {
            const { data } = await axios.get("http://localhost:4000/api/jobs");

            // Handle different response structures:
            // 1. Flat array: [...]
            // 2. Wrapped data: { success: true, data: [...] }
            // 3. Wrapped jobs: { jobs: [...] }
            let jobList: Job[] = [];

            if (Array.isArray(data)) {
                jobList = data;
            } else if (data?.data && Array.isArray(data.data)) {
                jobList = data.data;
            } else if (data?.jobs && Array.isArray(data.jobs)) {
                jobList = data.jobs;
            }

            setJobs(jobList);

            if (jobList.length > 0 && !selectedJobId) {
                setSelectedJobId(jobList[0].id);
            }
        } catch (error) {
            console.error("Failed to fetch jobs:", error);
            setJobs([]);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchJobs();
    }, []);

    // Filter Logic
    const filteredJobs = jobs.filter((job) => {
        const matchesKeyword =
            (job.title?.toLowerCase() || "").includes(keyword.toLowerCase()) ||
            (job.company?.toLowerCase() || "").includes(keyword.toLowerCase());
        const matchesLocation = (job.location?.toLowerCase() || "")
            .includes(location.toLowerCase());
        const matchesSource = source === "all" || (job.source?.toLowerCase() || "") === source;

        return matchesKeyword && matchesLocation && matchesSource;
    });

    const selectedJob = jobs.find((j) => j.id === selectedJobId) || null;
    const displayJobs = filteredJobs;

    return (
        <div className="flex flex-col h-screen bg-background">
            {/* Reusable Header */}
            <Header />

            {/* Main Layout */}
            <div className="flex flex-1 overflow-hidden">
                <div className="flex flex-col w-full max-w-7xl mx-auto">
                    {/* Filters & Search */}
                    <SearchBar
                        keyword={keyword}
                        location={location}
                        onKeywordChange={setKeyword}
                        onLocationChange={setLocation}
                    />
                    <FilterChips source={source} onSourceChange={setSource} />

                    <div className="flex flex-1 overflow-hidden border-t border-border/50">
                        {/* Left: Job List */}
                        <div className="w-[400px] border-r border-border/50 overflow-y-auto bg-background/50 custom-scrollbar">
                            {loading ? (
                                <JobListSkeleton />
                            ) : displayJobs.length > 0 ? (
                                <div className="divide-y divide-border/50">
                                    {displayJobs.map((job) => (
                                        <JobListItem
                                            key={job.id}
                                            job={job}
                                            isSelected={selectedJobId === job.id}
                                            onClick={() => setSelectedJobId(job.id)}
                                        />
                                    ))}
                                </div>
                            ) : (
                                <EmptyState onReset={() => {
                                    setKeyword("");
                                    setLocation("");
                                    setSource("all");
                                }} />
                            )}
                        </div>

                        {/* Right: Job Details */}
                        <div className="flex-1 overflow-hidden bg-background">
                            <JobDetails job={selectedJob} />
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
