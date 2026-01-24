import React, { useState } from "react";
import { TemplateType, ClassicTemplate, ModernTemplate, MinimalistTemplate } from "./templates/ResumeTemplates";
import { pdfService } from "@/services/pdf.service";
import { Button } from "./ui/button";
import { Download, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

interface ResumePreviewProps {
    content: string;
    template: TemplateType;
}

export function ResumePreview({ content, template }: ResumePreviewProps) {
    const [isDownloading, setIsDownloading] = useState(false);

    const handleDownload = async () => {
        if (!content.trim()) {
            toast.error("No content to download");
            return;
        }

        setIsDownloading(true);
        try {
            await pdfService.downloadPdf({
                content,
                template,
                filename: `Resume_${template}`,
            });
            toast.success("PDF downloaded successfully");
        } catch (error) {
            console.error("PDF download failed:", error);
            toast.error("Failed to download PDF. Please try again.");
        } finally {
            setIsDownloading(false);
        }
    };

    // Determine which component to render for preview
    const renderTemplate = () => {
        const props = { content };
        switch (template) {
            case "classic": return <ClassicTemplate {...props} />;
            case "modern": return <ModernTemplate {...props} />;
            case "minimalist": return <MinimalistTemplate {...props} />;
            default: return <ClassicTemplate {...props} />;
        }
    };

    return (
        <div className="flex flex-col h-full relative">
            {/* Floating Action Bar */}
            <div className="absolute top-4 right-4 z-10 print:hidden">
                <Button
                    size="sm"
                    onClick={handleDownload}
                    disabled={isDownloading || !content.trim()}
                    className="shadow-lg hover:shadow-xl transition-all"
                >
                    {isDownloading ? (
                        <>
                            <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                            Generating...
                        </>
                    ) : (
                        <>
                            <Download className="h-4 w-4 mr-2" />
                            Download PDF
                        </>
                    )}
                </Button>
            </div>

            {/* Preview Container - Centered & Scrollable */}
            <div className="flex-1 overflow-auto custom-scrollbar flex justify-center p-8 bg-zinc-100">
                <div className={cn(
                    "origin-top transition-transform duration-200 shadow-xl print:shadow-none bg-white",
                    "scale-[0.85] md:scale-90 lg:scale-100"
                )}>
                    {renderTemplate()}
                </div>
            </div>
        </div>
    );
}
