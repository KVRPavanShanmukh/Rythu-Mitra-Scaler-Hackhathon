import {
  handleGetProfile,
  handleUpdateProfile,
} from '../../server/auth/authHandler.js';

export default async function handler(req, res) {
  if (req.method === 'OPTIONS') {
    res.statusCode = 204;
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET, PUT, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
    res.end();
    return;
  }

  if (req.method === 'GET') {
    await handleGetProfile(req, res);
    return;
  }
  if (req.method === 'PUT') {
    await handleUpdateProfile(req, res);
    return;
  }
  res.statusCode = 405;
  res.setHeader('Content-Type', 'application/json');
  res.end(JSON.stringify({ error: 'Method not allowed' }));
}
