/**
 * Vercel Serverless API Endpoint for `/api/tts/providers`.
 * Exposes non-secret provider availability metadata for Voice Comparison UI.
 */

import { handleTtsProvidersRequest } from '../../server/ttsHandler.js';

export default async function handler(req, res) {
  await handleTtsProvidersRequest(req, res);
}
