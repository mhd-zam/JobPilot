"use client";

import { useState } from "react";
import { Header } from "@/components/Header";
import { scrapeService } from "@/services/scrape.service";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { AlertCircle, CheckCircle2, RefreshCw, Linkedin, Database } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";

export default function ConfigurePage() {
    const [isSyncing, setIsSyncing] = useState(false);
    const [syncStatus, setSyncStatus] = useState<{ type: 'success' | 'error', message: string } | null>(null);

    const handleSyncLinkedIn = async () => {
        setIsSyncing(true);
        setSyncStatus(null);
        try {
            // Trigger LinkedIn Scraper
            await scrapeService.scrapeLinkedin({
                keywords: ["software engineer", "developer"], // Default configs
                locations: ["Dubai"],
            });
            setSyncStatus({ type: 'success', message: "LinkedIn sync started successfully. Jobs will appear shortly." });
        } catch (error) {
            console.error("Sync failed:", error);
            setSyncStatus({ type: 'error', message: "Failed to start LinkedIn sync. Please check the backend connection." });
        } finally {
            setIsSyncing(false);
        }
    };

    return (
        <div className="min-h-screen bg-background flex flex-col">
            <Header />

            <main className="flex-1 max-w-5xl mx-auto w-full px-5 py-8">
                <div className="mb-8">
                    <h1 className="text-3xl font-bold tracking-tight mb-2">Configuration</h1>
                    <p className="text-muted-foreground">
                        Manage data sources and configure scraper settings.
                    </p>
                </div>

                {syncStatus && (
                    <Alert variant={syncStatus.type === 'error' ? "destructive" : "default"} className={`mb-6 ${syncStatus.type === 'success' ? 'border-primary/50 bg-primary/5 text-primary' : ''}`}>
                        {syncStatus.type === 'success' ? <CheckCircle2 className="h-4 w-4" /> : <AlertCircle className="h-4 w-4" />}
                        <AlertTitle>{syncStatus.type === 'success' ? "Success" : "Error"}</AlertTitle>
                        <AlertDescription>{syncStatus.message}</AlertDescription>
                    </Alert>
                )}

                <div className="grid gap-6 md:grid-cols-2">
                    {/* LinkedIn Scraper Card */}
                    <Card className="border shadow-none">
                        <CardHeader className="pb-4">
                            <div className="flex items-center justify-between">
                                <div className="flex items-center gap-2">
                                    <div className="h-10 w-10 rounded-lg bg-[#0077b5]/10 flex items-center justify-center text-[#0077b5]">
                                        <Linkedin className="h-6 w-6" />
                                    </div>
                                    <div>
                                        <CardTitle className="text-lg">LinkedIn Jobs</CardTitle>
                                        <CardDescription>Source: linkedin.com</CardDescription>
                                    </div>
                                </div>
                                <Badge variant="outline" className="bg-primary/5 text-primary border-primary/20">Active</Badge>
                            </div>
                        </CardHeader>
                        <CardContent>
                            <div className="space-y-4">
                                <div className="text-sm text-muted-foreground">
                                    Scrapes jobs based on configured keywords and locations.
                                    <br />
                                    <span className="font-medium text-foreground">Defaults:</span> Software Engineer, Dubai.
                                </div>
                                <Button
                                    onClick={handleSyncLinkedIn}
                                    disabled={isSyncing}
                                    className="w-full bg-[#0077b5] hover:bg-[#0077b5]/90 text-white shadow-none"
                                >
                                    <RefreshCw className={`mr-2 h-4 w-4 ${isSyncing ? "animate-spin" : ""}`} />
                                    {isSyncing ? "Syncing..." : "Sync LinkedIn Jobs"}
                                </Button>
                            </div>
                        </CardContent>
                    </Card>

                    {/* Indeed Scraper Card (Placeholder) */}
                    <Card className="border shadow-none opacity-60">
                        <CardHeader className="pb-4">
                            <div className="flex items-center justify-between">
                                <div className="flex items-center gap-2">
                                    <div className="h-10 w-10 rounded-lg bg-orange-500/10 flex items-center justify-center text-orange-600">
                                        <Database className="h-6 w-6" />
                                    </div>
                                    <div>
                                        <CardTitle className="text-lg">Indeed Jobs</CardTitle>
                                        <CardDescription>Source: indeed.com</CardDescription>
                                    </div>
                                </div>
                                <Badge variant="outline" className="text-muted-foreground">Coming Soon</Badge>
                            </div>
                        </CardHeader>
                        <CardContent>
                            <div className="space-y-4">
                                <div className="text-sm text-muted-foreground">
                                    Indeed scraping integration is currently under development.
                                </div>
                                <Button disabled variant="outline" className="w-full">
                                    Configure
                                </Button>
                            </div>
                        </CardContent>
                    </Card>
                </div>
            </main>
        </div>
    );
}
