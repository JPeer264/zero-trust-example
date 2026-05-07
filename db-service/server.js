/**
 * Simulated Database Service
 * Cilium WireGuard provides transparent encryption for all traffic
 */

const http = require('http');

const PORT = 3443;

const server = http.createServer((req, res) => {
  console.log(`[${new Date().toISOString()}] Request received`);
  console.log(`  Path: ${req.url}`);
  console.log(`  Method: ${req.method}`);

  // Simulate database responses
  if (req.url === '/users') {
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({
      service: 'database',
      data: [
        { id: 1, username: 'admin', email: 'admin@example.com', password_hash: '$2b$10$secrethash1' },
        { id: 2, username: 'user1', email: 'user1@example.com', password_hash: '$2b$10$secrethash2' },
      ]
    }));
  } else if (req.url === '/secrets') {
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({
      service: 'database',
      secrets: {
        api_key: 'sk-live-XXXXXXXXXXXXXXXXXXXX',
        db_password: 'super_secret_password_123',
        encryption_key: 'aes-256-key-do-not-share'
      }
    }));
  } else {
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({
      service: 'database',
      message: 'Database service - mTLS required',
      endpoints: ['/users', '/secrets']
    }));
  }
});

server.listen(PORT, '0.0.0.0', () => {
  console.log(`Database service listening on port ${PORT}`);
  console.log('Cilium WireGuard provides transparent encryption');
});
