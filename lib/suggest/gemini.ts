import { MAX_LEAD_DAYS } from "@/lib/domain";

export function buildPrompt(text: string, categories: string[] = []): string {
  return `Você ajuda a planejar manutenções de casa, carro e bens pessoais na Irlanda.
O usuário escreveu: "${text}"

Responda APENAS com um objeto JSON com estes campos:
- "name": nome curto e claro da manutenção, em português (máx. 60 caracteres)
- "type": um de "servico" (contratar alguém), "limpeza", "renovacao" (troca/recarga/validade), "inspecao", "outro"
- "intervalValue": inteiro >= 1
- "intervalUnit": um de "dias", "meses", "anos"
- "leadDays": dias de antecedência do aviso, inteiro entre 1 e ${MAX_LEAD_DAYS} (mais tempo se precisa agendar profissional)
- "checklist": lista de 2 a 6 passos curtos em português
- "estimatedCost": custo típico na Irlanda em euros (número) ou null se não souber
- "category": grupo amplo e curto ao qual a manutenção pertence (ex.: "Carro", "Casa", "Jardim", "Saúde", "Documentos", "Seguros"), máx. 40 caracteres${
    categories.length
      ? `. Se uma destas categorias do usuário servir, use exatamente o nome dela: ${categories.map((c) => JSON.stringify(c)).join(", ")}`
      : ""
  }

Use frequências recomendadas por fabricantes ou por normas e exigências irlandesas/europeias quando existirem (ex.: NCT, revisão anual de boiler a gás por instalador RGII).`;
}

export async function askGemini(
  text: string,
  opts: { apiKey: string; model: string; categories?: string[]; fetchImpl?: typeof fetch },
): Promise<unknown> {
  const fetchImpl = opts.fetchImpl ?? fetch;
  const res = await fetchImpl(
    `https://generativelanguage.googleapis.com/v1beta/models/${opts.model}:generateContent`,
    {
      method: "POST",
      headers: { "content-type": "application/json", "x-goog-api-key": opts.apiKey },
      body: JSON.stringify({
        contents: [{ parts: [{ text: buildPrompt(text, opts.categories) }] }],
        generationConfig: { responseMimeType: "application/json", temperature: 0.2 },
      }),
      signal: AbortSignal.timeout(15_000),
    },
  );
  if (!res.ok) throw new Error(`Gemini HTTP ${res.status}`);
  const body = await res.json();
  const answer: string | undefined = body?.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!answer) throw new Error("Gemini returned no text");
  return JSON.parse(answer);
}
