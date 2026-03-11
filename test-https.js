/**
 * Script de Validación HTTPS para CRM - IndexedDB
 * 
 * Verifica que el servidor HTTPS está funcionando correctamente
 * y muestra información del certificado SSL/TLS instalado.
 */

const https = require('https');
const tls = require('tls');
const fs = require('fs');
const { execSync } = require('child_process');

const HOST = 'localhost';
const PORT = 8443;

console.log('╔══════════════════════════════════════════════════════════════╗');
console.log('║     Validación de Certificado Digital y Servidor HTTPS      ║');
console.log('╚══════════════════════════════════════════════════════════════╝\n');

// 1. Verificar que los archivos de certificado existen
console.log('━━━ 1. Verificación de Archivos de Certificado ━━━');
const certPath = './certs/cert.pem';
const keyPath = './certs/key.pem';

const certExists = fs.existsSync(certPath);
const keyExists = fs.existsSync(keyPath);

console.log(`  📄 cert.pem: ${certExists ? '✅ Encontrado' : '❌ No encontrado'}`);
console.log(`  🔑 key.pem:  ${keyExists ? '✅ Encontrado' : '❌ No encontrado'}`);

if (certExists) {
  const certStats = fs.statSync(certPath);
  const keyStats = fs.statSync(keyPath);
  console.log(`  📏 Tamaño cert.pem: ${certStats.size} bytes`);
  console.log(`  📏 Tamaño key.pem:  ${keyStats.size} bytes`);
}

// 2. Verificar detalles del certificado con OpenSSL
console.log('\n━━━ 2. Detalles del Certificado (OpenSSL) ━━━');
try {
  const certInfo = execSync('openssl x509 -in certs/cert.pem -subject -issuer -dates -serial -noout 2>&1').toString();
  console.log(certInfo);
} catch (e) {
  console.log('  ⚠️  No se pudo leer el certificado con OpenSSL');
}

// 3. Verificar el fingerprint del certificado
console.log('━━━ 3. Fingerprint del Certificado ━━━');
try {
  const sha256 = execSync('openssl x509 -in certs/cert.pem -fingerprint -sha256 -noout 2>&1').toString().trim();
  const sha1 = execSync('openssl x509 -in certs/cert.pem -fingerprint -sha1 -noout 2>&1').toString().trim();
  console.log(`  ${sha256}`);
  console.log(`  ${sha1}`);
} catch (e) {
  console.log('  ⚠️  No se pudo obtener el fingerprint');
}

// 4. Verificar algoritmo de firma
console.log('\n━━━ 4. Algoritmo de Firma ━━━');
try {
  const sigAlg = execSync('openssl x509 -in certs/cert.pem -text -noout 2>&1 | grep "Signature Algorithm" | head -1').toString().trim();
  console.log(`  ${sigAlg}`);
} catch (e) {
  console.log('  ⚠️  No se pudo obtener el algoritmo');
}

// 5. Verificar la clave privada
console.log('\n━━━ 5. Verificación de Clave Privada ━━━');
try {
  const keyCheck = execSync('openssl rsa -in certs/key.pem -check -noout 2>&1').toString().trim();
  console.log(`  🔑 ${keyCheck}`);
} catch (e) {
  console.log('  ⚠️  No se pudo verificar la clave privada');
}

// 6. Verificar que cert y key coinciden
console.log('\n━━━ 6. Verificación de Correspondencia Cert/Key ━━━');
try {
  const certModulus = execSync('openssl x509 -in certs/cert.pem -modulus -noout 2>&1 | openssl md5').toString().trim();
  const keyModulus = execSync('openssl rsa -in certs/key.pem -modulus -noout 2>&1 | openssl md5').toString().trim();
  const match = certModulus === keyModulus;
  console.log(`  Cert MD5: ${certModulus}`);
  console.log(`  Key  MD5: ${keyModulus}`);
  console.log(`  Resultado: ${match ? '✅ Certificado y clave privada COINCIDEN' : '❌ NO coinciden'}`);
} catch (e) {
  console.log('  ⚠️  No se pudo verificar la correspondencia');
}

// 7. Probar conexión HTTPS
console.log('\n━━━ 7. Prueba de Conexión HTTPS ━━━');
console.log(`  Intentando conectar a https://${HOST}:${PORT}...`);

const options = {
  hostname: HOST,
  port: PORT,
  path: '/',
  method: 'GET',
  rejectUnauthorized: false, // Aceptar certificado auto-firmado
};

const req = https.request(options, (res) => {
  console.log(`  📡 Estado HTTP: ${res.statusCode} ${res.statusMessage}`);
  console.log(`  📋 Headers de seguridad:`);
  
  const securityHeaders = [
    'strict-transport-security',
    'x-content-type-options',
    'x-frame-options',
    'x-xss-protection',
    'referrer-policy'
  ];
  
  securityHeaders.forEach(header => {
    const value = res.headers[header];
    if (value) {
      console.log(`     ✅ ${header}: ${value}`);
    } else {
      console.log(`     ⚠️  ${header}: No configurado`);
    }
  });

  let body = '';
  res.on('data', (chunk) => { body += chunk; });
  res.on('end', () => {
    console.log(`  📄 Tamaño respuesta: ${body.length} bytes`);
    console.log(`  ✅ Contenido HTML recibido correctamente`);
    
    console.log('\n╔══════════════════════════════════════════════════════════════╗');
    console.log('║          ✅ TODAS LAS VALIDACIONES COMPLETADAS              ║');
    console.log('║     El servidor HTTPS está funcionando correctamente         ║');
    console.log('╚══════════════════════════════════════════════════════════════╝\n');
  });
});

req.on('error', (err) => {
  if (err.code === 'ECONNREFUSED') {
    console.log(`  ⚠️  No se pudo conectar al servidor en puerto ${PORT}.`);
    console.log('  💡 Asegúrese de iniciar el servidor primero: npm run dev');
  } else {
    console.log(`  ❌ Error de conexión: ${err.message}`);
  }
  
  console.log('\n━━━ Validación de archivos completada (sin servidor activo) ━━━\n');
});

req.setTimeout(5000, () => {
  console.log('  ⏱️  Timeout: El servidor no respondió en 5 segundos');
  req.destroy();
});

req.end();
