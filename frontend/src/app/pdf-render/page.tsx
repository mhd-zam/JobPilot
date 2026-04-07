"use client";

import { useSearchParams } from "next/navigation";
import { useEffect, useState, Suspense } from "react";
import { ClassicTemplate, ModernTemplate, MinimalistTemplate, TemplateType } from "@/components/templates/ResumeTemplates";
import api from "@/services/api";

function PdfRenderContent() {
    const searchParams = useSearchParams();
    const token = searchParams.get("token");
    const [content, setContent] = useState<string>("");
    const [template, setTemplate] = useState<TemplateType>("classic");
    const [error, setError] = useState<string>("");
    const [isLoading, setIsLoading] = useState(!!token);

    useEffect(() => {
        if (!token) {
            return;
        }

        // Fetch content from backend using token
        api.get(`/pdf/content/${token}`)
            .then(response => {
                const data = response.data;
                if (data.success) {
                    setContent(data.content);
                    setTemplate(data.template || "classic");
                } else {
                    setError(data.message || "Failed to load content");
                }
            })
            .catch(err => {
                console.error("Failed to fetch PDF content:", err);
                setError("Failed to load content");
            })
            .finally(() => {
                setIsLoading(false);
            });
    }, [token]);

    if (!token) {
        return (
            <div className="flex items-center justify-center min-h-screen bg-white">
                <div className="text-red-500">Missing token</div>
            </div>
        );
    }

    if (isLoading) {
        return (
            <div className="flex items-center justify-center min-h-screen bg-white">
                <div className="text-gray-500">Loading...</div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="flex items-center justify-center min-h-screen bg-white">
                <div className="text-red-500">{error}</div>
            </div>
        );
    }

    // Render the template - same components used in preview
    const renderTemplate = () => {
        const props = { content };
        switch (template) {
            case "classic":
                return <ClassicTemplate {...props} />;
            case "modern":
                return <ModernTemplate {...props} />;
            case "minimalist":
                return <MinimalistTemplate {...props} />;
            default:
                return <ClassicTemplate {...props} />;
        }
    };

    return (
        <div className="bg-white min-h-screen flex justify-center">
            {renderTemplate()}
        </div>
    );
}

// Wrap in Suspense for useSearchParams
export default function PdfRenderPage() {
    return (
        <Suspense fallback={<div className="flex items-center justify-center min-h-screen bg-white">Loading...</div>}>
            <PdfRenderContent />
        </Suspense>
    );
}
