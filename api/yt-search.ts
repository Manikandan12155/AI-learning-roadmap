export default async function handler(req: any, res: any) {
  const q = String(req.query?.q || "").trim();
  if (!q) {
    return res.status(400).json({ error: "Missing query parameter q" });
  }

  try {
    const ytRes = await fetch("https://www.youtube.com/youtubei/v1/search?alt=json", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Origin: "https://www.youtube.com",
        Referer: "https://www.youtube.com/",
      },
      body: JSON.stringify({
        context: {
          client: {
            clientName: "WEB",
            clientVersion: "2.20241126.01.00",
          },
        },
        query: q,
      }),
    });

    if (!ytRes.ok) {
      return res.status(502).json({ error: "YouTube InnerTube request failed" });
    }

    const data = await ytRes.json();
    const jsonStr = JSON.stringify(data);
    const matches = Array.from(jsonStr.matchAll(/"videoId":"([a-zA-Z0-9_-]{11})"/g)).map((m) => m[1]);
    const uniqueIds = Array.from(new Set(matches)).slice(0, 5);

    if (uniqueIds.length === 0) {
      return res.status(404).json({ error: "No video found" });
    }

    return res.status(200).json({ videoId: uniqueIds[0], videoIds: uniqueIds });
  } catch (err: any) {
    return res.status(500).json({ error: err?.message || "Internal error" });
  }
}

