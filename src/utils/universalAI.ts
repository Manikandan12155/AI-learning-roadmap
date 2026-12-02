export interface DetectedProvider {
  id: string;
  name: string;
  baseUrl: string;
  format: "gemini" | "anthropic" | "openai";
}

export function detectAIProvider(apiKey: string, customBaseUrl?: string): DetectedProvider {
  const key = apiKey.trim();
  if (customBaseUrl?.trim()) {
    return { id: "custom", name: "Custom AI", baseUrl: customBaseUrl.trim().replace(/\/+$/, ""), format: "openai" };
  }
  if (key.startsWith("AIza") || key.startsWith("AQ.")) {
    return { id: "gemini", name: "Google Gemini", baseUrl: "https://generativelanguage.googleapis.com/v1beta", format: "gemini" };
  }
  if (key.startsWith("gsk_")) {
    return { id: "groq", name: "Groq Cloud", baseUrl: "https://api.groq.com/openai/v1", format: "openai" };
  }
  if (key.startsWith("sk-or-v1-")) {
    return { id: "openrouter", name: "OpenRouter", baseUrl: "https://openrouter.ai/api/v1", format: "openai" };
  }
  if (key.startsWith("sk-ant-")) {
    return { id: "anthropic", name: "Anthropic Claude", baseUrl: "https://api.anthropic.com/v1", format: "anthropic" };
  }
  if (key.startsWith("csk-")) {
    return { id: "cerebras", name: "Cerebras", baseUrl: "https://api.cerebras.ai/v1", format: "openai" };
  }
  return { id: "openai", name: "OpenAI-Compatible", baseUrl: "https://api.openai.com/v1", format: "openai" };
}

export async function fetchLiveModelsForKey(apiKey: string, customBaseUrl?: string): Promise<{ id: string; name: string }[]> {
  const provider = detectAIProvider(apiKey, customBaseUrl);
  if (provider.format === "gemini") {
    const res = await fetch(`${provider.baseUrl}/models?key=${apiKey.trim()}`);
    if (!res.ok) return [];
    const data = await res.json();
    return (data?.models || [])
      .filter((m: any) => Array.isArray(m.supportedGenerationMethods) && m.supportedGenerationMethods.includes("generateContent"))
      .map((m: any) => ({ id: String(m.name).replace(/^models\//, ""), name: m.displayName || String(m.name).replace(/^models\//, "") }))
      .slice(0, 10);
  }
  const res = await fetch(`${provider.baseUrl}/models`, {
    headers: { Authorization: `Bearer ${apiKey.trim()}` },
  });
  if (!res.ok) return [];
  const data = await res.json();
  return (data?.data || []).slice(0, 10).map((m: any) => ({ id: m.id, name: m.id }));
}

export async function callUniversalAI(prompt: string, apiKey: string, model?: string, customBaseUrl?: string): Promise<string> {
  const provider = detectAIProvider(apiKey, customBaseUrl);
  const activeModel = model || localStorage.getItem("gemini_user_model") || "gemini-2.5-flash";

  if (provider.format === "gemini") {
    const res = await fetch(`${provider.baseUrl}/models/${activeModel}:generateContent?key=${apiKey.trim()}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }] }),
    });
    if (!res.ok) {
      const err = await res.json().catch(() => null);
      throw new Error(err?.error?.message || `Gemini error (${res.status})`);
    }
    const data = await res.json();
    return data?.candidates?.[0]?.content?.parts?.[0]?.text || "";
  }

  if (provider.format === "anthropic") {
    const res = await fetch(`${provider.baseUrl}/messages`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": apiKey.trim(),
        "anthropic-version": "2023-06-01",
      },
      body: JSON.stringify({ model: activeModel, max_tokens: 1024, messages: [{ role: "user", content: prompt }] }),
    });
    if (!res.ok) throw new Error(`Anthropic error (${res.status})`);
    const data = await res.json();
    return data?.content?.[0]?.text || "";
  }

  // OpenAI-compatible (Groq, OpenRouter, OpenAI, Cerebras, DeepSeek, Ollama, Custom)
  const res = await fetch(`${provider.baseUrl}/chat/completions`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey.trim()}`,
    },
    body: JSON.stringify({ model: activeModel, messages: [{ role: "user", content: prompt }] }),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => null);
    throw new Error(err?.error?.message || `${provider.name} error (${res.status})`);
  }
  const data = await res.json();
  return data?.choices?.[0]?.message?.content || "";
}

