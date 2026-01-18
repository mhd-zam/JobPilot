import { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Loader2, Copy, Check } from "lucide-react";
import { toast } from "sonner";
import { applicationService, GeneratedApplication } from "@/services/application.service";

interface ApplicationModalProps {
    jobId: string;
    jobTitle: string;
    existingApplication?: GeneratedApplication | null;
    open: boolean;
    onOpenChange: (open: boolean) => void;
    onApplicationUpdated?: (app: GeneratedApplication) => void;
}

export function ApplicationModal({ jobId, jobTitle, existingApplication, open, onOpenChange, onApplicationUpdated }: ApplicationModalProps) {
    const [loading, setLoading] = useState(false);
    const [application, setApplication] = useState<GeneratedApplication | null>(existingApplication || null);
    const [activeTab, setActiveTab] = useState("cover-letter");

    // Local state for editing
    const [coverLetter, setCoverLetter] = useState("");
    const [resume, setResume] = useState("");

    // Initialize state when modal opens or application data changes
    useEffect(() => {
        if (open) {
            if (existingApplication) {
                setApplication(existingApplication);
                setCoverLetter(existingApplication.coverLetter || "");
                setResume(existingApplication.customResume || "");
            } else if (!application) {
                // Determine if we should auto-generate or wait for user action?
                // Plan said: "User clicks Generate... Backend processes".
                // So if we open this modal via "Generate" button, we might want to trigger generation immediately.
                // However, if we open via "View", we show existing.
                // Let's handle generation explicitly via a function called from useEffect if needed, 
                // OR just call generate if no application exists.
                handleGenerate();
            }
        }
    }, [open, existingApplication, jobId]);

    const handleGenerate = async () => {
        setLoading(true);
        try {
            const data = await applicationService.generate(jobId);
            setApplication(data);
            setCoverLetter(data.coverLetter || "");
            setResume(data.customResume || "");
            if (onApplicationUpdated) onApplicationUpdated(data);
            toast.success("Application Generated", { description: "Tailored for this job!" });
        } catch (error) {
            console.error("Generation failed:", error);
            toast.error("Generation Failed", { description: "Could not generate application materials." });
            onOpenChange(false); // Close if failed
        } finally {
            setLoading(false);
        }
    };

    const handleCopy = (text: string) => {
        navigator.clipboard.writeText(text);
        toast.success("Copied to clipboard");
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-[800px] h-[90vh] flex flex-col">
                <DialogHeader>
                    <DialogTitle>Application for {jobTitle}</DialogTitle>
                    <DialogDescription>
                        Review and edit your tailored application materials.
                    </DialogDescription>
                </DialogHeader>

                {loading ? (
                    <div className="flex-1 flex flex-col items-center justify-center gap-4">
                        <Loader2 className="h-8 w-8 animate-spin text-primary" />
                        <p className="text-muted-foreground animate-pulse">Generating tailored content...</p>
                    </div>
                ) : (
                    <Tabs value={activeTab} onValueChange={setActiveTab} className="flex-1 flex flex-col overflow-hidden">
                        <TabsList className="mb-4">
                            <TabsTrigger value="cover-letter">Cover Letter</TabsTrigger>
                            <TabsTrigger value="resume">Tailored Resume</TabsTrigger>
                        </TabsList>

                        <TabsContent value="cover-letter" className="flex-1 overflow-hidden flex flex-col gap-2">
                            <div className="flex justify-end">
                                <Button variant="ghost" size="sm" onClick={() => handleCopy(coverLetter)}>
                                    <Copy className="h-4 w-4 mr-2" /> Copy Text
                                </Button>
                            </div>
                            <Textarea
                                value={coverLetter}
                                onChange={(e) => setCoverLetter(e.target.value)}
                                className="flex-1 font-mono text-sm resize-none"
                            />
                        </TabsContent>

                        <TabsContent value="resume" className="flex-1 overflow-hidden flex flex-col gap-2">
                            <div className="flex justify-end">
                                <Button variant="ghost" size="sm" onClick={() => handleCopy(resume)}>
                                    <Copy className="h-4 w-4 mr-2" /> Copy Markdown
                                </Button>
                            </div>
                            <Textarea
                                value={resume}
                                onChange={(e) => setResume(e.target.value)}
                                className="flex-1 font-mono text-sm resize-none"
                            />
                        </TabsContent>
                    </Tabs>
                )}
            </DialogContent>
        </Dialog>
    );
}
