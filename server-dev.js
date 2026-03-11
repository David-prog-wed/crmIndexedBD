/**
 * Servidor HTTPS para CRM - IndexedDB (Puertos de Desarrollo)
 * 
 * Versión para desarrollo que usa puertos no privilegiados:
 *   - HTTPS: 8443
 *   - HTTP:  8080 (redirige a HTTPS)
 * 
 * No requiere permisos de administrador (sudo).
 */

const https = require('https');
const http = require('http');
const fs = require('fs');
const path = require('path');

const HTTPS_PORT = 8443;
const HTTP_PORT = 8080;
const HOST = '0.0.0.0';

const sslOptions = {
  key: fs.readFileSync(path.join(__dirname, 'certs', 'key.pem')),
  cert: fs.readFileSync(path.join(__dirname, 'certs', 'cert.pem')),
};

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.gif': 'image/gif',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.pdf': 'application/pdf',
};

function requestHandler(req, res) {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('X-XSS-Protection', '1; mode=block');
  res.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');

  let filePath = req.url === '/' ? '/index.html' : req.url;
  filePath = filePath.split('?')[0];

  const safePath = path.normalize(filePath).replace(/^(\.\.[\/\\])+/, '');
  const fullPath = path.join(__dirname, safePath);

  if (!fullPath.startsWith(__dirname)) {
    res.writeHead(403);
    res.end('<h1>403 - Acceso Prohibido</h1>');
    return;
  }

  const ext = path.extname(fullPath).toLowerCase();
  const contentType = MIME_TYPES[ext] || 'application/octet-stream';

  fs.readFile(fullPath, (err, data) => {
    if (err) {
      res.writeHead(err.code === 'ENOENT' ? 404 : 500);
      res.end(err.code === 'ENOENT' ? '<h1>404 - No Encontrado</h1>' : '<h1>500 - Error</h1>');
      return;
    }
    res.writeHead(200, { 'Content-Type': contentType });
    res.end(data);
  });
}

const httpsServer = https.createServer(sslOptions, requestHandler);
const httpServer = http.createServer((req, res) => {
  const host = req.headers.host ? req.headers.host.replace(/:\d+$/, '') : 'localhost';
  res.writeHead(301, { Location: `https://${host}:${HTTPS_PORT}${req.url}` });
  res.end();
});

httpsServer.listen(HTTPS_PORT, HOST, () => {
  console.log('╔══════════════════════════════════════════════════════════════╗');
  console.log('║     CRM - IndexedDB | Servidor HTTPS (Desarrollo)          ║');
  console.log('╠══════════════════════════════════════════════════════════════╣');
  console.log(`║  🔒 HTTPS: https://localhost:${HTTPS_PORT}                       ║`);
  console.log(`║  🔄 HTTP:  http://localhost:${HTTP_PORT} → redirige a HTTPS      ║`);
  console.log('╠══════════════════════════════════════════════════════════════╣');
  console.log('║  Certificado auto-firmado activo (X.509, RSA 2048-bit)     ║');
  console.log('╚══════════════════════════════════════════════════════════════╝');
});

httpServer.listen(HTTP_PORT, HOST);

process.on('SIGINT', () => {
  console.log('\n🛑 Servidores cerrados.');
  httpsServer.close();
  httpServer.close();
  process.exit(0);
});
