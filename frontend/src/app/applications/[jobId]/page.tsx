"use client";

import { useEffect, useState, use } from "react";
import { useRouter } from "next/navigation";
import ReactMarkdown from "react-markdown";
import { useAuth } from "@/context/AuthContext";
import { applicationService, GeneratedApplication } from "@/services/application.service";
import { jobService } from "@/services/job.service";
import { Job } from "@/types/job";
import { TemplateSelector } from "@/components/TemplateSelector";
import { ResumePreview } from "@/components/ResumePreview";
import { TemplateType } from "@/components/templates/ResumeTemplates";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { Separator } from "@/components/ui/separator";
import {
    Loader2,
    ArrowLeft,
    Sparkles,
    Copy,
    Download,
    Maximize2,
    Minimize2,
    LayoutTemplate,
    Search
} from "lucide-react";
import { toast } from "sonner";
import { Header } from "@/components/Header";
import { Badge } from "@/components/ui/badge";

export default function ApplicationPage({ params }: { params: Promise<{ jobId: string }> }) {
    const { jobId } = use(params);
    const router = useRouter();
    const { user, isLoading: authLoading } = useAuth();

    // Data
    const [job, setJob] = useState<Job | null>(null);
    const [application, setApplication] = useState<GeneratedApplication | null>(null);
    const [loading, setLoading] = useState(true);
    const [generating, setGenerating] = useState(false);

    // Form State
    const [coverLetter, setCoverLetter] = useState("");
    const [resume, setResume] = useState("");

    // UI State
    const [activeTab, setActiveTab] = useState("resume");
    const [selectedTemplate, setSelectedTemplate] = useState<TemplateType>("classic");
    const [isPreviewExpanded, setIsPreviewExpanded] = useState(false);

    useEffect(() => {
        if (!authLoading && !user) {
            router.push("/login");
            return;
        }

        const fetchData = async () => {
            try {
                const [jobData, appData] = await Promise.all([
                    jobService.getJobs({}).then(res => res.data.find(j => j.id === jobId) || null),
                    applicationService.getByJob(jobId)
                ]);

                setJob(jobData);
                setApplication(appData);

                if (appData) {
                    setCoverLetter(appData.coverLetter || "");
                    setResume(appData.customResume || "");
                }
            } catch (error) {
                console.error("Failed to load application data", error);
                toast.error("Error loading data");
            } finally {
                setLoading(false);
            }
        };

        if (user) fetchData();
    }, [jobId, user, authLoading, router]);

    const handleGenerate = async () => {
        setGenerating(true);
        try {
            const data = await applicationService.generate(jobId);
            setApplication(data);
            setCoverLetter(data.coverLetter || "");
            setResume(data.customResume || "");
            toast.success("Application Generated", { description: "Tailored for this job!" });
        } catch (error) {
            console.error("Generation failed:", error);
            toast.error("Generation Failed");
        } finally {
            setGenerating(false);
        }
    };

    const handleCopy = (text: string) => {
        navigator.clipboard.writeText(text);
        toast.success("Copied to clipboard");
    };

    if (loading) {
        return (
            <div className="h-screen flex items-center justify-center bg-background">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
        );
    }

    if (!job) {
        return (
            <div className="h-screen flex flex-col items-center justify-center gap-4">
                <p>Job not found</p>
                <Button onClick={() => router.back()}>Go Back</Button>
            </div>
        );
    }

    return (
        <div className="h-screen flex flex-col bg-background overflow-hidden font-sans">
            <Header />

            {/* Top Bar - Job Info & Actions */}
            <div className="h-16 border-b border-border bg-card/60 backdrop-blur-sm flex items-center justify-between px-6 shrink-0 z-20">
                <div className="flex items-center gap-4">
                    <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => router.back()}
                        className="text-muted-foreground hover:text-foreground"
                    >
                        <ArrowLeft className="h-5 w-5" />
                    </Button>
                    <div className="h-8 w-px bg-border/50 mx-2" />
                    <div>
                        <h1 className="text-sm font-bold text-foreground leading-none mb-1.5">{job.title}</h1>
                        <div className="flex items-center gap-2 text-xs text-muted-foreground">
                            <span className="font-medium text-foreground/70">{job.company}</span>
                            <span>•</span>
                            <span>{job.location}</span>
                        </div>
                    </div>
                </div>

                <div className="flex items-center gap-3">
                    {application && (
                        <div className="flex items-center gap-2 mr-4 bg-green-500/10 text-green-600 px-3 py-1.5 rounded-full text-xs font-medium border border-green-500/20">
                            <Sparkles className="h-3.5 w-3.5" />
                            <span>Ready</span>
                        </div>
                    )}

                    <Button
                        onClick={handleGenerate}
                        disabled={generating}
                        className="h-9 shadow-md shadow-primary/10 transition-all hover:shadow-primary/20"
                    >
                        {generating ? (
                            <>
                                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                                Generating...
                            </>
                        ) : (
                            <>
                                <Sparkles className="h-4 w-4 mr-2" />
                                {application ? "Regenerate" : "Generate Application"}
                            </>
                        )}
                    </Button>
                </div>
            </div>

            <main className="flex-1 flex overflow-hidden">
                <Tabs value={activeTab} onValueChange={setActiveTab} className="flex-1 flex flex-col overflow-hidden">

                    {/* Toolbar */}
                    <div className="h-12 border-b border-border bg-background flex items-center justify-between px-6 shrink-0">
                        <TabsList className="h-8 bg-muted/50 p-0.5 border border-border/40">
                            <TabsTrigger value="resume" className="text-xs px-4 h-full">Resume</TabsTrigger>
                            <TabsTrigger value="cover-letter" className="text-xs px-4 h-full">Cover Letter</TabsTrigger>
                        </TabsList>

                        <div className="flex items-center gap-2">
                            {activeTab === 'resume' && (
                                <div className="flex items-center gap-2 mr-4 border-r border-border pr-4">
                                    <LayoutTemplate className="h-4 w-4 text-muted-foreground" />
                                    <TemplateSelector selected={selectedTemplate} onSelect={setSelectedTemplate} />
                                </div>
                            )}

                            <Button
                                variant="outline"
                                size="sm"
                                className="h-8 text-xs gap-2"
                                onClick={() => handleCopy(activeTab === 'resume' ? resume : coverLetter)}
                            >
                                <Copy className="h-3.5 w-3.5" />
                                Copy
                            </Button>
                        </div>
                    </div>

                    {/* Split View Content */}
                    <div className="flex-1 flex overflow-hidden bg-muted/5 relative">

                        {/* LEFT: Editor Panel (Always Visible, resizeable logic could act here but for now 50%) */}
                        <div className={`flex flex-col border-r border-border transition-all duration-300 ${isPreviewExpanded ? 'w-0 opacity-0 overflow-hidden' : 'w-1/2 flex-1'}`}>
                            <TabsContent value="resume" className="flex-1 m-0 h-full overflow-hidden flex flex-col">
                                <Textarea
                                    value={resume}
                                    onChange={(e) => setResume(e.target.value)}
                                    className="flex-1 min-h-0 border-0 resize-none p-8 focus-visible:ring-0 font-mono text-sm leading-7 text-foreground/90 bg-background custom-scrollbar"
                                    placeholder="Resume content will appear here..."
                                    spellCheck={false}
                                />
                            </TabsContent>

                            <TabsContent value="cover-letter" className="flex-1 m-0 h-full overflow-hidden flex flex-col">
                                <Textarea
                                    value={coverLetter}
                                    onChange={(e) => setCoverLetter(e.target.value)}
                                    className="flex-1 min-h-0 border-0 resize-none p-8 focus-visible:ring-0 font-serif text-base leading-7 text-foreground/90 bg-background custom-scrollbar"
                                    placeholder="Cover letter content will appear here..."
                                    spellCheck={false}
                                />
                            </TabsContent>
                        </div>

                        {/* RIGHT: Preview Panel */}
                        <div className={`flex flex-col bg-muted/10 transition-all duration-300 relative ${isPreviewExpanded ? 'w-full' : 'w-1/2'}`}>

                            {/* Expand Toggle */}
                            <Button
                                variant="secondary"
                                size="icon"
                                className="absolute top-4 left-4 z-10 h-8 w-8 rounded-full shadow-md bg-background border border-border hover:bg-muted"
                                onClick={() => setIsPreviewExpanded(!isPreviewExpanded)}
                                title={isPreviewExpanded ? "Show Editor" : "Expand Preview"}
                            >
                                {isPreviewExpanded ? <Minimize2 className="h-4 w-4" /> : <Maximize2 className="h-4 w-4" />}
                            </Button>

                            {/* Preview Area */}
                            {activeTab === 'resume' ? (
                                <div className="flex-1 overflow-hidden relative">
                                    <ResumePreview content={resume} template={selectedTemplate} />
                                </div>
                            ) : (
                                <div className="flex-1 overflow-y-auto custom-scrollbar p-8 flex flex-col items-center">
                                    <div className="w-[210mm] min-h-[297mm] bg-white shadow-xl shadow-black/5 rounded-sm p-16 font-serif text-[11pt] leading-relaxed text-gray-800">
                                        <div className="prose prose-sm max-w-none prose-p:leading-relaxed prose-headings:font-serif prose-headings:text-gray-900 break-words whitespace-pre-wrap">
                                            <ReactMarkdown>{coverLetter || "Your cover letter preview will appear here."}</ReactMarkdown>
                                        </div>
                                    </div>
                                    <div className="h-16" /> {/* Bottom spacer */}
                                </div>
                            )}
                        </div>
                    </div>
                </Tabs>
            </main>
        </div>
    );
}
