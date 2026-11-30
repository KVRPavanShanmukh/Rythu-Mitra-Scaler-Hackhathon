import { handleTtsProvidersRequest, handleTtsRequest } from './ttsHandler.js';

export function teluguTtsPlugin() {
  const attachMiddleware = (middlewares) => {
    middlewares.use('/api/tts/providers', async (req, res, next) => {
      if (req.method !== 'GET' && req.method !== 'OPTIONS') {
        next();
        return;
      }
      await handleTtsProvidersRequest(req, res);
    });

    middlewares.use('/api/tts', async (req, res, next) => {
      if (req.method !== 'POST' && req.method !== 'GET' && req.method !== 'OPTIONS') {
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
