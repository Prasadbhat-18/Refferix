export interface MatchRequest {
  candidateId: string;
  roleFocus?: string;
}

export async function requestMatchRecommendations(input: MatchRequest) {
  const response = await fetch("/api/ai/match", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
  });

  if (!response.ok) {
    throw new Error("Failed to fetch match recommendations");
  }

  return response.json();
}

export async function requestResumeFeedback(resumeText: string) {
  const response = await fetch("/api/ai/feedback", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ resumeText }),
  });

  if (!response.ok) {
    throw new Error("Failed to fetch resume feedback");
  }

  return response.json();
}
