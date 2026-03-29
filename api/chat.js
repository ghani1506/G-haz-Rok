import { errorResponse, json, readJson } from './_lib/http.js';
import { getChatModel, getOpenAI } from './_lib/openai.js';

const SYSTEM_PROMPT = `You are Nebula Core, a fast, cinematic AI assistant.
Keep replies helpful, direct, and visually clear.
Use markdown sparingly.
Do not claim to have completed actions you did not complete.`;

export async function POST(req) {
  try {
    const body = await readJson(req);
    const messages = Array.isArray(body.messages) ? body.messages : [];
    const prompt = typeof body.prompt === 'string' ? body.prompt.trim() : '';

    const normalizedMessages = messages
      .filter((item) => item && (item.role === 'user' || item.role === 'assistant') && typeof item.content === 'string')
      .slice(-12)
      .map((item) => ({ role: item.role, content: item.content.trim() }))
      .filter((item) => item.content);

    if (!prompt && normalizedMessages.length === 0) {
      return errorResponse('Missing prompt', 400);
    }

    const input = [
      { role: 'system', content: SYSTEM_PROMPT },
      ...normalizedMessages.map((item) => ({ role: item.role, content: item.content })),
      ...(prompt ? [{ role: 'user', content: prompt }] : [])
    ];

    const openai = getOpenAI();
    const response = await openai.responses.create({
      model: getChatModel(),
      input,
      temperature: 0.7
    });

    return json({
      outputText: response.output_text || 'No response returned.'
    });
  } catch (error) {
    return errorResponse('Chat generation failed', 500, error.message || String(error));
  }
}
