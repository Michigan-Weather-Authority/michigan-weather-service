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
        recommendation: "verify_only",
        explanation: "API Key unconfigured. Manual staff review required.",
      };
    }

    const prompt = `You are Hailey, Staff Operations Co-Pilot for Michigan Weather Authority.
Evaluate this incoming citizen/spotter storm report for Michigan:
- Type: ${data.kind}
- Measurement: ${data.measurement || "None specified"}
- Reported Location: ${data.locationLabel || "Michigan"}
- Community Feedback: ${data.confirmedCount} confirmations vs ${data.doubtCount} doubts
- Notes: ${data.notes || "None"}

Respond strictly with valid JSON with keys:
"credibility" ("High" | "Moderate" | "Suspicious"),
"action" ("verify_and_alert" | "verify_only" | "request_corroboration" | "dismiss"),
"alertHeadline" (short 5-10 word headline if action is verify_and_alert, else null),
"explanation" (2 sentences explaining why based on Michigan storm meteorology).`;

    try {
      const response = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent?key=${apiKey}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            contents: [{ parts: [{ text: prompt }] }],
            generationConfig: { responseMimeType: "application/json" },
          }),
        }
      );
      const resData = await response.json();
      const rawText = resData.candidates?.[0]?.content?.parts?.[0]?.text;
      return JSON.parse(rawText || "{}");
    } catch {
      return {
        credibility: "Moderate",
        action: "verify_only",
        explanation: "Hailey triage fallback: verify report details against radar reflectivity.",
      };
    }
  });
