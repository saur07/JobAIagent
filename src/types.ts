export interface JobListing {
  id: string;
  title: string;
  company: string;
  location: string;
  description: string;
  url: string;
  postedAt: string;
  postedHours: number; // Hours since posting
  isActive: boolean;
  relevanceScore: number;
}

export interface UserPreferences {
  email: string;
  keywords: string[];
  location: string;
  experienceLevel: string;
  searchTimes: string[]; // e.g., ["09:00", "11:00", "21:00"]
  timeRange: "12h" | "24h" | "3d" | "7d";
}

export interface MarketInsight {
  content: string;
  date: string;
}
