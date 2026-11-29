import { handleTtsRequest } from './ttsHandler.js';

export function teluguTtsPlugin() {
  const attachMiddleware = (middlewares) => {
    middlewares.use('/api/tts', async (req, res, next) => {
      if (req.method !== 'POST' && req.method !== 'OPTIONS') {
        next();
        return;
      }
      await handleTtsRequest(req, res);
    });
  };

  return {
    name: 'rythu-mitra-multilingual-tts',
    configureServer(server) {
      attachMiddleware(server.middlewares);
    },
    configurePreviewServer(server) {
      attachMiddleware(server.middlewares);
    },
  };
}
