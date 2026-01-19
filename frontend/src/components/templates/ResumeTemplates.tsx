import React, { forwardRef } from "react";
import ReactMarkdown from "react-markdown";
import { cn } from "@/lib/utils";

export type TemplateType = "classic" | "modern" | "minimalist";

interface ResumeTemplateProps {
    content: string;
    className?: string;
}

// 1. CLASSIC TEMPLATE
// Traditional, Serif fonts, Centered Headers, simple lines
export const ClassicTemplate = forwardRef<HTMLDivElement, ResumeTemplateProps>(
    ({ content, className }, ref) => {
        return (
            <div
                ref={ref}
                className={cn(
                    "bg-white text-black p-[50px] min-h-[11in] w-[8.5in] font-serif leading-relaxed",
                    className
                )}
            >
                <div className="prose prose-sm max-w-none prose-headings:font-serif prose-headings:text-center prose-headings:border-b prose-headings:border-black prose-headings:pb-1 prose-h1:text-3xl prose-h2:text-xl prose-p:text-justify prose-li:marker:text-black">
                    <ReactMarkdown>{content}</ReactMarkdown>
                </div>
            </div>
        );
    }
);
ClassicTemplate.displayName = "ClassicTemplate";

// 2. MODERN TEMPLATE
// Sans-serif, Clean, Accent Colors (we'll stick to print-safe dark blues/grays), Left aligned
export const ModernTemplate = forwardRef<HTMLDivElement, ResumeTemplateProps>(
    ({ content, className }, ref) => {
        return (
            <div
                ref={ref}
                className={cn(
                    "bg-white text-slate-900 p-[50px] min-h-[11in] w-[8.5in] font-sans",
                    className
                )}
            >
                <div className="prose prose-sm max-w-none prose-headings:font-sans prose-headings:font-bold prose-headings:text-slate-800 prose-h1:text-4xl prose-h1:border-b-4 prose-h1:border-slate-800 prose-h1:pb-2 prose-h2:text-xl prose-h2:uppercase prose-h2:tracking-wider prose-h2:bg-slate-100 prose-h2:p-1 prose-h2:mt-6 prose-li:marker:text-slate-500">
                    <ReactMarkdown>{content}</ReactMarkdown>
                </div>
            </div>
        );
    }
);
ModernTemplate.displayName = "ModernTemplate";

// 3. MINIMALIST TEMPLATE
// Monospace/Clean Sans, lots of whitespace, very simple
export const MinimalistTemplate = forwardRef<HTMLDivElement, ResumeTemplateProps>(
    ({ content, className }, ref) => {
        return (
            <div
                ref={ref}
                className={cn(
                    "bg-white text-neutral-800 p-[50px] min-h-[11in] w-[8.5in] font-mono text-sm",
                    className
                )}
            >
                <div className="prose prose-sm max-w-none prose-headings:font-normal prose-headings:uppercase prose-h1:text-2xl prose-h2:text-lg prose-h2:border-b prose-h2:border-neutral-300 prose-h2:pb-2 prose-p:leading-loose">
                    <ReactMarkdown>{content}</ReactMarkdown>
                </div>
            </div>
        );
    }
);
MinimalistTemplate.displayName = "MinimalistTemplate";
