/**
 * Servidor HTTPS para CRM - IndexedDB
 * 
 * Este servidor utiliza certificados SSL/TLS auto-firmados para habilitar
 * comunicaciones seguras mediante el protocolo HTTPS.
 * 
 * Taller: Generación e Implementación de Certificados Digitales
 * Curso: Seguridad Informática
 */

const https = require('https');
const http = require('http');
const fs = require('fs');
const path = require('path');

// Configuración del servidor
const HTTPS_PORT = 443;
const HTTP_PORT = 80;
const HOST = '0.0.0.0';

// Cargar certificados SSL/TLS
const sslOptions = {
  key: fs.readFileSync(path.join(__dirname, 'certs', 'key.pem')),
  cert: fs.readFileSync(path.join(__dirname, 'certs', 'cert.pem')),
};

// Tipos MIME soportados
const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.gif': 'image/gif',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.pdf': 'application/pdf',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.ttf': 'font/ttf',
};

/**
 * Manejador de solicitudes HTTP/HTTPS
 * Sirve archivos estáticos desde el directorio del proyecto
 */
function requestHandler(req, res) {
  // Cabeceras de seguridad
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('X-XSS-Protection', '1; mode=block');
  res.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');

  let filePath = req.url === '/' ? '/index.html' : req.url;

  // Eliminar query strings
  filePath = filePath.split('?')[0];

  // Prevenir directory traversal
  const safePath = path.normalize(filePath).replace(/^(\.\.[\/\\])+/, '');
  const fullPath = path.join(__dirname, safePath);

  // Verificar que el archivo está dentro del directorio del proyecto
  if (!fullPath.startsWith(__dirname)) {
    res.writeHead(403, { 'Content-Type': 'text/html; charset=utf-8' });
    res.end('<h1>403 - Acceso Prohibido</h1>');
    return;
  }

  const ext = path.extname(fullPath).toLowerCase();
  const contentType = MIME_TYPES[ext] || 'application/octet-stream';

  fs.readFile(fullPath, (err, data) => {
    if (err) {
      if (err.code === 'ENOENT') {
        res.writeHead(404, { 'Content-Type': 'text/html; charset=utf-8' });
        res.end('<h1>404 - Archivo No Encontrado</h1>');
      } else {
        res.writeHead(500, { 'Content-Type': 'text/html; charset=utf-8' });
        res.end('<h1>500 - Error Interno del Servidor</h1>');
      }
      return;
    }

    res.writeHead(200, { 'Content-Type': contentType });
    res.end(data);
  });
}

// Crear servidor HTTPS
const httpsServer = https.createServer(sslOptions, requestHandler);

// Crear servidor HTTP que redirige a HTTPS
const httpServer = http.createServer((req, res) => {
  const host = req.headers.host ? req.headers.host.replace(/:\d+$/, '') : 'localhost';
  const httpsUrl = `https://${host}:${HTTPS_PORT}${req.url}`;
  res.writeHead(301, { Location: httpsUrl });
  res.end();
});

// Iniciar servidor HTTPS
httpsServer.listen(HTTPS_PORT, HOST, () => {
  console.log('╔══════════════════════════════════════════════════════════════╗');
  console.log('║        CRM - IndexedDB | Servidor HTTPS Seguro             ║');
  console.log('╠══════════════════════════════════════════════════════════════╣');
  console.log(`║  🔒 HTTPS activo en: https://localhost:${HTTPS_PORT}               ║`);
  console.log(`║  🔑 Certificado:     certs/cert.pem                        ║`);
  console.log(`║  🗝️  Clave privada:   certs/key.pem                        ║`);
  console.log('║  📋 Tipo:            Certificado Auto-firmado (X.509)      ║');
  console.log('║  ⏱️  Validez:         365 días                              ║');
  console.log('╠══════════════════════════════════════════════════════════════╣');
  console.log('║  ⚠️  NOTA: El navegador mostrará una advertencia de        ║');
  console.log('║  seguridad porque el certificado es auto-firmado.          ║');
  console.log('║  Esto es normal en entornos de desarrollo.                 ║');
  console.log('╚══════════════════════════════════════════════════════════════╝');
});

// Iniciar servidor HTTP (redirección)
httpServer.listen(HTTP_PORT, HOST, () => {
  console.log(`  ↪ HTTP (puerto ${HTTP_PORT}) redirige automáticamente a HTTPS`);
});

// Manejo de errores del servidor
httpsServer.on('error', (err) => {
  if (err.code === 'EACCES') {
    console.error(`\n❌ Error: Se requieren permisos de administrador para el puerto ${HTTPS_PORT}.`);
    console.error('   Ejecute con: sudo node server.js');
    console.error('   O use puertos alternativos (ej: 8443 para HTTPS, 8080 para HTTP)\n');
  } else {
    console.error('Error en servidor HTTPS:', err.message);
  }
  process.exit(1);
});

httpServer.on('error', (err) => {
  if (err.code === 'EACCES') {
    console.error(`\n⚠️  Advertencia: No se pudo iniciar redirección HTTP en puerto ${HTTP_PORT}.`);
    console.error('   El servidor HTTPS sigue funcionando normalmente.\n');
  } else {
    console.error('Error en servidor HTTP:', err.message);
  }
});

// Manejo de cierre limpio
process.on('SIGINT', () => {
  console.log('\n\n🛑 Cerrando servidores...');
  httpsServer.close();
  httpServer.close();
  console.log('✅ Servidores cerrados correctamente.');
  process.exit(0);
});
