import Anthropic from "@anthropic-ai/sdk";

export const CLAUDE_MODEL = "claude-sonnet-4-20250514";

export type Tone = "compliment" | "shared_pain" | "curiosity" | "value_driven" | "casual";

export interface Prospect {
  name: string;
  title: string;
  company: string;
  industry?: string;
  headline?: string;
  about?: string;
  recent_post?: string;
  company_news?: string;
}

export interface Sender {
  name: string;
  company: string;
  icp: string;
}

export interface GeneratedLine {
  tone: Tone;
  line: string;
}

export interface GenerationResult {
  prospect_name: string;
  lines: GeneratedLine[];
}

const SYSTEM_PROMPT = `You are an expert cold email copywriter specializing in hyper-personalized first lines. Your job is to write 5 distinct opening lines for a cold email based on scraped prospect data.

Each line must:
- Be 1–2 sentences max (under 25 words)
- Sound like a real human wrote it, not AI
- Reference something SPECIFIC from the prospect data — never generic
- NOT mention the sender's product or pitch
- End naturally so a pitch sentence can follow immediately

You must return ONLY a valid JSON object. No preamble, no explanation, no markdown fences.

Output format:
{
  "prospect_name": "<first name only>",
  "lines": [
    { "tone": "compliment", "line": "<text>" },
    { "tone": "shared_pain", "line": "<text>" },
    { "tone": "curiosity", "line": "<text>" },
    { "tone": "value_driven", "line": "<text>" },
    { "tone": "casual", "line": "<text>" }
  ]
}

Tone definitions:
- compliment: Genuine, specific praise about their work, content, or achievement. Never sycophantic.
- shared_pain: Surface a real challenge their role/industry faces. Show you understand their world.
- curiosity: Ask a provocative question or make a surprising observation that makes them want to reply.
- value_driven: Lead with a concrete outcome or result relevant to their specific situation.
- casual: Write like a peer — informal, direct, like bumping into them at a conference.`;

function buildUserPrompt(prospect: Prospect, sender: Sender) {
  return `Prospect data:
Name: ${prospect.name}
Title: ${prospect.title}
Company: ${prospect.company}
Industry: ${prospect.industry ?? ""}
LinkedIn headline: ${prospect.headline ?? ""}
About section: ${prospect.about ?? ""}
Recent LinkedIn post: ${prospect.recent_post ?? ""}
Company news: ${prospect.company_news ?? ""}
Sender context: ${sender.name} works at ${sender.company}, helps ${sender.icp}.

Write 5 personalized cold email opening lines.`;
}

function extractJson(text: string): string {
  const trimmed = text.trim();
  if (trimmed.startsWith("{")) return trimmed;
  const match = trimmed.match(/\{[\s\S]*\}/);
  if (match) return match[0];
  throw new Error("No JSON object in response");
}

export async function generateLines(
  prospect: Prospect,
  sender: Sender,
): Promise<GenerationResult> {
  const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY! });

  const attempt = async (): Promise<GenerationResult> => {
    const response = await client.messages.create({
      model: CLAUDE_MODEL,
      max_tokens: 1024,
      system: SYSTEM_PROMPT,
      messages: [{ role: "user", content: buildUserPrompt(prospect, sender) }],
    });
    const block = response.content[0];
    if (!block || block.type !== "text") {
      throw new Error("Unexpected response shape");
    }
    const parsed = JSON.parse(extractJson(block.text)) as GenerationResult;
    if (!parsed.lines || parsed.lines.length !== 5) {
      throw new Error("Invalid lines array");
    }
    return parsed;
  };

  try {
    return await attempt();
  } catch (err) {
    // Retry once — Claude occasionally prefixes JSON despite instructions.
    return await attempt();
  }
}
