import OpenAI from 'openai';
import { getEnv } from './http.js';

let client;

export function getOpenAI() {
  if (!client) {
    const apiKey = getEnv('OPENAI_API_KEY');
    if (!apiKey) throw new Error('Missing OPENAI_API_KEY');
    client = new OpenAI({ apiKey });
  }
  return client;
}

export function getChatModel() {
  return getEnv('OPENAI_CHAT_MODEL', 'gpt-5.4-mini');
}

export function getImageModel() {
  return getEnv('OPENAI_IMAGE_MODEL', 'gpt-image-1.5');
}
