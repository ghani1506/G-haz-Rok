import { errorResponse, json, readJson } from './_lib/http.js';
import { getRunway, runwayVideoConfig, TaskFailedError } from './_lib/runway.js';

export async function POST(req) {
  try {
    const body = await readJson(req);
    const prompt = typeof body.prompt === 'string' ? body.prompt.trim() : '';
    if (!prompt) return errorResponse('Missing prompt', 400);

    const client = getRunway();
    const cfg = runwayVideoConfig();

    const task = await client.imageToVideo.create({
      model: cfg.model,
      promptText: prompt,
      ratio: cfg.ratio,
      duration: cfg.duration
    }).waitForTaskOutput();

    const videoUrl = Array.isArray(task.output) ? task.output[0] : null;

    return json({
      videoUrl,
      taskId: task.id || null,
      model: cfg.model,
      ratio: cfg.ratio,
      duration: cfg.duration
    });
  } catch (error) {
    if (error instanceof TaskFailedError) {
      return errorResponse('Video generation failed', 500, error.taskDetails || 'Runway task failed');
    }
    return errorResponse('Video generation failed', 500, error.message || String(error));
  }
}
