import api from "./api";

export const scrapeService = {
    async scrapeLinkedin(config: { keywords: string[]; locations: string[] }) {
        const { data } = await api.post("/scrape/linkedin", config);
        return data;
    },

    async scrapeIndeed() {
        const { data } = await api.post("/scrape/indeed");
        return data;
    }
};
