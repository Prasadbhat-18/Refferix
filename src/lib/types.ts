export type UserRole = "candidate" | "employee" | "recruiter" | "admin";

export type ReferralStatus =
  | "requested"
  | "accepted"
  | "info_requested"
  | "applied"
  | "interview"
  | "hired"
  | "rejected";

export interface MatchCard {
  id: string;
  company: string;
  role: string;
  location: string;
  matchScore: number;
  employeeName: string;
  employeeTitle: string;
  responseTime: string;
  tags: string[];
}

export interface ReferralRequest {
  id: string;
  candidateName: string;
  company: string;
  role: string;
  status: ReferralStatus;
  requestedAt: string;
  anonymous: boolean;
  message: string;
}

export interface TimelineEvent {
  id: string;
  label: string;
  date: string;
  status: "done" | "active" | "upcoming";
}

export interface LeaderboardEntry {
  id: string;
  name: string;
  company: string;
  points: number;
  badge: string;
}
