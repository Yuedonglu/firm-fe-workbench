// Vercel serverless function: POST /api/chat
// Sends the agent panel's messages to Claude or Grok through the Vercel AI Gateway
// (OpenAI-compatible endpoint). Set these in Vercel > Project > Settings > Environment Variables:
//   AI_GATEWAY_API_KEY  (required; on Vercel you can use OIDC instead, see Vercel AI Gateway docs)
//   CLAUDE_MODEL        (optional; a Claude model slug from the AI Gateway model list)
//   GROK_MODEL          (optional; a Grok model slug from the AI Gateway model list)
// Check the slugs against the AI Gateway model list before deploying.
const MODELS = {
  claude: process.env.CLAUDE_MODEL || "anthropic/claude-sonnet-4.5",
  grok: process.env.GROK_MODEL || "xai/grok-4",
};

export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).json({ error: "POST only" });
  const key = process.env.AI_GATEWAY_API_KEY || process.env.VERCEL_OIDC_TOKEN;
  if (!key) return res.status(500).json({ error: "AI_GATEWAY_API_KEY is not set" });
  const { provider = "claude", messages = [] } = req.body || {};
  const model = MODELS[provider] || MODELS.claude;
  const clean = messages
    .filter(m => m && (m.role === "user" || m.role === "assistant") && typeof m.content === "string")
    .slice(-12)
    .map(m => ({ role: m.role, content: m.content.slice(0, 12000) }));
  if (!clean.length) return res.status(400).json({ error: "messages required" });
  try {
    const r = await fetch("https://ai-gateway.vercel.sh/v1/chat/completions", {
      method: "POST",
      headers: { "content-type": "application/json", authorization: `Bearer ${key}` },
      body: JSON.stringify({ model, messages: clean, max_tokens: 1200 }),
    });
    const data = await r.json();
    if (!r.ok) return res.status(r.status).json({ error: data?.error?.message || "Gateway error" });
    return res.status(200).json({ text: data.choices?.[0]?.message?.content || "", model });
  } catch (e) {
    return res.status(502).json({ error: String(e.message || e) });
  }
}
