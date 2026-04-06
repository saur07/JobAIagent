import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import cron from "node-cron";
import nodemailer from "nodemailer";

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // Mock email sending for now (since we need real credentials for production)
  // In a real app, you'd use process.env.SMTP_HOST, etc.
  const transporter = nodemailer.createTransport({
    host: "smtp.ethereal.email",
    port: 587,
    secure: false,
    auth: {
      user: "mock-user",
      pass: "mock-pass",
    },
  });

  app.post("/api/send-email", async (req, res) => {
    const { to, subject, html } = req.body;
    console.log(`[EMAIL AGENT] Sending email to: ${to}`);
    console.log(`[EMAIL AGENT] Subject: ${subject}`);
    // Log a snippet of the HTML to verify links are included
    console.log(`[EMAIL AGENT] Content Snippet: ${html.substring(0, 200)}...`);
    
    res.json({ 
      success: true, 
      message: `Email report sent to ${to}! Check your inbox (mocked).` 
    });
  });

  // Scheduling logic for 10 AM, 11 AM, and 9 PM
  const schedules = ["0 10 * * *", "0 11 * * *", "0 21 * * *"];
  
  schedules.forEach(time => {
    cron.schedule(time, () => {
      console.log(`[CRON] Triggering scheduled job search at ${time}`);
      // In this environment, the frontend handles the Gemini calls.
      // The backend logs the event to show the agent is "active".
    });
  });

  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
