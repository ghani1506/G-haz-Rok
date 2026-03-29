import { json } from './_lib/http.js';

export async function GET() {
  return json({
    ok: true,
    service: 'nebula-core-vercel',
    time: new Date().toISOString()
  });
}
