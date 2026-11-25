const API = (process.env.EXPO_PUBLIC_API_URL || "").replace(/\/$/, "");

export const CLIP_REASONS = [
  "Sexual or nude content",
  "Involves a minor",
  "Violent or graphic",
  "Hateful or harassing",
  "Real person without consent",
  "Misleading or harmful",
  "Something else",
] as const;

export const PROBLEM_REASONS = ["The app crashed", "A clip failed", "Video will not play", "Billing or limits", "Something else"] as const;

export type ReportInput = {
  kind: "clip" | "problem";
  reason: string;
  note: string;
  clipId?: string;
  prompt?: string;
};

export async function sendReport(input: ReportInput): Promise<void> {
  if (!API) throw new Error("Reporting is not configured in this build.");
  const response = await fetch(`${API}/api/report`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ ...input, platform: "android" }),
  });
  if (!response.ok) throw new Error("The report did not go through. Try again in a moment.");
}
