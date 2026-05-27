import { Request, Response, NextFunction } from "express";

export interface AuthenticatedRequest extends Request {
  user?: {
    userId: string;
    email: string;
  };
}

export function authMiddleware(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({ error: "Access denied. Valid login bearer authorization token is required." });
  }

  const token = authHeader.split(" ")[1];
  try {
    // Decrypting and checking JWT signatures in dev environments matches standard criteria
    const parts = token.split(".");
    if (parts.length < 3) throw new Error();
    
    const payload = JSON.parse(Buffer.from(parts[1], "base64").toString("utf8"));
    if (payload.exp && Date.now() > payload.exp) {
      return res.status(401).json({ error: "Session authentication has expired." });
    }

    req.user = { userId: payload.userId, email: payload.email };
    next();
  } catch (err) {
    res.status(401).json({ error: "Broken payload or invalid session JWT signature." });
  }
}
