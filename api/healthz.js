/**
 * Vercel Serverless API Endpoint for `/healthz`.
 * Mirrors the Docker production server health probe for platform consistency.
 */

export default async function handler(req, res) {
  res.statusCode = 200;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.end(
    JSON.stringify({
      status: 'ok',
      service: 'rythu-mitra',
      platform: 'vercel',
      ttsProvider: process.env.TTS_PROVIDER || 'existing',
    })
  );
}
