import React, { forwardRef } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { cn } from "@/lib/utils";

export type TemplateType = "classic" | "modern" | "minimalist";

interface ResumeTemplateProps {
    content: string;
    className?: string;
}

/**
 * CLASSIC TEMPLATE
 * Traditional, serif-based professional resume
 * - Centered header with bold name
 * - Horizontal rule separators
 * - Uppercase section headings with underlines
 * - ATS-friendly single column layout
 */
export const ClassicTemplate = forwardRef<HTMLDivElement, ResumeTemplateProps>(
    ({ content, className }, ref) => {
        return (
            <div
                ref={ref}
                className={cn(
                    "bg-white w-[210mm] min-h-[297mm] text-black",
                    "px-[0.75in] py-[0.5in]",
                    className
                )}
                style={{ fontFamily: "'Times New Roman', Georgia, serif" }}
            >
                <ReactMarkdown
                    remarkPlugins={[remarkGfm]}
                    components={{
                        // H1 = Name - Large, centered, with contact info below
                        h1: ({ children }) => (
                            <div className="text-center border-b-2 border-black pb-4 mb-6">
                                <h1 className="text-[28px] font-bold uppercase tracking-[3px] mb-0">
                                    {children}
                                </h1>
                            </div>
                        ),

                        // H2 = Section Titles - Uppercase with underline
                        h2: ({ children }) => (
                            <h2 className="text-[13px] font-bold uppercase tracking-[1px] border-b border-black pb-1 mb-3 mt-6">
                                {children}
                            </h2>
                        ),

                        // H3 = Job Title / Degree - Bold, with period styling
                        h3: ({ children }) => (
                            <h3 className="text-[12px] font-bold mt-4 mb-0.5">
                                {children}
                            </h3>
                        ),

                        // H4 = Company, Location, Date
                        h4: ({ children }) => (
                            <p className="text-[11px] italic text-gray-700 mb-2">
                                {children}
                            </p>
                        ),

                        // Paragraphs - Justified text
                        p: ({ children }) => (
                            <p className="text-[11px] leading-[1.5] text-justify mb-2">
                                {children}
                            </p>
                        ),

                        // Lists - Standard bullets
                        ul: ({ children }) => (
                            <ul className="list-disc ml-5 mb-3 space-y-1">
                                {children}
                            </ul>
                        ),

                        li: ({ children }) => (
                            <li className="text-[11px] leading-[1.5] pl-1">
                                {children}
                            </li>
                        ),

                        // Bold text
                        strong: ({ children }) => (
                            <strong className="font-bold">{children}</strong>
                        ),

                        // Tables - For skills section
                        table: ({ children }) => (
                            <div className="text-[11px] space-y-1 my-2">{children}</div>
                        ),
                        thead: () => null,
                        tbody: ({ children }) => <>{children}</>,
                        tr: ({ children }) => <p className="mb-1">{children}</p>,
                        td: ({ children }) => <span>{children}</span>,

                        // Links - Plain text
                        a: ({ children }) => <span>{children}</span>,

                        // Horizontal rules
                        hr: () => <hr className="border-t border-gray-400 my-4" />,
                    }}
                >
                    {content}
                </ReactMarkdown>
            </div>
        );
    }
);
ClassicTemplate.displayName = "ClassicTemplate";

/**
 * MODERN TEMPLATE
 * Clean, contemporary professional resume
 * - Left-aligned header with accent line
 * - Bold section headers with colored accent
 * - Subtle color palette (navy blue accent)
 * - ATS-friendly single column layout
 */
