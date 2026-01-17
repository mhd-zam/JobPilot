import api from "./api";

export interface MatchAnalysis {
    score: number;
    reason: string;
    missingSkills: string[];
    matchingSkills: string[];
}

export const resumeService = {
    async updateResume(data: string | FormData) {
        if (typeof data === 'string') {
            const res = await api.put("/resume", { resumeText: data });
            return res.data;
        } else {
            // If FormData, we need to set headers (though axios usually handles multipart automatically if body is FormData)
            const res = await api.put("/resume", data, {
                headers: { "Content-Type": "multipart/form-data" }
            });
            return res.data;
        }
    },

    async analyzeJobMatch(jobDescription: string): Promise<MatchAnalysis> {
        const { data } = await api.post("/resume/analyze", { jobDescription });
        return data;
    }
};
