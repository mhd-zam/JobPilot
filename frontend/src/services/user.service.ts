import { api } from "@/services/api";

export interface User {
    id: string;
    email: string;
    name?: string;
    resumeText?: string;
    skills?: string[];
    experienceLevel?: string | null;
    preferredRoles?: string[];
    preferredLocations?: string[];
    targetSkills?: string[];
}

export const userService = {
    getMe: async () => {
        const response = await api.get<{ user: User }>('/auth/me'); // Or /user/profile if you prefer, but auth/me usually returns full user
        return response.data.user;
    },

    updateProfile: async (data: Partial<User>) => {
        const response = await api.put<{ success: boolean; user: User }>('/user/profile', data);
        return response.data;
    },

    addTargetSkill: async (skill: string) => {
        const response = await api.post<{ success: boolean; user: User }>('/user/target-skills', { skill });
        return response.data;
    },

    removeTargetSkill: async (skill: string) => {
        const response = await api.delete<{ success: boolean; user: User }>(`/user/target-skills/${encodeURIComponent(skill)}`);
        return response.data;
    }
};
