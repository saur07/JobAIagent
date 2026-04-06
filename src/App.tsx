/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  Search, 
  Mail, 
  Settings, 
  Briefcase, 
  TrendingUp, 
  MapPin, 
  Clock, 
  Send, 
  ChevronRight,
  Loader2,
  CheckCircle2,
  AlertCircle
} from "lucide-react";
import ReactMarkdown from "react-markdown";
import { searchJobs, getMarketInsights } from "./lib/gemini";
import { JobListing, UserPreferences } from "./types";
import { cn } from "./lib/utils";

export default function App() {
  const [prefs, setPrefs] = useState<UserPreferences>({
    email: "saurabhyadav070502@gmail.com",
    keywords: ["Software Developer", "Full-stack Developer", "Front-end Developer", "Back-end Developer", "AI Agents Developer"],
    location: "India and Worldwide",
    experienceLevel: "Fresher (0 years)",
    searchTimes: ["10:00", "11:00", "21:00"],
    timeRange: "24h",
  });

  useEffect(() => {
    if ("geolocation" in navigator) {
      navigator.geolocation.getCurrentPosition(
        async (position) => {
          const { latitude, longitude } = position.coords;
          try {
            // Use a simple reverse geocoding approach or just pass coordinates to Gemini
            setPrefs(prev => ({
              ...prev,
              location: `Near me (${latitude.toFixed(2)}, ${longitude.toFixed(2)}), India and Worldwide`
            }));
          } catch (error) {
            console.error("Failed to get location name", error);
          }
        },
        (error) => {
          console.warn("Geolocation denied or failed", error);
        }
      );
    }
  }, []);

  const [isSearching, setIsSearching] = useState(false);
  const [results, setResults] = useState<JobListing[]>([]);
  const [insights, setInsights] = useState<string>("");
  const [lastSearch, setLastSearch] = useState<Date | null>(null);
  const [status, setStatus] = useState<"idle" | "searching" | "success" | "error">("idle");

  const handleSearch = async () => {
    setIsSearching(true);
    setStatus("searching");
    try {
      const [jobs, marketInsights] = await Promise.all([
        searchJobs(prefs),
        getMarketInsights(),
      ]);
      setResults(jobs);
      setInsights(marketInsights);
      setLastSearch(new Date());
      setStatus("success");
    } catch (error) {
      console.error("Search failed", error);
      setStatus("error");
    } finally {
      setIsSearching(false);
    }
  };

  const sendTestEmail = async () => {
    if (results.length === 0) {
      alert("Please run a search first to get results to send.");
      return;
    }

    const jobListHtml = results.map(job => `
      <div style="margin-bottom: 20px; padding: 15px; border: 1px solid #333; border-radius: 10px; background: #111; color: #fff;">
        <h3 style="margin: 0; color: #3b82f6;">${job.title}</h3>
        <p style="margin: 5px 0; font-weight: bold;">${job.company} - ${job.location}</p>
        <p style="margin: 5px 0; font-size: 0.9em; color: #888;">Posted: ${job.postedAt}</p>
        <p style="margin: 10px 0;">${job.description}</p>
        <a href="${job.url}" style="display: inline-block; padding: 10px 20px; background: #3b82f6; color: #fff; text-decoration: none; border-radius: 5px; font-weight: bold;">View Job on LinkedIn</a>
      </div>
    `).join("");

    try {
      const response = await fetch("/api/send-email", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          to: prefs.email,
          subject: `JobAgent AI: ${results.length} New Fresher Roles Found`,
          html: `
            <div style="font-family: sans-serif; max-width: 600px; margin: auto; background: #000; color: #fff; padding: 20px;">
              <h1 style="text-align: center; color: #3b82f6;">JobAgent AI Report</h1>
              <p>Hello! Here are the latest fresher roles matching your preferences:</p>
              ${jobListHtml}
              <hr style="border: 0; border-top: 1px solid #333; margin: 20px 0;">
              <p style="font-size: 0.8em; color: #555; text-align: center;">
                This is an automated report from your JobAgent AI.
              </p>
            </div>
          `,
        }),
      });
      const data = await response.json();
      alert(data.message || "Email sent successfully!");
    } catch (error) {
      console.error("Failed to send email", error);
      alert("Failed to send email. Make sure the backend is running.");
    }
  };

  return (
    <div className="min-h-screen bg-[#0A0A0A] text-white font-sans selection:bg-blue-900/30">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-black/80 backdrop-blur-md border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center text-white">
              <Briefcase size={18} />
            </div>
            <h1 className="font-bold text-xl tracking-tight">JobAgent AI</h1>
          </div>
          <div className="flex items-center gap-4">
            <div className="hidden sm:flex items-center gap-2 text-sm text-gray-400">
              <Clock size={14} />
              <span>Schedules: {prefs.searchTimes.join(", ")}</span>
            </div>
            <button 
              onClick={() => setStatus("idle")}
              className="p-2 hover:bg-white/10 rounded-full transition-colors"
            >
              <Settings size={20} className="text-gray-400" />
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Sidebar: Settings */}
        <aside className="lg:col-span-4 space-y-6">
          <section className="bg-white/5 rounded-2xl p-6 shadow-sm border border-white/10">
            <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
              <Settings size={18} className="text-blue-500" />
              Agent Configuration
            </h2>
            <div className="space-y-4">
              <div>
                <label className="text-xs font-bold uppercase tracking-wider text-gray-500 mb-1 block">
                  Target Roles
                </label>
                <div className="flex flex-wrap gap-2">
                  {prefs.keywords.map((k, i) => (
                    <span key={i} className="px-3 py-1 bg-blue-500/10 text-blue-400 text-sm rounded-full border border-blue-500/20">
                      {k}
                    </span>
                  ))}
                </div>
              </div>
              <div>
                <label className="text-xs font-bold uppercase tracking-wider text-gray-500 mb-1 block">
                  Location
                </label>
                <div className="flex items-center gap-2 text-gray-300">
                  <MapPin size={16} className="text-gray-500" />
                  <span>{prefs.location}</span>
                </div>
              </div>
              <div>
                <label className="text-xs font-bold uppercase tracking-wider text-gray-500 mb-1 block">
                  Experience
                </label>
                <div className="px-3 py-2 bg-white/5 rounded-lg text-sm text-gray-300">
                  {prefs.experienceLevel}
                </div>
              </div>
              <div>
                <label className="text-xs font-bold uppercase tracking-wider text-gray-500 mb-1 block">
                  Notification Email
                </label>
                <div className="flex items-center gap-2 text-gray-300">
                  <Mail size={16} className="text-gray-500" />
                  <span>{prefs.email}</span>
                </div>
              </div>
              <div>
                <label className="text-xs font-bold uppercase tracking-wider text-gray-500 mb-1 block">
                  Time Filter
                </label>
                <select 
                  value={prefs.timeRange}
                  onChange={(e) => setPrefs(prev => ({ ...prev, timeRange: e.target.value as any }))}
                  className="w-full px-3 py-2 bg-white/5 rounded-lg text-sm text-gray-300 border-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="12h">Last 12 Hours</option>
                  <option value="24h">Last 24 Hours</option>
                  <option value="3d">Last 3 Days</option>
                  <option value="7d">Last 7 Days</option>
                </select>
              </div>
            </div>
          </section>

          <button
            onClick={handleSearch}
            disabled={isSearching}
            className={cn(
              "w-full py-4 rounded-2xl font-bold text-white transition-all flex items-center justify-center gap-2 shadow-lg shadow-blue-900/20",
              isSearching ? "bg-gray-700 cursor-not-allowed" : "bg-blue-600 hover:bg-blue-700 active:scale-[0.98]"
            )}
          >
            {isSearching ? <Loader2 className="animate-spin" /> : <Search size={20} />}
            {isSearching ? "Searching Jobs..." : "Run Job Search Now"}
          </button>

          {status === "success" && (
            <button
              onClick={sendTestEmail}
              className="w-full py-4 rounded-2xl font-bold text-blue-400 border-2 border-blue-400/30 hover:bg-blue-400/10 transition-all flex items-center justify-center gap-2"
            >
              <Send size={20} />
              Send Test Email
            </button>
          )}
        </aside>

        {/* Main Content: Results */}
        <div className="lg:col-span-8 space-y-8">
          <AnimatePresence mode="wait">
            {status === "idle" && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="bg-white/5 rounded-3xl p-12 text-center border-2 border-dashed border-white/10"
              >
                <div className="w-20 h-20 bg-blue-500/10 rounded-full flex items-center justify-center mx-auto mb-6">
                  <Search size={40} className="text-blue-500" />
                </div>
                <h3 className="text-2xl font-bold mb-2">Ready to search</h3>
                <p className="text-gray-400 max-w-md mx-auto">
                  Click the button to find the most relevant fresher roles and walk-in drives from LinkedIn and Naukri.com.
                </p>
              </motion.div>
            )}

            {status === "searching" && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="space-y-6"
              >
                {[1, 2, 3].map((i) => (
                  <div key={i} className="bg-white/5 rounded-2xl p-6 animate-pulse border border-white/10">
                    <div className="h-6 w-2/3 bg-white/10 rounded mb-4" />
                    <div className="h-4 w-1/3 bg-white/5 rounded mb-2" />
                    <div className="h-4 w-full bg-white/5 rounded" />
                  </div>
                ))}
              </motion.div>
            )}

            {status === "success" && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="space-y-8"
              >
                {/* Market Insights */}
                <section className="bg-blue-600 rounded-3xl p-8 text-white relative overflow-hidden shadow-xl shadow-blue-900/20">
                  <div className="relative z-10">
                    <div className="flex items-center gap-2 mb-4">
                      <TrendingUp size={20} />
                      <span className="text-sm font-bold uppercase tracking-widest opacity-80">Market Insights</span>
                    </div>
                    <div className="text-xl font-medium leading-relaxed italic">
                      <ReactMarkdown>{insights}</ReactMarkdown>
                    </div>
                  </div>
                  <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full -mr-32 -mt-32 blur-3xl" />
                </section>

                {/* Job Listings */}
                <div className="space-y-4">
                  <h3 className="text-xl font-bold flex items-center gap-2 px-2">
                    Top Relevant Listings
                    <span className="text-sm font-normal text-gray-500">({results.length} found)</span>
                  </h3>
                  {results.map((job, i) => (
                    <motion.div
                      key={job.id}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: i * 0.1 }}
                      className="group bg-white/5 rounded-2xl p-6 border border-white/10 hover:border-blue-500/50 hover:bg-white/[0.07] transition-all cursor-pointer"
                    >
                      <div className="flex justify-between items-start mb-2">
                        <div>
                          <h4 className="text-lg font-bold group-hover:text-blue-400 transition-colors">{job.title}</h4>
                          <p className="text-blue-400 font-medium">{job.company}</p>
                        </div>
                        <div className="px-3 py-1 bg-green-500/10 text-green-400 text-xs font-bold rounded-full border border-green-500/20">
                          {job.relevanceScore}% Match
                        </div>
                      </div>
                      <div className="flex items-center gap-4 text-sm text-gray-400 mb-4">
                        <div className="flex items-center gap-1">
                          <MapPin size={14} />
                          {job.location}
                        </div>
                        <div className="flex items-center gap-1">
                          <Clock size={14} />
                          {job.postedAt}
                        </div>
                        {job.isActive && (
                          <div className="flex items-center gap-1 text-green-400 font-medium">
                            <CheckCircle2 size={14} />
                            Active
                          </div>
                        )}
                      </div>
                      <p className="text-gray-400 text-sm line-clamp-2 mb-4">
                        {job.description}
                      </p>
                      <a 
                        href={job.url} 
                        target="_blank" 
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-sm font-bold text-white hover:gap-2 transition-all"
                      >
                        View Full Listing <ChevronRight size={16} />
                      </a>
                    </motion.div>
                  ))}
                </div>
              </motion.div>
            )}

            {status === "error" && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="bg-red-500/10 text-red-400 p-8 rounded-3xl border border-red-500/20 text-center"
              >
                <AlertCircle size={40} className="mx-auto mb-4 opacity-50" />
                <h3 className="text-xl font-bold mb-2">Something went wrong</h3>
                <p className="opacity-80 mb-6">We couldn't fetch the latest job listings. Please try again.</p>
                <button 
                  onClick={handleSearch}
                  className="px-6 py-2 bg-red-600 text-white rounded-xl font-bold hover:bg-red-700 transition-colors"
                >
                  Retry Search
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </main>

      {/* Footer */}
      <footer className="max-w-7xl mx-auto px-4 py-12 border-t border-white/10">
        <div className="flex flex-col md:flex-row justify-between items-center gap-8">
          <div className="flex items-center gap-2 opacity-50">
            <Briefcase size={18} />
            <span className="font-bold">JobAgent AI</span>
          </div>
          <div className="flex gap-8 text-sm text-gray-400 font-medium">
            <a href="#" className="hover:text-blue-400">Privacy</a>
            <a href="#" className="hover:text-blue-400">Terms</a>
            <a href="#" className="hover:text-blue-400">Support</a>
          </div>
          <div className="text-sm text-gray-500">
            © 2026 JobAgent AI. All rights reserved.
          </div>
        </div>
      </footer>
    </div>
  );
}
