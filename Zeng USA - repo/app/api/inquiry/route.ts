const limits = { name: 120, email: 254, company: 160, phone: 24, industry: 120, requirement: 140, details: 5000 };

export async function POST(request: Request) {
  const reply = (status: number) => Response.json({ delivered: status === 200 }, { status });
  if (!request.headers.get("content-type")?.startsWith("application/json")) return reply(415);

  const reader = request.body?.pipeThrough(new TextDecoderStream()).getReader();
  if (!reader) return reply(400);
  let body = "";
  let payload: Record<string, unknown>;
  try {
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      body += value;
      if (body.length > 24_000) {
        await reader.cancel();
        return reply(413);
      }
    }
    payload = JSON.parse(body);
  } catch {
    return reply(400);
  }

  if (!payload || Array.isArray(payload) || typeof payload !== "object" || payload.website !== "") return reply(400);

  const inquiry: Record<string, string> = {};
  for (const [key, limit] of Object.entries(limits)) {
    const value = payload[key] ?? "";
    if (typeof value !== "string" || value.length > limit) return reply(400);
    inquiry[key] = value.trim();
  }

  if (!inquiry.name || !inquiry.company || inquiry.details.length < 10 ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(inquiry.email) ||
      (inquiry.phone && !/^[+()\d\s.-]{7,20}$/.test(inquiry.phone))) return reply(400);

  const endpoint = process.env.INQUIRY_ENDPOINT;
  if (!endpoint) return reply(503);
  try {
    const url = new URL(endpoint);
    if (url.protocol !== "https:") return reply(503);
    const response = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify(inquiry),
      redirect: "error",
      signal: AbortSignal.timeout(10_000),
    });
    return reply(response.ok ? 200 : 502);
  } catch {
    return reply(502);
  }
}
