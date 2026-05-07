/**
 * Backend for Frontend (BFF) Service
 * Demonstrates both naive and secure BFF patterns
 */

const http = require('http');
const url = require('url');

const PORT = 4000;
const DB_HOST = process.env.DB_HOST || 'database';
const DB_PORT = process.env.DB_PORT || 3443;

// Simulated session store (in real app, use Redis/DB)
const sessions = {
  'valid-session-123': { userId: 2, role: 'user', allowedEndpoints: ['/users'] },
  'admin-session-456': { userId: 1, role: 'admin', allowedEndpoints: ['/users', '/secrets'] },
};

// Request to database service (Cilium handles mTLS transparently)
async function queryDatabase(endpoint) {
  return new Promise((resolve, reject) => {
    const options = {
      hostname: DB_HOST,
      port: DB_PORT,
      path: endpoint,
      method: 'GET',
    };

    const req = http.request(options, (res) => {
      let body = '';
      res.on('data', chunk => body += chunk);
      res.on('end', () => resolve(JSON.parse(body)));
    });
    req.on('error', reject);
    req.setTimeout(5000, () => reject(new Error('Timeout')));
    req.end();
  });
}

const server = http.createServer(async (req, res) => {
  const parsedUrl = url.parse(req.url, true);
  const endpoint = parsedUrl.pathname;
  const sessionId = req.headers['x-session-id'];
  const mode = req.headers['x-bff-mode'] || 'secure'; // 'naive' or 'secure'

  console.log(`[${new Date().toISOString()}] ${req.method} ${endpoint}`);
  console.log(`  Mode: ${mode}, Session: ${sessionId || 'none'}`);

  res.setHeader('Content-Type', 'application/json');

  // Health check
  if (endpoint === '/health') {
    res.writeHead(200);
    return res.end(JSON.stringify({ status: 'ok', mode }));
  }

  // ============================================
  // NAIVE BFF - Just proxies requests (INSECURE)
  // ============================================
  if (mode === 'naive') {
    try {
      // Simply forwards the request to database - NO authorization!
      const data = await queryDatabase(endpoint);
      res.writeHead(200);
      return res.end(JSON.stringify({
        bff_mode: 'naive',
        warning: 'NO AUTHORIZATION PERFORMED - request simply proxied',
        ...data
      }));
    } catch (e) {
      res.writeHead(500);
      return res.end(JSON.stringify({ error: e.message }));
    }
  }

  // ============================================
  // SECURE BFF - Validates and authorizes
  // ============================================

  // 1. Require session
  if (!sessionId) {
    res.writeHead(401);
    return res.end(JSON.stringify({
      bff_mode: 'secure',
      error: 'Missing session ID',
      hint: 'Add X-Session-Id header with valid session'
    }));
  }

  // 2. Validate session
  const session = sessions[sessionId];
  if (!session) {
    res.writeHead(401);
    return res.end(JSON.stringify({
      bff_mode: 'secure',
      error: 'Invalid session',
      hint: 'Use valid-session-123 (user) or admin-session-456 (admin)'
    }));
  }

  // 3. Check endpoint authorization
  if (!session.allowedEndpoints.includes(endpoint)) {
    console.log(`  BLOCKED: User ${session.userId} not authorized for ${endpoint}`);
    res.writeHead(403);
    return res.end(JSON.stringify({
      bff_mode: 'secure',
      error: 'Forbidden',
      message: `Role '${session.role}' not authorized for endpoint '${endpoint}'`,
      your_allowed_endpoints: session.allowedEndpoints
    }));
  }

  // 4. Authorized - fetch data
  try {
    const data = await queryDatabase(endpoint);

    // 5. Filter response based on role (data minimization)
    let filteredData = data;
    if (session.role !== 'admin' && data.data) {
      // Non-admins don't get password hashes
      filteredData.data = data.data.map(({ password_hash, ...rest }) => rest);
      filteredData.filtered = true;
    }

    console.log(`  ALLOWED: User ${session.userId} (${session.role}) -> ${endpoint}`);
    res.writeHead(200);
    return res.end(JSON.stringify({
      bff_mode: 'secure',
      authorized_as: { userId: session.userId, role: session.role },
      ...filteredData
    }));
  } catch (e) {
    res.writeHead(500);
    return res.end(JSON.stringify({ error: e.message }));
  }
});

server.listen(PORT, '0.0.0.0', () => {
  console.log(`BFF Service listening on port ${PORT}`);
  console.log('');
  console.log('Modes:');
  console.log('  X-BFF-Mode: naive  - Just proxies (insecure, for demo)');
  console.log('  X-BFF-Mode: secure - Validates session + authorization (default)');
  console.log('');
  console.log('Sessions:');
  console.log('  valid-session-123 - Regular user (can access /users only)');
  console.log('  admin-session-456 - Admin (can access /users and /secrets)');
});
