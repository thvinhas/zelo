import { describe, expect, it, vi } from "vitest";
import { askGemini } from "./gemini";

function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json" } });
}

describe("askGemini", () => {
  it("calls the model with the API key header and returns parsed JSON", async () => {
    const fetchImpl = vi.fn().mockResolvedValue(
      jsonResponse({ candidates: [{ content: { parts: [{ text: '{"type":"limpeza"}' }] } }] }),
    );
    const out = await askGemini("ar condicionado", { apiKey: "k", model: "gemini-x", fetchImpl });
    expect(out).toEqual({ type: "limpeza" });
    const [url, init] = fetchImpl.mock.calls[0];
    expect(url).toBe("https://generativelanguage.googleapis.com/v1beta/models/gemini-x:generateContent");
    expect(init.headers["x-goog-api-key"]).toBe("k");
    expect(JSON.parse(init.body).contents[0].parts[0].text).toContain("ar condicionado");
  });

  it("throws on HTTP error", async () => {
    const fetchImpl = vi.fn().mockResolvedValue(jsonResponse({ error: "quota" }, 429));
    await expect(askGemini("x", { apiKey: "k", model: "m", fetchImpl })).rejects.toThrow("Gemini HTTP 429");
  });

  it("throws when the answer is not JSON", async () => {
    const fetchImpl = vi.fn().mockResolvedValue(
      jsonResponse({ candidates: [{ content: { parts: [{ text: "desculpe" }] } }] }),
    );
    await expect(askGemini("x", { apiKey: "k", model: "m", fetchImpl })).rejects.toThrow();
  });
});

describe("buildPrompt categories", () => {
  it("lists the user's categories so the AI reuses them", async () => {
    const { buildPrompt } = await import("./gemini");
    expect(buildPrompt("revisão", ["Carro", "Casa"])).toContain('"Carro", "Casa"');
    expect(buildPrompt("revisão")).not.toContain("categorias do usuário");
  });
});
