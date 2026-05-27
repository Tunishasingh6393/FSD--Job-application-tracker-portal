import fs from "fs";
import path from "path";
import crypto from "crypto";
import { Application, User } from "../src/types.js"; // Standard relative import, build will bundle or map correctly

const DB_FILE = path.join(process.cwd(), "db.json");

interface DBStore {
  users: Array<User & { passwordHash: string }>;
  applications: Array<Application>;
}

export class Database {
  private static initDB() {
    if (!fs.existsSync(DB_FILE)) {
      const initial: DBStore = {
        users: [],
        applications: [],
      };
      fs.writeFileSync(DB_FILE, JSON.stringify(initial, null, 2), "utf8");
    }
  }

  static read(): DBStore {
    this.initDB();
    try {
      const content = fs.readFileSync(DB_FILE, "utf8");
      return JSON.parse(content) as DBStore;
    } catch (e) {
      console.error("Database reading failed, returning default container sync", e);
      return { users: [], applications: [] };
    }
  }

  static write(data: DBStore) {
    this.initDB();
    try {
      fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2), "utf8");
    } catch (e) {
      console.error("Database write failed:", e);
    }
  }

  // Auth operations
  static hashPassword(password: string): string {
    return crypto.createHash("sha256").update(password).digest("hex");
  }

  static findUserByEmail(email: string) {
    const db = this.read();
    return db.users.find((u) => u.email.toLowerCase() === email.toLowerCase());
  }

  static findUserById(id: string) {
    const db = this.read();
    return db.users.find((u) => u.id === id);
  }

  static createUser(email: string, passwordHash: string, name: string): User {
    const db = this.read();
    const newUser = {
      id: crypto.randomUUID(),
      email: email.toLowerCase(),
      name,
      passwordHash,
      createdAt: new Date().toISOString(),
    };
    db.users.push(newUser);
    this.write(db);
    return {
      id: newUser.id,
      email: newUser.email,
      name: newUser.name,
      createdAt: newUser.createdAt,
    };
  }

  // Applications operations
  static getApplications(userId: string): Application[] {
    const db = this.read();
    return db.applications.filter((a) => a.userId === userId);
  }

  static getApplication(appId: string, userId: string): Application | undefined {
    const db = this.read();
    return db.applications.find((a) => a.id === appId && a.userId === userId);
  }

  static createApplication(userId: string, appData: Partial<Application>): Application {
    const db = this.read();
    const newApp: Application = {
      id: crypto.randomUUID(),
      userId,
      company: appData.company || "Unknown Company",
      roleTitle: appData.roleTitle || "Job Seeker",
      location: appData.location || "",
      source: appData.source || "",
      url: appData.url || "",
      salaryNote: appData.salaryNote || "",
      stage: appData.stage || ("SAVED" as any),
      statusNote: appData.statusNote || "",
      jdText: appData.jdText || "",
      skills: appData.skills || [],
      matchScore: appData.matchScore,
      resumeFeedback: appData.resumeFeedback,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      tasks: [],
      contacts: [],
      notes: [],
      documents: [],
    };
    db.applications.push(newApp);
    this.write(db);
    return newApp;
  }

  static updateApplication(appId: string, userId: string, updater: (app: Application) => void): Application | undefined {
    const db = this.read();
    const index = db.applications.findIndex((a) => a.id === appId && a.userId === userId);
    if (index === -1) return undefined;
    
    const app = db.applications[index];
    updater(app);
    app.updatedAt = new Date().toISOString();
    
    db.applications[index] = app;
    this.write(db);
    return app;
  }

  static deleteApplication(appId: string, userId: string): boolean {
    const db = this.read();
    const originalLength = db.applications.length;
    db.applications = db.applications.filter((a) => !(a.id === appId && a.userId === userId));
    this.write(db);
    return db.applications.length < originalLength;
  }
}
