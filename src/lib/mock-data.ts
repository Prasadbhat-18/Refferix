import { LeaderboardEntry, MatchCard, ReferralRequest, TimelineEvent } from "./types";

export const mockStats = [
  { label: "Requests sent", value: "18" },
  { label: "Accepted", value: "7" },
  { label: "Interviews", value: "3" },
  { label: "Hires", value: "1" },
];

export const mockMatches: MatchCard[] = [
  {
    id: "match-1",
    company: "Atlas",
    role: "Product Designer",
    location: "Remote",
    matchScore: 92,
    employeeName: "Jordan T.",
    employeeTitle: "Design Lead",
    responseTime: "Median response: 16h",
    tags: ["Figma", "Design Systems", "Consumer"],
  },
  {
    id: "match-2",
    company: "Nova",
    role: "Staff Engineer",
    location: "San Francisco",
    matchScore: 88,
    employeeName: "Priya K.",
    employeeTitle: "Platform Architect",
    responseTime: "Median response: 9h",
    tags: ["TypeScript", "Cloud", "Mentorship"],
  },
  {
    id: "match-3",
    company: "Stride",
    role: "Growth Lead",
    location: "New York",
    matchScore: 90,
    employeeName: "Marco L.",
    employeeTitle: "Growth Partner",
    responseTime: "Median response: 22h",
    tags: ["Lifecycle", "Paid Media", "B2B"],
  },
];

export const mockRequests: ReferralRequest[] = [
  {
    id: "req-1",
    candidateName: "Alicia M.",
    company: "Atlas",
    role: "Product Designer",
    status: "accepted",
    requestedAt: "Apr 5, 2026",
    anonymous: true,
    message: "Sharing a portfolio and context on recent product work.",
  },
  {
    id: "req-2",
    candidateName: "Devon S.",
    company: "Nova",
    role: "Staff Engineer",
    status: "info_requested",
    requestedAt: "Apr 4, 2026",
    anonymous: false,
    message: "Open to relocation and can share a systems design sample.",
  },
  {
    id: "req-3",
    candidateName: "Iris C.",
    company: "Stride",
    role: "Growth Lead",
    status: "requested",
    requestedAt: "Apr 2, 2026",
    anonymous: true,
    message: "Looking for a referral for the Growth Lead role with 8 years of SaaS experience.",
  },
];

export const mockTimeline: TimelineEvent[] = [
  { id: "t1", label: "Requested", date: "Apr 2", status: "done" },
  { id: "t2", label: "Accepted", date: "Apr 5", status: "done" },
  { id: "t3", label: "Applied", date: "Apr 6", status: "active" },
  { id: "t4", label: "Interview", date: "Apr 9", status: "upcoming" },
  { id: "t5", label: "Hired", date: "Apr 18", status: "upcoming" },
];

export const mockLeaderboard: LeaderboardEntry[] = [
  { id: "lb-1", name: "Sophia D.", company: "Atlas", points: 1240, badge: "Top Referrer" },
  { id: "lb-2", name: "Ethan R.", company: "Nova", points: 980, badge: "Fast Responder" },
  { id: "lb-3", name: "Leila F.", company: "Stride", points: 860, badge: "Consistent" },
];