export const ModernTemplate = forwardRef<HTMLDivElement, ResumeTemplateProps>(
    ({ content, className }, ref) => {
        return (
            <div
                ref={ref}
                className={cn(
                    "bg-white w-[210mm] min-h-[297mm] text-black",
                    "px-[0.75in] py-[0.5in]",
                    className
                )}
                style={{ fontFamily: "'Helvetica Neue', Arial, sans-serif" }}
            >
                <ReactMarkdown
                    remarkPlugins={[remarkGfm]}
                    components={{
                        // H1 = Name - Large, left-aligned with accent bar
                        h1: ({ children }) => (
                            <div className="mb-6 pb-4 border-b-4 border-[#1a365d]">
                                <h1 className="text-[32px] font-bold text-[#1a365d] mb-0">
                                    {children}
                                </h1>
                            </div>
                        ),

                        // H2 = Section Titles - Bold with accent color
                        h2: ({ children }) => (
                            <h2 className="text-[14px] font-bold uppercase tracking-wide text-[#1a365d] mb-3 mt-6 flex items-center">
                                <span className="w-2 h-2 bg-[#1a365d] rounded-full mr-2"></span>
                                {children}
                            </h2>
                        ),

                        // H3 = Job Title / Degree
                        h3: ({ children }) => (
                            <h3 className="text-[13px] font-bold text-gray-900 mt-4 mb-0.5">
                                {children}
                            </h3>
                        ),

                        // H4 = Company, Location, Date
                        h4: ({ children }) => (
                            <p className="text-[11px] text-gray-600 mb-2">
                                {children}
                            </p>
                        ),

                        // Paragraphs
                        p: ({ children }) => (
                            <p className="text-[11px] leading-[1.6] text-gray-800 mb-2">
                                {children}
                            </p>
                        ),

                        // Lists
                        ul: ({ children }) => (
                            <ul className="ml-4 mb-3 space-y-1">
                                {children}
                            </ul>
                        ),

                        li: ({ children }) => (
                            <li className="text-[11px] leading-[1.5] text-gray-800 flex items-start">
                                <span className="text-[#1a365d] mr-2 mt-1">▸</span>
                                <span>{children}</span>
                            </li>
                        ),

                        // Bold text
                        strong: ({ children }) => (
                            <strong className="font-semibold text-gray-900">{children}</strong>
                        ),

                        // Tables
                        table: ({ children }) => (
                            <div className="text-[11px] text-gray-800 space-y-1 my-2">{children}</div>
                        ),
                        thead: () => null,
                        tbody: ({ children }) => <>{children}</>,
                        tr: ({ children }) => <p className="mb-1">{children}</p>,
                        td: ({ children }) => <span>{children}</span>,

                        // Links
                        a: ({ children }) => <span className="text-[#1a365d]">{children}</span>,

                        // Horizontal rules
                        hr: () => <hr className="border-t-2 border-gray-200 my-4" />,
                    }}
                >
                    {content}
                </ReactMarkdown>
            </div>
        );
    }
);
ModernTemplate.displayName = "ModernTemplate";

/**
 * MINIMALIST TEMPLATE
 * Ultra-clean, whitespace-focused resume
 * - Light typography weights
 * - Maximum negative space
 * - Subtle separators
 * - ATS-friendly single column layout
 */
export const MinimalistTemplate = forwardRef<HTMLDivElement, ResumeTemplateProps>(
    ({ content, className }, ref) => {
        return (
            <div
                ref={ref}
                className={cn(
                    "bg-white w-[210mm] min-h-[297mm] text-black",
                    "px-[1in] py-[0.75in]",
                    className
                )}
                style={{ fontFamily: "'Inter', 'Segoe UI', sans-serif" }}
            >
                <ReactMarkdown
                    remarkPlugins={[remarkGfm]}
                    components={{
                        // H1 = Name - Large, light weight
                        h1: ({ children }) => (
                            <div className="mb-10">
                                <h1 className="text-[36px] font-light tracking-tight text-gray-900 mb-0">
                                    {children}
                                </h1>
                            </div>
                        ),

                        // H2 = Section Titles - Small caps, wide letter spacing
                        h2: ({ children }) => (
                            <h2 className="text-[10px] font-medium uppercase tracking-[3px] text-gray-500 mb-4 mt-10 pb-2 border-b border-gray-200">
                                {children}
                            </h2>
                        ),

                        // H3 = Job Title / Degree
                        h3: ({ children }) => (
                            <h3 className="text-[12px] font-medium text-gray-900 mt-6 mb-0.5">
                                {children}
                            </h3>
                        ),

                        // H4 = Company, Location, Date
                        h4: ({ children }) => (
                            <p className="text-[10px] text-gray-500 mb-2 tracking-wide">
                                {children}
                            </p>
                        ),

                        // Paragraphs
                        p: ({ children }) => (
                            <p className="text-[11px] leading-[1.7] text-gray-700 mb-3">
                                {children}
                            </p>
                        ),

                        // Lists - Subtle bullets
                        ul: ({ children }) => (
                            <ul className="ml-3 mb-4 space-y-2">
                                {children}
                            </ul>
                        ),

                        li: ({ children }) => (
                            <li className="text-[11px] leading-[1.6] text-gray-700 flex items-start">
                                <span className="text-gray-300 mr-3 mt-1.5">–</span>
                                <span>{children}</span>
                            </li>
                        ),

                        // Bold text
                        strong: ({ children }) => (
                            <strong className="font-medium text-gray-900">{children}</strong>
                        ),

                        // Tables
                        table: ({ children }) => (
                            <div className="text-[11px] text-gray-700 space-y-2 my-3">{children}</div>
                        ),
                        thead: () => null,
                        tbody: ({ children }) => <>{children}</>,
                        tr: ({ children }) => <p className="mb-1">{children}</p>,
                        td: ({ children }) => <span>{children}</span>,

                        // Links
                        a: ({ children }) => <span>{children}</span>,

                        // Horizontal rules
                        hr: () => <hr className="border-t border-gray-100 my-6" />,
                    }}
                >
                    {content}
                </ReactMarkdown>
            </div>
        );
    }
);
MinimalistTemplate.displayName = "MinimalistTemplate";
