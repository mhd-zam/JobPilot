import api from "./api";

interface JobQueryParams {
    roles?: string;
    locations?: string;
    skills?: string;
    experienceLevel?: string;
    sourceLinkedin?: boolean;
    sourceIndeed?: boolean;
    search?: string;
    [key: string]: string | number | boolean | undefined;
}

export const jobService = {
    async getJobs(params: JobQueryParams) {
        const { data } = await api.get("/jobs", { params });
        return data;
    }
};
