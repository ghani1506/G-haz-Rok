import RunwayML, { TaskFailedError } from '@runwayml/sdk';
import { getEnv } from './http.js';

let client;

export function getRunway() {
  if (!client) {
    const apiKey = getEnv('RUNWAY_API_KEY');
    if (!apiKey) throw new Error('Missing RUNWAY_API_KEY');
    client = new RunwayML({ apiKey });
  }
  return client;
}

export function runwayVideoConfig() {
  return {
    model: getEnv('RUNWAY_VIDEO_MODEL', 'gen4.5'),
    ratio: getEnv('RUNWAY_VIDEO_RATIO', '1280:720'),
    duration: Number(getEnv('RUNWAY_VIDEO_DURATION', '5')) || 5
  };
}

export { TaskFailedError };
