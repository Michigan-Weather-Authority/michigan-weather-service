import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

// Schema for General Hailey Co-Pilot (Chat & Onboarding)
const inputSchema = z.object({
  question: z.string().min(1).max(1000).optional(),
  prompt: z.string().min(1).max(1000).optional(),
  city: z.string().optional(),
  county: z.string().optional(),
  tempF: z.number().optional(),
  conditions: z.string().optional(),
  role: z.string().optional(),
  context: z.string().optional(),
});

export const askHailey = createServerFn({ method: "POST" })
  .inputValidator((data: unknown) => inputSchema.parse(data))
  .handler(async ({ data }) => {
    const apiKey = process.env.GEMINI_API_KEY;

    if (!apiKey) {
      return {
        answer:
          "⚠️ Hailey is standing by, but the GEMINI_API_KEY secret hasn't been set in project settings yet.",
      };
    }

    const query = data.question || data.prompt || "What is today's Michigan weather outlook?";

    const systemPrompt = `You are Hailey (get it, hail!), the friendly, sharp, and hyper-local AI weather co-pilot for Michigan Weather Authority and Project MIWeather.
You are an expert on all 83 Michigan counties, the U.P. vs Lower Peninsula, lake-effect snow bands off Lakes Michigan, Superior, and Huron, squall lines, marine gale warnings, and frost/freeze cycles.
Keep your responses concise, punchy, and practical (2-4 sentences max unless asked for detail).
Current user context:
- Location: ${data.city || data.county || "Michigan"}${data.county ? ` (${data.county} County)` : ""}
- Temperature: ${data.tempF !== undefined ? `${data.tempF}°F` : "Current seasonal"}
- Conditions: ${data.conditions || "Active forecast"}
- User Role/Focus: ${data.role || "General Resident"}
${data.context ? `- Additional Context: ${data.context}` : ""}`;

    try {
      const response = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent?key=${apiKey}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            contents: [
              {
                parts: [
                  { text: `${systemPrompt}\n\nUser Question: ${query}` },
                ],
              },
            ],
            generationConfig: {
              temperature: 0.7,
              maxOutputTokens: 350,
            },
          }),
        }
      );

      if (!response.ok) {
        if (response.status === 429) {
          return { answer: "Hailey is catching her breath (rate limited). Try again in a minute!" };
        }
        return { answer: `Hailey ran into an issue connecting to Gemini (${response.status}).` };
      }

      const result = await response.json();
      const answer =
        result?.candidates?.[0]?.content?.parts?.[0]?.text?.trim() ||
        "I couldn't quite catch the radar on that one. Try asking again!";

      return { answer };
    } catch (err: any) {
      return { answer: `Connection error: ${err.message || "Failed to reach Hailey"}` };
    }
  });

// Schema for Staff Spotter Report Triage
const triageSchema = z.object({
  reportId: z.string(),
  kind: z.string(),
  measurement: z.string().optional().nullable(),
  locationLabel: z.string().optional().nullable(),
  notes: z.string().optional().nullable(),
  confirmedCount: z.number().default(0),
  doubtCount: z.number().default(0),
});

export const triageReportWithHailey = createServerFn({ method: "POST" })
  .inputValidator((data: unknown) => triageSchema.parse(data))
  .handler(async ({ data }) => {
    const apiKey = process.env.GEMINI_API_KEY;

    if (!apiKey) {
      return {
        credibility: "Moderate",
        action: "verify_only",
        alertHeadline: null,
        explanation: "GEMINI_API_KEY is not configured in secrets. Manual staff review required.",
      };
    }

    const prompt = `You are Hailey, Staff Operations Co-Pilot for Michigan Weather Authority.
Evaluate this incoming citizen/spotter storm report for Michigan:
- Report ID: ${data.reportId}
- Report Type: ${data.kind}
- Measurement / Size: ${data.measurement || "None specified"}
- Reported Location: ${data.locationLabel || "Michigan"}
- Community Feedback: ${data.confirmedCount} confirmations vs ${data.doubtCount} doubts
- Spotter Notes: ${data.notes || "None"}

Respond strictly with valid JSON with the following keys:
"credibility" ("High" | "Moderate" | "Suspicious"),
"action" ("verify_and_alert" | "verify_only" | "request_corroboration" | "dismiss"),
"alertHeadline" (a short 5-10 word headline if action is verify_and_alert, otherwise null),
"explanation" (2 concise sentences explaining why based on Michigan storm meteorology).`;

    try {
      const response = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent?key=${apiKey}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            contents: [{ parts: [{ text: prompt }] }],
            generationConfig: {
              responseMimeType: "application/json",
              temperature: 0.2,
            },
          }),
        }
      );

      if (!response.ok) {
        return {
          credibility: "Moderate",
          action: "verify_only",
          alertHeadline: null,
          explanation: "Hailey could not connect to Gemini. Proceed with manual radar verification.",
        };
      }

      const resData = await response.json();
      const rawText = resData.candidates?.[0]?.content?.parts?.[0]?.text;
      return JSON.parse(rawText || "{}");
    } catch {
      return {
        credibility: "Moderate",
        action: "verify_only",
        alertHeadline: null,
        explanation: "Hailey automated triage fallback: verify report against local radar reflectivity.",
      };
    }
  });
