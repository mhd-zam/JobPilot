import React, { useRef } from "react";
import { TemplateType, ClassicTemplate, ModernTemplate, MinimalistTemplate } from "./templates/ResumeTemplates";
import { useReactToPrint } from "react-to-print";
import { Button } from "./ui/button";
import { Download, Printer } from "lucide-react";

interface ResumePreviewProps {
    content: string;
    template: TemplateType;
}

export function ResumePreview({ content, template }: ResumePreviewProps) {
    const printRef = useRef<HTMLDivElement>(null);

    const handlePrint = useReactToPrint({
        contentRef: printRef,
        documentTitle: `Tailored_Resume_${template}`,
    });

    // Determine which component to render
    const renderTemplate = () => {
        const props = { content, ref: printRef };
        switch (template) {
            case "classic": return <ClassicTemplate {...props} />;
            case "modern": return <ModernTemplate {...props} />;
            case "minimalist": return <MinimalistTemplate {...props} />;
            default: return <ClassicTemplate {...props} />;
        }
    };

    return (
        <div className="flex flex-col h-full bg-muted/30 p-4 rounded-lg border border-border">
            {/* Controls */}
            <div className="flex justify-end mb-4 gap-2">
                <Button size="sm" onClick={() => handlePrint && handlePrint()}>
                    <Download className="h-4 w-4 mr-2" /> Download PDF
                </Button>
            </div>

            {/* Preview Area - Scaled down to fit if needed, or scrollable */}
            <div className="flex-1 overflow-auto bg-gray-100/50 rounded-md border border-neutral-200 p-8 flex justify-center shadow-inner">
                {/* 
                  We intentionally render the actual printable component here.
                  react-to-print will grab the content of the ref.
                  We add a wrapper for visual scaling in preview if desired, 
                  but strictly speaking, showing it 'as is' is best for WYSIWYG.
                */}
                <div className="origin-top scale-75 md:scale-90 lg:scale-100 transition-transform">
                    {renderTemplate()}
                </div>
            </div>
        </div>
    );
}
