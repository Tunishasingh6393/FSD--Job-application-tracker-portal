export enum Stage {
  SAVED = "SAVED",
  APPLIED = "APPLIED",
  OA = "OA",
  SCREEN = "SCREEN",
  TECH = "TECH",
  HM = "HM",
  OFFER = "OFFER",
  REJECT = "REJECT",
  WITHDRAWN = "WITHDRAWN",
  ACCEPTED = "ACCEPTED"
}

export interface Task {
  id: string;
  applicationId: string;
  title: string;
  dueAt: string;
  done: boolean;
  createdAt: string;
}

export interface Contact {
  id: string;
  applicationId: string;
  name: string;
  email?: string;
  phone?: string;
  title?: string;
  notes?: string;
}

export interface Note {
  id: string;
  applicationId: string;
  content: string;
  createdAt: string;
}

export interface Document {
  id: string;
  applicationId: string;
  kind: "resume" | "cover" | "portfolio" | "other";
  filename: string;
  contentBase64: string;
  createdAt: string;
}

export interface Application {
  id: string;
  userId: string;
  company: string;
  roleTitle: string;
  location?: string;
  source?: string;
  url?: string;
  salaryNote?: string;
  stage: Stage;
  statusNote?: string;
  jdText?: string;
  skills: string[];
  matchScore?: number;
  resumeFeedback?: string;
  createdAt: string;
  updatedAt: string;
  tasks: Task[];
  contacts: Contact[];
  notes: Note[];
  documents: Document[];
}

export interface User {
  id: string;
  email: string;
  name: string;
  createdAt: string;
}

export interface AnalyticsSummary {
  funnel: Record<string, number>;
  perWeek: { week: string; count: number }[];
  totalApplications: number;
  upcomingTaskCount: number;
  responseRatePercentage: number;
}
