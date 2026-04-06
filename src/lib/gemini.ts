import { GoogleGenAI, Type } from "@google/genai";
import { JobListing, UserPreferences } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

export async function searchJobs(prefs: UserPreferences): Promise<JobListing[]> {
  const prompt = `Find the top 5 most relevant FRESHER (entry-level, 0 years experience) job listings and WALK-IN DRIVES for:
    Roles: ${prefs.keywords.join(", ")}
    Location: ${prefs.location}
    
    CRITICAL FILTERS:
    1. ONLY include "Fresher" or "Entry Level" roles.
    2. EXCLUDE any roles related to "Machine Learning", "Data Scientist", or "AI Engineer" (unless it's specifically "AI Agent" development).
    3. Focus on Software Development, Full-stack Development, Front-end, Back-end, and AI Agents Development.
    4. Search globally, with a focus on India and remote opportunities.
    5. PRIORITIZE jobs near the user's location if provided (e.g., coordinates or "Near me").
    6. TIME RANGE: Only include jobs posted within the last ${prefs.timeRange} (e.g., 12h, 24h, 3d, 7d).
    7. SOURCE: MANDATORY focus on LinkedIn and Naukri.com for all job postings.
    
    Return the results in a structured JSON format. Ensure each job is currently ACTIVE and open for applications. Include direct links to the LinkedIn or Naukri.com post.`;

  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: prompt,
    config: {
      tools: [{ googleSearch: {} }],
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            title: { type: Type.STRING },
            company: { type: Type.STRING },
            location: { type: Type.STRING },
            description: { type: Type.STRING },
            url: { type: Type.STRING },
            postedAt: { type: Type.STRING, description: "e.g., '12 hours ago' or '2 days ago'" },
            postedHours: { type: Type.NUMBER, description: "Estimated number of hours since posting" },
            isActive: { type: Type.BOOLEAN, description: "Whether the job is currently open for applications" },
          },
          required: ["title", "company", "location", "description", "url", "postedAt", "postedHours", "isActive"],
        },
      },
    },
  });

  try {
    const jobs = JSON.parse(response.text || "[]");
    return jobs.map((j: any, index: number) => ({
      ...j,
      id: `job-${Date.now()}-${index}`,
      relevanceScore: 100 - index * 10,
    }));
  } catch (e) {
    console.error("Failed to parse jobs", e);
    return [];
  }
}

export async function getMarketInsights(): Promise<string> {
  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: "Provide a brief (2-3 sentences) insight into recent fresher job market trends for web development and UI/UX in India and globally.",
    config: {
      tools: [{ googleSearch: {} }],
    },
  });
  return response.text || "The fresher market is competitive, with a high demand for full-stack capabilities and modern UI/UX skills.";
}
