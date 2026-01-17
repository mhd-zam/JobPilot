import api from "./api";

export const authService = {
    async login(email: string, password: string) {
        const { data } = await api.post("/auth/login", { email, password });
        return data;
    },

    async register(name: string, email: string, password: string) {
        const { data } = await api.post("/auth/register", { name, email, password });
        return data;
    },

    async getMe() {
        const { data } = await api.get("/auth/me");
        return data;
    }
};
