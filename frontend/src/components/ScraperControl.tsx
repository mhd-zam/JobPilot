"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { api } from "@/services/api";
import { Loader2, RefreshCw } from "lucide-react";
import { Input } from "@/components/ui/input";

export function ScraperControl({ onScrapeComplete }: { onScrapeComplete: () => void }) {
    const [loading, setLoading] = useState<string | null>(null);
    const [locations, setLocations] = useState("Dubai, Riyadh"); // Shorter default

    const handleScrape = async (source: "indeed" | "linkedin") => {
        try {
            setLoading(source);
            const locArray = locations.split(",").map((l) => l.trim()).filter(Boolean);
            await api.post(`/scrape/${source}`, { locations: locArray });
            onScrapeComplete();
        } catch (error) {
            console.error(`Error scraping ${source}:`, error);
        } finally {
            setLoading(null);
        }
    };

    return (
        <div className="space-y-3">
            <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                Target Locations
            </label>
            <Input
                value={locations}
                onChange={(e) => setLocations(e.target.value)}
                placeholder="Dubai, Riyadh"
                className="h-9"
            />
            <div className="grid grid-cols-2 gap-2">
                <Button
                    onClick={() => handleScrape("linkedin")}
                    disabled={!!loading}
                    size="sm"
                    className="w-full bg-[#0a66c2] hover:bg-[#004182] text-white"
                >
                    {loading === "linkedin" ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                        <span className="flex items-center gap-1.5">
                            <RefreshCw className="h-3.5 w-3.5" />
                            LinkedIn
                        </span>
                    )}
                </Button>
                <Button
                    onClick={() => handleScrape("indeed")}
                    disabled={!!loading}
                    variant="outline"
                    size="sm"
                    className="w-full"
                >
                    {loading === "indeed" ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                        <span className="flex items-center gap-1.5">
                            <RefreshCw className="h-3.5 w-3.5" />
                            Indeed
                        </span>
                    )}
                </Button>
            </div>
        </div>
    );
}
