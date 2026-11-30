import {
  handleRegister,
  handleGetQuestion,
  handleLogin,
  handleLogout,
  handleSetupPin,
  handleResetPin,
  handleGetProfile,
  handleUpdateProfile,
} from './auth/authHandler.js';

export function authPlugin() {
  const attachMiddleware = (middlewares) => {
    middlewares.use(async (req, res, next) => {
      const url = (req.url || '').split('?')[0];

      if (url === '/api/auth/register' && req.method === 'POST') {
        await handleRegister(req, res);
        return;
      }
      if (url === '/api/auth/question' && req.method === 'POST') {
        await handleGetQuestion(req, res);
        return;
      }
      if (url === '/api/auth/login' && req.method === 'POST') {
        await handleLogin(req, res);
        return;
      }
      if (url === '/api/auth/logout' && req.method === 'POST') {
        await handleLogout(req, res);
        return;
      }
      if (url === '/api/auth/setup-pin' && req.method === 'POST') {
        await handleSetupPin(req, res);
        return;
      }
      if (url === '/api/auth/reset-pin' && req.method === 'POST') {
        await handleResetPin(req, res);
        return;
      }
      if (url === '/api/farmer/profile') {
        if (req.method === 'GET') {
          await handleGetProfile(req, res);
          return;
        }
        if (req.method === 'PUT') {
          await handleUpdateProfile(req, res);
          return;
        }
      }

      next();
    });
  };

  return {
    name: 'rythu-mitra-auth-plugin',
    configureServer(server) {
      attachMiddleware(server.middlewares);
    },
    configurePreviewServer(server) {
      attachMiddleware(server.middlewares);
    },
  };
}
