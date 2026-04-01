import { GoogleGenerativeAI } from "@google/generative-ai";
import { config } from "../config/env.js";

const genAI = new GoogleGenerativeAI(config.GEMINI_API_KEY);

// Rules for the AI (System Prompts)
const MATCHING_PROMPT = `
You are an expert HR Recruitment Specialist.
Task: Compare a Candidate's Resume against a Job Description.

Output (JSON only):
{
  "score": number, // 0-100
  "reason": "Concise explanation (max 2 sentences).",
  "missingSkills": ["skill1", "skill2"],
  "matchingSkills": ["skill1", "skill2"]
}

Rules:
1. Skills Match (40%): Core tech stack match.
2. Experience (30%): Relevant years and roles.
3. Role Alignment (20%): Title and summary match.
4. Education (10%): Degree match.
`;

const COVER_LETTER_PROMPT = `
You are a professional Career Coach.
Task: Write a tailored Cover Letter.

Rules:
1. Professional & Enthusiastic tone.
2. Highlight specific achievements from resume that match the job.
3. No invented experiences.
4. Output as Markdown.
`;

const EXTRACTION_PROMPT = `
You are a Job Data Extractor.
Task: Extract structured data from a Job Description.

Output (JSON only):
{
  "skills": ["skill1", "skill2"], // Max 10 most relevant technical/soft skills
  "salary": "string" | null, // e.g. "$100k - $120k", "50,000 INR", or null if not found
  "experienceLevel": "Entry" | "Mid" | "Senior" | "Lead" | "Intern" | null
}
`;

const PROFILE_PROMPT = `
You are a Resume Analyzer.
Task: Extract a Candidate Profile from their Resume.

Output (JSON only):
{
  "skills": ["skill1", "skill2"], // Top 15 technical/soft skills
  "experienceLevel": "Entry" | "Mid" | "Senior" | "Lead" | "Intern",
  "preferredRoles": ["role1", "role2"], // Infer 3-5 best fit job titles based on experience
  "preferredLocations": ["loc1", "loc2"] // Extract location preference if mentioned, or current location
}
`;

const RESUME_TAILOR_PROMPT = `
You are a Professional Resume Writer.
Task: Tailor the Candidate's Resume to better fit the Job Description.

Rules:
1. Keep the same structure as the original resume (or improves it slightly using Markdown).
2. Rewrite the "Summary" or "Objective" to align with the Job Description keywords.
3. Highlight specific experiences that match the Job Requirements.
4. Do NOT invent false information. Only emphasize existing skills/experience.
5. Output the full resume text in Markdown.
`;

const TARGETED_JOBS_PROMPT = `
You are an expert Job Listing Extractor.
Task: Extract job postings from raw text/HTML scraped from a company's career page. 
Filter the jobs to match only the TARGET ROLES provided.

Output MUST BE a JSON array of objects (return empty array if none found):
[
  {
    "title": "exact job title",
    "applyUrl": "full absolute url to apply (resolve relative paths using BASE URL)",
    "location": "job location",
    "description": "brief 1-2 sentence preview"
  }
]

Rules:
1. Only return jobs matching one of the TARGET ROLES.
2. applyUrl must be an absolute URL.
3. If no matching jobs are found, return [].
`;


export class AiService {


    async generateTailoredResume(resumeText: string, jobDescription: string) {
        const prompt = `
        ${RESUME_TAILOR_PROMPT}

        ORIGINAL RESUME:
        ${resumeText.substring(0, 15000)}

        JOB DESCRIPTION:
        ${jobDescription.substring(0, 5000)}
        `;

        try {
            const result = await this.model.generateContent(prompt);
            const response = await result.response;
            return response.text();
        } catch (error) {
            console.error("AI Resume Tailoring Failed:", error);
            return resumeText; // Fallback to original
        }
    }

    private model;

    constructor() {
        // Fallback to a model available to the user's API key
        this.model = genAI.getGenerativeModel({ model: "gemini-1.5-pro" });
    }

    async analyzeMatch(resumeText: string, jobDescription: string) {
        const prompt = `
        ${MATCHING_PROMPT}

        RESUME:
        ${resumeText.substring(0, 10000)}

        JOB DESCRIPTION:
        ${jobDescription.substring(0, 5000)}
        `;

        try {
            const result = await this.model.generateContent(prompt);
            const response = await result.response;
            const text = response.text();

            // Clean markdown json
            const cleaned = text.replace(/```json/g, '').replace(/```/g, '').trim();
            return JSON.parse(cleaned);
        } catch (error) {
            console.error("AI Analysis Failed:", error);
            // Return fallback instead of crashing
            return { score: 0, reason: "AI Analysis failed", missingSkills: [], matchingSkills: [] };
        }
    }

    async extractJobMetadata(jobDescription: string) {
        if (!jobDescription || jobDescription.length < 50) {
            return { skills: [], salary: null, experienceLevel: null };
        }

        const prompt = `
        ${EXTRACTION_PROMPT}

        JOB DESCRIPTION:
        ${jobDescription.substring(0, 5000)}
        `;

        try {
            const result = await this.model.generateContent(prompt);
            const response = await result.response;
            const text = response.text();
            const cleaned = text.replace(/```json/g, '').replace(/```/g, '').trim();
            return JSON.parse(cleaned);
        } catch (error) {
            console.error("AI Extraction Failed:", error);
            return { skills: [], salary: null, experienceLevel: null };
        }
    }

    async generateCoverLetter(resumeText: string, jobDescription: string) {
        const prompt = `
        ${COVER_LETTER_PROMPT}

        RESUME:
        ${resumeText.substring(0, 10000)}

        JOB DESCRIPTION:
        ${jobDescription.substring(0, 5000)}
        `;

        try {
            const result = await this.model.generateContent(prompt);
            const response = await result.response;
            return response.text();
        } catch (error) {
            console.error("AI Generation Failed:", error);
            return "Failed to generate cover letter.";
        }
    }

    async extractProfile(resumeText: string) {
        const prompt = `
        ${PROFILE_PROMPT}

        RESUME:
        ${resumeText.substring(0, 15000)}
        `;

        try {
            const result = await this.model.generateContent(prompt);
            const response = await result.response;
            const text = response.text();

            const cleaned = text.replace(/```json/g, '').replace(/```/g, '').trim();
            return JSON.parse(cleaned);
        } catch (error) {
            console.error("AI Profile Extraction Failed:", error);
            return { skills: [], experienceLevel: null, preferredRoles: [], preferredLocations: [] };
        }
    }

    async extractTargetedJobs(pageText: string, baseUrl: string, targetRoles: string[]) {
        const prompt = `
        ${TARGETED_JOBS_PROMPT}

        TARGET ROLES: ${targetRoles.join(", ")}
        BASE URL: ${baseUrl}

        SCRAPED CONTENT:
        ${pageText.substring(0, 30000)}
        `;

        try {
            const result = await this.model.generateContent(prompt);
            const response = await result.response;
            const text = response.text();

            const cleaned = text.replace(/```json/g, '').replace(/```/g, '').trim();
            const jobs = JSON.parse(cleaned);
            return Array.isArray(jobs) ? jobs : [];
        } catch (error) {
            console.error("AI Targeted Jobs Extraction Failed:", error);
            return [];
        }
    }
}
