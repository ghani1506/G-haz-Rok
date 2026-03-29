import { errorResponse, json, readJson } from './_lib/http.js';
import { getImageModel, getOpenAI } from './_lib/openai.js';

export async function POST(req) {
  try {
    const body = await readJson(req);
    const prompt = typeof body.prompt === 'string' ? body.prompt.trim() : '';
    const size = typeof body.size === 'string' ? body.size : '1024x1024';

    if (!prompt) return errorResponse('Missing prompt', 400);

    const openai = getOpenAI();
    const response = await openai.images.generate({
      model: getImageModel(),
      prompt,
      size
    });

    const first = response.data?.[0] || {};
    const imageBase64 = first.b64_json;
    const imageUrl = first.url || (imageBase64 ? `data:image/png;base64,${imageBase64}` : null);

    return json({
      imageUrl,
      revisedPrompt: first.revised_prompt || null
    });
  } catch (error) {
    return errorResponse('Image generation failed', 500, error.message || String(error));
  }
}
