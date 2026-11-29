import fs from 'node:fs';
import path from 'node:path';

const DATA_DIR = path.resolve(process.cwd(), 'server', 'data');
const DB_FILE = path.join(DATA_DIR, 'farmers.json');

function ensureDb() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(DB_FILE)) {
    fs.writeFileSync(DB_FILE, JSON.stringify({ farmers: {} }, null, 2), 'utf8');
  }
}

function readDb() {
  ensureDb();
  try {
    const raw = fs.readFileSync(DB_FILE, 'utf8');
    const parsed = JSON.parse(raw);
    if (parsed && typeof parsed === 'object' && parsed.farmers) {
      return parsed;
    }
    return { farmers: {} };
  } catch {
    return { farmers: {} };
  }
}

function writeDb(db) {
  ensureDb();
  const tempFile = `${DB_FILE}.tmp`;
  fs.writeFileSync(tempFile, JSON.stringify(db, null, 2), 'utf8');
  fs.renameSync(tempFile, DB_FILE);
}

function isValidFarmerId(id) {
  return typeof id === 'string' && /^\d{5,6}$/.test(id.trim());
}

function generateUniqueFarmerId(existingFarmers) {
  for (let attempt = 0; attempt < 200; attempt += 1) {
    // Generate 5- or 6-digit numeric ID (10000 - 999999)
    const useSixDigits = attempt % 2 === 1;
    const min = useSixDigits ? 100000 : 10000;
    const max = useSixDigits ? 999999 : 99999;
    const candidate = String(Math.floor(min + Math.random() * (max - min + 1)));
    if (!existingFarmers[candidate]) {
      return candidate;
    }
  }
  throw new Error('Could not generate unique farmer ID');
}

function readJsonBody(req) {
  return new Promise((resolve, reject) => {
    let raw = '';
    req.on('data', (chunk) => {
      raw += chunk;
      if (raw.length > 262144) {
        reject(new Error('Payload too large'));
      }
    });
    req.on('end', () => {
      try {
        resolve(raw ? JSON.parse(raw) : {});
      } catch (err) {
        reject(err);
      }
    });
    req.on('error', reject);
  });
}

function sendJson(res, statusCode, payload) {
  res.statusCode = statusCode;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.end(JSON.stringify(payload));
}

export function farmerDbPlugin() {
  const attachMiddleware = (middlewares) => {
    middlewares.use('/api/farmer', async (req, res, next) => {
      const urlPath = (req.url || '/').split('?')[0];

      if (req.method === 'OPTIONS') {
        res.statusCode = 204;
        res.end();
        return;
      }

      try {
        // POST /api/farmer/register
        if (req.method === 'POST' && urlPath === '/register') {
          const body = await readJsonBody(req);
          const db = readDb();
          const requestedId =
            typeof body?.customId === 'string' ? body.customId.trim() : '';

          let farmerId = '';

          if (requestedId) {
            if (!isValidFarmerId(requestedId)) {
              sendJson(res, 400, {
                error: 'దయచేసి 5 లేదా 6 అంకెల ఐడీ మాత్రమే ఇవ్వండి.',
              });
              return;
            }
            if (db.farmers[requestedId]) {
              sendJson(res, 409, {
                error: 'ఈ ఐడీ ఇప్పటికే ఉంది. దయచేసి వేరే 5 లేదా 6 అంకెల ఐడీ ఇవ్వండి.',
              });
              return;
            }
            farmerId = requestedId;
          } else {
            farmerId = generateUniqueFarmerId(db.farmers);
          }

          const newFarmer = {
            id: farmerId,
            stateId: body?.stateId || '',
            stateLabel: body?.stateLabel || '',
            slangId: body?.slangId || '',
            slangLabel: body?.slangLabel || '',
            history: [],
            notes: [],
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
          };

          db.farmers[farmerId] = newFarmer;
          writeDb(db);
          sendJson(res, 201, { farmer: newFarmer });
          return;
        }

        // Routes matching /:id
        const idMatch = urlPath.match(/^\/(\d{5,6})$/);
        if (idMatch) {
          const farmerId = idMatch[1];
          const db = readDb();
          const existing = db.farmers[farmerId];

          if (req.method === 'GET') {
            if (!existing) {
              sendJson(res, 404, {
                error: 'ఈ ఐడీతో ఖాతా కనిపించలేదు. దయచేసి ఐడీని సరిచూడండి లేదా కొత్త ఐడీ తీసుకోండి.',
              });
              return;
            }
            sendJson(res, 200, { farmer: existing });
            return;
          }

          if (req.method === 'PUT') {
            if (!existing) {
              sendJson(res, 404, { error: 'రైతు ఐడీ కనిపించలేదు.' });
              return;
            }

            const body = await readJsonBody(req);
            const updated = {
              ...existing,
              ...(typeof body.stateId === 'string' ? { stateId: body.stateId } : {}),
              ...(typeof body.stateLabel === 'string' ? { stateLabel: body.stateLabel } : {}),
              ...(typeof body.slangId === 'string' ? { slangId: body.slangId } : {}),
              ...(typeof body.slangLabel === 'string' ? { slangLabel: body.slangLabel } : {}),
              ...(Array.isArray(body.history) ? { history: body.history.slice(0, 60) } : {}),
              ...(Array.isArray(body.notes) ? { notes: body.notes.slice(0, 120) } : {}),
              updatedAt: new Date().toISOString(),
            };

            db.farmers[farmerId] = updated;
            writeDb(db);
            sendJson(res, 200, { farmer: updated });
            return;
          }
        }

        next();
      } catch (err) {
        sendJson(res, 500, {
          error: 'డేటాబేస్ సమస్య వచ్చింది.',
          details: err?.message || 'Unknown error',
        });
      }
    });
  };

  return {
    name: 'rythu-mitra-farmer-db',
    configureServer(server) {
      attachMiddleware(server.middlewares);
    },
    configurePreviewServer(server) {
      attachMiddleware(server.middlewares);
    },
  };
}
