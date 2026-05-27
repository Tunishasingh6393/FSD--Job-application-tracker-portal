import express from "express";
import path from "path";
import crypto from "crypto";
import { createServer as createViteServer } from "vite";
import { Database } from "./server/database.js";
import { authMiddleware, signToken, AuthenticatedRequest } from "./server/auth.js";
import { analyzeJobDescription } from "./server/geminiService.js";
import { Stage } from "./src/types.js";

async function startServer() {
  const app = express();
  const PORT = 3000;

  // Use JSON with larger limits to allow base64 document attachments
  app.use(express.json({ limit: "15mb" }));
  app.use(express.urlencoded({ limit: "15mb", extended: true }));

  // API Routes
  app.get("/api/health", (req, res) => {
    res.json({ status: "ok", time: new Date().toISOString() });
  });

  // Authentication Endpoints
  app.post("/api/auth/register", (req, res) => {
    try {
      const { email, password, name } = req.body;
      if (!email || !password || !name) {
        return res.status(400).json({ error: "Email, password, and name are required." });
      }

      if (email.indexOf("@") === -1) {
        return res.status(400).json({ error: "Invalid email format." });
      }

      const existing = Database.findUserByEmail(email);
      if (existing) {
        return res.status(400).json({ error: "User with this email already exists." });
      }

      const hash = Database.hashPassword(password);
      const user = Database.createUser(email, hash, name);
      const token = signToken({ userId: user.id, email: user.email });

      res.status(201).json({ token, user });
    } catch (e: any) {
      res.status(500).json({ error: e.message });
    }
  });

  app.post("/api/auth/login", (req, res) => {
    try {
      const { email, password } = req.body;
      if (!email || !password) {
        return res.status(400).json({ error: "Email and password are required." });
      }

      const user = Database.findUserByEmail(email);
      if (!user) {
        return res.status(401).json({ error: "Invalid email or password." });
      }

      const inputHash = Database.hashPassword(password);
      if (user.passwordHash !== inputHash) {
        return res.status(401).json({ error: "Invalid email or password." });
      }

      const token = signToken({ userId: user.id, email: user.email });
      res.json({
        token,
        user: { id: user.id, email: user.email, name: user.name, createdAt: user.createdAt },
      });
    } catch (e: any) {
      res.status(500).json({ error: e.message });
    }
  });

  app.get("/api/auth/me", authMiddleware, (req: AuthenticatedRequest, res) => {
    try {
      const user = Database.findUserById(req.user!.userId);
      if (!user) {
        return res.status(404).json({ error: "User not found." });
      }
      res.json({ id: user.id, email: user.email, name: user.name, createdAt: user.createdAt });
    } catch (e: any) {
      res.status(500).json({ error: e.message });
    }
  });

  // Application Endpoints
  app.get("/api/applications", authMiddleware, (req: AuthenticatedRequest, res) => {
    try {
      const apps = Database.getApplications(req.user!.userId);
      res.json(apps);
    } catch (e: any) {
      res.status(500).json({ error: e.message });
    }
  });

  app.get("/api/applications/:id", authMiddleware, (req: AuthenticatedRequest, res) => {
    try {
      const appItem = Database.getApplication(req.params.id, req.user!.userId);
      if (!appItem) {
        return res.status(404).json({ error: "Application not found." });
      }
      res.json(appItem);
    } catch (e: any) {
      res.status(500).json({ error: e.message });
    }
  });

  app.post("/api/applications", authMiddleware, (req: AuthenticatedRequest, res) => {
    try {
      const { company, roleTitle, location, source, url, salaryNote, stage, jdText, statusNote } = req.body;
      if (!company || !roleTitle) {
        return res.status(400).json({ error: "Company and Role Title are required." });
      }

      const newApp = Database.createApplication(req.user!.userId, {
        company,
        roleTitle,
        location,
        source,
        url,
        salaryNote,
        stage: stage || Stage.SAVED,
        statusNote,
        jdText,
      });

      res.status(201).json(newApp);
    } catch (e: any) {
      res.status(500).json({ error: e.message });
    }
  });

  app.put("/api/applications/:id", authMiddleware, (req: AuthenticatedRequest, res) => {
    try {
      const updated = Database.updateApplication(req.params.id, req.user!.userId, (appItem) => {
        appItem.company = req.body.company !== undefined ? req.body.company : appItem.company;
        appItem.roleTitle = req.body.roleTitle !== undefined ? req.body.roleTitle : appItem.roleTitle;
        appItem.location = req.body.location !== undefined ? req.body.location : appItem.location;
        appItem.source = req.body.source !== undefined ? req.body.source : appItem.source;
        appItem.url = req.body.url !== undefined ? req.body.url : appItem.url;
        appItem.salaryNote = req.body.salaryNote !== undefined ? req.body.salaryNote : appItem.salaryNote;
        appItem.stage = req.body.stage !== undefined ? req.body.stage : appItem.stage;
        appItem.statusNote = req.body.statusNote !== undefined ? req.body.statusNote : appItem.statusNote;
        appItem.jdText = req.body.jdText !== undefined ? req.body.jdText : appItem.jdText;
      });

      if (!updated) {
        return res.status(404).json({ error: "Application not found of current user context." });
      }
      res.json(updated);
    } catch (e: any) {
      res.status(500).json({ error: e.message });
    }
  });

  app.delete("/api/applications/:id", authMiddleware, (req: AuthenticatedRequest, res) => {
    try {
      const deleted = Database.deleteApplication(req.params.id, req.user!.userId);
      if (!deleted) {
        return res.status(404).json({ error: "Application not found or already deleted." });
      }
      res.json({ message: "Application deleted successfully." });
    } catch (e: any) {
      res.status(500).json({ error: e.message });
    }
  });

  // Stage modification shortcut
  app.patch("/api/applications/:id/stage", authMiddleware, (req: AuthenticatedRequest, res) => {
    try {
      const { stage, note } = req.body;
      if (!stage) {
        return res.status(400).json({ error: "Stage field is required." });
      }

      const updated = Database.updateApplication(req.params.id, req.user!.userId, (appItem) => {
        appItem.stage = stage;
        if (note !== undefined) {
          appItem.statusNote = note;
        }
      });

      if (!updated) {
        return res.status(404).json({ error: "Application not found." });
      }
      res.json(updated);
    } catch (e: any) {
      res.status(500).json({ error: e.message });
    }
  });

  // Nested Tasks CRUD
  app.post("/api/applications/:id/tasks", authMiddleware, (req: AuthenticatedRequest, res) => {
    try {
      const { title, dueAt } = req.body;
      if (!title || !dueAt) {
        return res.status(400).json({ error: "Task title and dynamic dueAt date is required." });
      }

      const updated = Database.updateApplication(req.params.id, req.user!.userId, (appItem) => {
        appItem.tasks.push({
          id: crypto.randomUUID(),
          applicationId: appItem.id,
          title,
          dueAt,
          done: false,
          createdAt: new Date().toISOString(),
        });
      });

      if (!updated) {
         return res.status(404).json({ error: "Application not found." });
      }
      res.status(201).json(updated);
    } catch (e: any) {
      res.status(500).json({ error: e.message });
    }
  });

  app.put("/api/applications/:id/tasks/:taskId", authMiddleware, (req: AuthenticatedRequest, res) => {
    try {
      const { done, title, dueAt } = req.body;
      const updated = Database.updateApplication(req.params.id, req.user!.userId, (appItem) => {
        const task = appItem.tasks.find((t) => t.id === req.params.taskId);
        if (task) {
          if (done !== undefined) task.done = done;
          if (title !== undefined) task.title = title;
          if (dueAt !== undefined) task.dueAt = dueAt;
        }
      });

      if (!updated) {
         return res.status(404).json({ error: "Application or Task not found." });
      }
      res.json(updated);
    } catch (e: any) {
      res.status(500).json({ error: e.message });
    }
  });

  app.delete("/api/applications/:id/tasks/:taskId", authMiddleware, (req: AuthenticatedRequest, res) => {
    try {
      const updated = Database.updateApplication(req.params.id, req.user!.userId, (appItem) => {
        appItem.tasks = appItem.tasks.filter((t) => t.id !== req.params.taskId);
      });

      if (!updated) {
         return res.status(404).json({ error: "Application not found." });
      }
      res.json(updated);
    } catch (e: any) {
      res.status(500).json({ error: e.message });
    }
  });

  // Nested Contacts CRUD
  app.post("/api/applications/:id/contacts", authMiddleware, (req: AuthenticatedRequest, res) => {
    try {
      const { name, email, phone, title, notes } = req.body;
      if (!name) {
        return res.status(400).json({ error: "Contact name is required." });
      }

      const updated = Database.updateApplication(req.params.id, req.user!.userId, (appItem) => {
        appItem.contacts.push({
          id: crypto.randomUUID(),
          applicationId: appItem.id,
          name,
          email,
          phone,
          title,
          notes,
        });
      });

      if (!updated) {
        return res.status(404).json({ error: "Application not found." });
      }
      res.status(201).json(updated);
    } catch (e: any) {
      res.status(500).json({ error: e.message });
    }
  });

  app.delete("/api/applications/:id/contacts/:contactId", authMiddleware, (req: AuthenticatedRequest, res) => {
    try {
      const updated = Database.updateApplication(req.params.id, req.user!.userId, (appItem) => {
        appItem.contacts = appItem.contacts.filter((c) => c.id !== req.params.contactId);
      });

      if (!updated) {
        return res.status(404).json({ error: "Application not found." });
      }
      res.json(updated);
    } catch (e: any) {
      res.status(500).json({ error: e.message });
    }
  });

  // Nested Notes CRUD
  app.post("/api/applications/:id/notes", authMiddleware, (req: AuthenticatedRequest, res) => {
    try {
      const { content } = req.body;
      if (!content) {
        return res.status(400).json({ error: "Note content cannot be empty." });
      }

      const updated = Database.updateApplication(req.params.id, req.user!.userId, (appItem) => {
        appItem.notes.push({
          id: crypto.randomUUID(),
          applicationId: appItem.id,
          content,
          createdAt: new Date().toISOString(),
        });
      });

      if (!updated) {
        return res.status(404).json({ error: "Application not found." });
      }
      res.status(201).json(updated);
    } catch (e: any) {
      res.status(500).json({ error: e.message });
    }
  });

  app.delete("/api/applications/:id/notes/:noteId", authMiddleware, (req: AuthenticatedRequest, res) => {
    try {
      const updated = Database.updateApplication(req.params.id, req.user!.userId, (appItem) => {
        appItem.notes = appItem.notes.filter((n) => n.id !== req.params.noteId);
      });

      if (!updated) {
        return res.status(404).json({ error: "Application not found." });
      }
      res.json(updated);
    } catch (e: any) {
      res.status(500).json({ error: e.message });
    }
  });

  // Nested Document upload (using rich base64 encoded client fields)
  app.post("/api/applications/:id/docs", authMiddleware, (req: AuthenticatedRequest, res) => {
    try {
      const { kind, filename, contentBase64 } = req.body;
      if (!kind || !filename || !contentBase64) {
        return res.status(400).json({ error: "Document kind, filename, and file base64 bytes are required." });
      }

      const docId = crypto.randomUUID();
      const updated = Database.updateApplication(req.params.id, req.user!.userId, (appItem) => {
        appItem.documents.push({
          id: docId,
          applicationId: appItem.id,
          kind,
          filename,
          contentBase64,
          createdAt: new Date().toISOString(),
        });
      });

      if (!updated) {
        return res.status(404).json({ error: "Application not found." });
      }
      res.status(201).json(updated);
    } catch (e: any) {
      res.status(500).json({ error: e.message });
    }
  });

  // Download Route to fetch and export files directly
  app.get("/api/applications/:id/docs/:docId", authMiddleware, (req: AuthenticatedRequest, res) => {
    try {
      const appItem = Database.getApplication(req.params.id, req.user!.userId);
      if (!appItem) return res.status(404).json({ error: "Application not found" });

      const doc = appItem.documents.find((d) => d.id === req.params.docId);
      if (!doc) return res.status(404).json({ error: "Document not found" });

      const fileBuffer = Buffer.from(doc.contentBase64, "base64");
      res.setHeader("Content-Disposition", `attachment; filename="${doc.filename}"`);
      res.setHeader("Content-Type", "application/octet-stream");
      res.send(fileBuffer);
    } catch (e: any) {
      res.status(500).json({ error: e.message });
    }
  });

  // Smart JD Extractor & Resume Tailoring Analysis Engine
  app.post("/api/applications/:id/analyze", authMiddleware, async (req: AuthenticatedRequest, res) => {
    try {
      const appItem = Database.getApplication(req.params.id, req.user!.userId);
      if (!appItem) {
        return res.status(404).json({ error: "Application not found." });
      }

      const { resumeText } = req.body;
      const jd = req.body.jdText !== undefined ? req.body.jdText : appItem.jdText;

      if (!jd || jd.trim().length === 0) {
        return res.status(400).json({ error: "Job description is empty. Please add a Job Description to analyze." });
      }

      const analysis = await analyzeJobDescription(jd, resumeText);

      // Update application keywords, matchScore, and AI suggestion
      Database.updateApplication(req.params.id, req.user!.userId, (item) => {
        item.skills = analysis.skills;
        item.matchScore = analysis.matchScore;
        item.resumeFeedback = analysis.resumeFeedback;
        if (req.body.jdText !== undefined) item.jdText = req.body.jdText;
      });

      res.json(analysis);
    } catch (e: any) {
      res.status(500).json({ error: e.message });
    }
  });

  // Analytics endpoint
  app.get("/api/reports/summary", authMiddleware, (req: AuthenticatedRequest, res) => {
    try {
      const apps = Database.getApplications(req.user!.userId);
      
      // Calculate funnel
      const funnel: Record<string, number> = {};
      Object.keys(Stage).forEach((s) => (funnel[s] = 0));
      apps.forEach((a) => {
        if (funnel[a.stage] !== undefined) {
          funnel[a.stage]++;
        } else {
          funnel[a.stage] = 1;
        }
      });

      // Calculate trend by separating creation dates by week
      const weeklyMap: Record<string, number> = {};
      apps.forEach((a) => {
        const d = new Date(a.createdAt);
        // Map to starting Sunday of that week
        const dayDifference = d.getDay();
        const startOfWeek = new Date(d);
        startOfWeek.setDate(d.getDate() - dayDifference);
        const weekStr = startOfWeek.toISOString().split("T")[0];
        weeklyMap[weekStr] = (weeklyMap[weekStr] || 0) + 1;
      });

      const perWeek = Object.entries(weeklyMap)
        .map(([week, count]) => ({ week, count }))
        .sort((a, b) => a.week.localeCompare(b.week))
        .slice(-8); // current 8 weeks

      // Dynamic task lists
      let upcomingTasks = 0;
      apps.forEach((a) => {
        a.tasks.forEach((t) => {
          if (!t.done) {
            upcomingTasks++;
          }
        });
      });

      // Response criteria: APPLIED -> (OA, SCREEN, TECH, HM, OFFER, REJECT)
      const positiveProgressStages = ["OA", "SCREEN", "TECH", "HM", "OFFER", "ACCEPTED"];
      const responsiveCount = apps.filter((a) => positiveProgressStages.includes(a.stage) || a.stage === "REJECT").length;
      const totalApplied = apps.filter((a) => a.stage !== "SAVED").length;
      const responseRatePercentage = totalApplied > 0 ? Math.round((responsiveCount / totalApplied) * 100) : 0;

      res.json({
        funnel,
        perWeek,
        totalApplications: apps.length,
        upcomingTaskCount: upcomingTasks,
        responseRatePercentage,
      });
    } catch (e: any) {
      res.status(500).json({ error: e.message });
    }
  });

  // Bulk CSV Import (No Multi-part needed, processes standard clientside CSV payload)
  app.post("/api/import/csv", authMiddleware, (req: AuthenticatedRequest, res) => {
    try {
      const { rows } = req.body;
      if (!rows || !Array.isArray(rows)) {
        return res.status(400).json({ error: "Invalid rows format array list." });
      }

      let count = 0;
      rows.forEach((row: any) => {
        if (row.company && row.roleTitle) {
          Database.createApplication(req.user!.userId, {
            company: row.company,
            roleTitle: row.roleTitle,
            location: row.location || "",
            source: row.source || "",
            url: row.url || "",
            salaryNote: row.salaryNote || "",
            stage: (row.stage as Stage) || Stage.SAVED,
            statusNote: row.statusNote || "",
          });
          count++;
        }
      });

      res.status(201).json({ count, message: `Successfully imported ${count} applications.` });
    } catch (e: any) {
      res.status(500).json({ error: e.message });
    }
  });

  // Serve static assets and Vite server bridge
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
    console.log(`Job Portal API Portal and Asset server loaded on http://localhost:${PORT}`);
  });
}

startServer();
