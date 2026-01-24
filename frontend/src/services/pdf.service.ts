import api from "./api";

export type TemplateType = "classic" | "modern" | "minimalist";

export interface GeneratePdfRequest {
    content: string;
    template: TemplateType;
    filename?: string;
}

export const pdfService = {
    /**
     * Generate PDF from markdown content
     * Returns a Blob that can be downloaded
     */
    async generatePdf(request: GeneratePdfRequest): Promise<Blob> {
        const response = await api.post("/pdf/generate", request, {
            responseType: "blob",
        });
        return response.data;
    },

    /**
     * Generate and download PDF
     * Triggers browser download automatically
     */
    async downloadPdf(request: GeneratePdfRequest): Promise<void> {
        const blob = await this.generatePdf(request);

        // Create download link
        const url = window.URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.href = url;
        link.download = `${request.filename || "resume"}.pdf`;

        // Trigger download
        document.body.appendChild(link);
        link.click();

        // Cleanup
        document.body.removeChild(link);
        window.URL.revokeObjectURL(url);
    },
};
