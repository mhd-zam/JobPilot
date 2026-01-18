import api from './api';

export interface GeneratedApplication {
    id: string;
    userId: string;
    jobId: string;
    coverLetter?: string;
    customResume?: string;
    status: string;
    createdAt: string;
    updatedAt: string;
}

export const applicationService = {
    async generate(jobId: string): Promise<GeneratedApplication> {
        const response = await api.post('/applications/generate', { jobId });
        return response.data.application;
    },

    async getByJob(jobId: string): Promise<GeneratedApplication | null> {
        const response = await api.get(`/applications/${jobId}`);
        return response.data.application;
    }
};
