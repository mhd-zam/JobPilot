import api from "./api";
import { Job } from "@/types/job";

export const jobService = {
    async getJobs(params: any) {
        const { data } = await api.get("/jobs", { params });
        return data;
    }
};
