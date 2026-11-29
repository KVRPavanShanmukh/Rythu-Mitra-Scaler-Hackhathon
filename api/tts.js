/**
 * Production Vercel Serverless API Endpoint for `/api/tts`.
 * Ensures the multilingual neural TTS service works on Vercel static + serverless deployments
 * (in addition to Vite dev/preview middleware).
 */

import { handleTtsRequest } from '../server/ttsHandler.js';

export default async function handler(req, res) {
  await handleTtsRequest(req, res);
}
