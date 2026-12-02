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
    const match = jsonStr.match(/"videoId":"([a-zA-Z0-9_-]{11})"/);

    if (!match) {
      return res.status(404).json({ error: "No video found" });
    }

    return res.status(200).json({ videoId: match[1] });
  } catch (err: any) {
    return res.status(500).json({ error: err?.message || "Internal error" });
  }
}

