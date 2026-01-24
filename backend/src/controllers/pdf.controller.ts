import { Request, Response, NextFunction } from 'express';
import { pdfService, TemplateType } from '../services/pdf.service.js';
import { AuthRequest } from '../middleware/auth.middleware.js';
import { config } from '../config/env.js';
import { z } from 'zod';

// Validation schema
const generatePdfSchema = z.object({
    content: z.string().min(1, 'Content is required'),
    template: z.enum(['classic', 'modern', 'minimalist']).default('classic'),
    filename: z.string().optional(),
});

export class PdfController {
    /**
     * Generate PDF from markdown content
     * POST /api/pdf/generate
     */
    static async generate(req: Request, res: Response, next: NextFunction) {
        try {
            const userId = (req as AuthRequest).user?.userId;

            if (!userId) {
                res.status(401).json({ success: false, message: 'Unauthorized' });
                return;
            }

            // Validate request body
            const validationResult = generatePdfSchema.safeParse(req.body);
            if (!validationResult.success) {
                res.status(400).json({
                    success: false,
                    message: 'Validation failed',
                    errors: validationResult.error.issues,
                });
                return;
            }

            const { content, template, filename } = validationResult.data;

            // Get frontend URL from environment or default
            const frontendUrl = config.FRONTEND_URL || 'http://frontend:3000';

            // Generate PDF by navigating to frontend render route
            const pdfBuffer = await pdfService.generateResumePdf(
                content,
                template as TemplateType,
                frontendUrl
            );

            // Set response headers for file download
            const sanitizedFilename = (filename || 'resume').replace(/[^a-zA-Z0-9_-]/g, '_');

            res.setHeader('Content-Type', 'application/pdf');
            res.setHeader('Content-Disposition', `attachment; filename="${sanitizedFilename}.pdf"`);
            res.setHeader('Content-Length', pdfBuffer.length);

            // Send PDF buffer
            res.send(pdfBuffer);

        } catch (error) {
            console.error('PDF Generation Error:', error);
            next(error);
        }
    }

    /**
     * Get stored content by token (for frontend render route)
     * GET /api/pdf/content/:token
     * Note: This endpoint is public (no auth) as it's called from the render page
     */
    static async getContent(req: Request, res: Response, next: NextFunction) {
        try {
            const { token } = req.params;

            if (!token) {
                res.status(400).json({ success: false, message: 'Token is required' });
                return;
            }

            const stored = pdfService.getContent(token);

            if (!stored) {
                res.status(404).json({ success: false, message: 'Content not found or expired' });
                return;
            }

            res.json({
                success: true,
                content: stored.content,
                template: stored.template
            });

        } catch (error) {
            console.error('Get Content Error:', error);
            next(error);
        }
    }
}
