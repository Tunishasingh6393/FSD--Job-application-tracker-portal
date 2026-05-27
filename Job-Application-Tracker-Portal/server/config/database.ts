import fs from "fs";
import path from "path";
import crypto from "crypto";

const DB_FILE = path.join(process.cwd(), "..", "db.json");

export class Database {
  static read() {
    if (!fs.existsSync(DB_FILE)) {
      fs.writeFileSync(DB_FILE, JSON.stringify({ users: [], applications: [] }, null, 2), "utf8");
    }
    return JSON.parse(fs.readFileSync(DB_FILE, "utf8"));
  }

  static write(data: any) {
    fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2), "utf8");
  }

  static hashPassword(password: string): string {
    return crypto.createHash("sha256").update(password).digest("hex");
  }
}
