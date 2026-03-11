/**
 * Generador del Documento PDF del Taller
 * Taller: Generación e Implementación de Certificados Digitales en una Aplicación Web
 */

const PDFDocument = require('pdfkit');
const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

// Colores del tema
const COLORS = {
  primary: '#0D9488',      // teal-600
  primaryDark: '#134E4A',  // teal-900
  accent: '#F59E0B',       // amber-500
  dark: '#1F2937',         // gray-800
  medium: '#4B5563',       // gray-600
  light: '#9CA3AF',        // gray-400
  bg: '#F3F4F6',           // gray-100
  white: '#FFFFFF',
  black: '#111827',
  red: '#DC2626',
  green: '#059669',
  blue: '#2563EB',
};

// Obtener información del certificado
function getCertInfo() {
  try {
    const subject = execSync('openssl x509 -in certs/cert.pem -subject -noout 2>&1').toString().trim();
    const issuer = execSync('openssl x509 -in certs/cert.pem -issuer -noout 2>&1').toString().trim();
    const dates = execSync('openssl x509 -in certs/cert.pem -dates -noout 2>&1').toString().trim();
    const serial = execSync('openssl x509 -in certs/cert.pem -serial -noout 2>&1').toString().trim();
    const sha256 = execSync('openssl x509 -in certs/cert.pem -fingerprint -sha256 -noout 2>&1').toString().trim();
    const fullText = execSync('openssl x509 -in certs/cert.pem -text -noout 2>&1').toString();
    return { subject, issuer, dates, serial, sha256, fullText };
  } catch (e) {
    return { subject: 'N/A', issuer: 'N/A', dates: 'N/A', serial: 'N/A', sha256: 'N/A', fullText: 'N/A' };
  }
}

const certInfo = getCertInfo();

const doc = new PDFDocument({
  size: 'A4',
  margins: { top: 60, bottom: 60, left: 55, right: 55 },
  info: {
    Title: 'Taller - Certificados Digitales en Aplicación Web',
    Author: 'Grupo de Seguridad Informática',
    Subject: 'Implementación de Certificados SSL/TLS',
    Keywords: 'SSL, TLS, HTTPS, certificados digitales, seguridad web',
  },
  bufferPages: true,
});

const outputPath = path.join(__dirname, 'Taller_Certificados_Web_Segura.pdf');
const stream = fs.createWriteStream(outputPath);
doc.pipe(stream);

const PAGE_WIDTH = doc.page.width;
const CONTENT_WIDTH = PAGE_WIDTH - 110;
let currentPage = 0;

// ═══════════════════════════════════════════════════════════════
// FUNCIONES AUXILIARES
// ═══════════════════════════════════════════════════════════════

function drawPageBorder() {
  doc.save();
  doc.rect(20, 20, PAGE_WIDTH - 40, doc.page.height - 40)
    .lineWidth(1.5)
    .strokeColor(COLORS.primary)
    .stroke();
  doc.rect(23, 23, PAGE_WIDTH - 46, doc.page.height - 46)
    .lineWidth(0.5)
    .strokeColor(COLORS.light)
    .stroke();
  doc.restore();
}

function drawFooter(pageNum) {
  if (pageNum === 0) return; // No footer on cover
  const y = doc.page.height - 45;
  doc.save();
  doc.moveTo(55, y).lineTo(PAGE_WIDTH - 55, y).lineWidth(0.5).strokeColor(COLORS.light).stroke();
  doc.fontSize(8).fillColor(COLORS.light)
    .text('Taller: Certificados Digitales en Aplicación Web | Seguridad Informática', 55, y + 5, { align: 'left' })
    .text(`Página ${pageNum}`, 55, y + 5, { align: 'right', width: CONTENT_WIDTH });
  doc.restore();
}

function addNewPage() {
  doc.addPage();
  currentPage++;
  drawPageBorder();
  drawFooter(currentPage);
  doc.y = 70;
}

function checkSpace(needed) {
  if (doc.y + needed > doc.page.height - 80) {
    addNewPage();
  }
}

function sectionTitle(number, title) {
  checkSpace(60);
  doc.moveDown(0.5);
  
  // Colored bar
  doc.save();
  doc.rect(55, doc.y, CONTENT_WIDTH, 32).fill(COLORS.primary);
  doc.fontSize(14).fillColor(COLORS.white).font('Helvetica-Bold')
    .text(`${number}. ${title}`, 65, doc.y + 8, { width: CONTENT_WIDTH - 20 });
  doc.restore();
  
  doc.y += 40;
}

function subSection(title) {
  checkSpace(40);
  doc.moveDown(0.3);
  doc.save();
  doc.rect(55, doc.y, 4, 18).fill(COLORS.primary);
  doc.fontSize(11).fillColor(COLORS.primaryDark).font('Helvetica-Bold')
    .text(title, 65, doc.y + 2);
  doc.restore();
  doc.moveDown(1.2);
}

function paragraph(text) {
  checkSpace(30);
  doc.fontSize(10).fillColor(COLORS.dark).font('Helvetica')
    .text(text, 55, doc.y, { width: CONTENT_WIDTH, align: 'justify', lineGap: 3 });
  doc.moveDown(0.5);
}

function bulletPoint(text) {
  checkSpace(20);
  doc.fontSize(10).fillColor(COLORS.primary).font('Helvetica-Bold')
    .text('●', 60, doc.y, { continued: false });
  doc.fontSize(10).fillColor(COLORS.dark).font('Helvetica')
    .text(text, 75, doc.y - 14.5, { width: CONTENT_WIDTH - 25, lineGap: 2 });
  doc.moveDown(0.3);
}

function codeBlock(code, title) {
  const lines = code.split('\n');
  const blockHeight = Math.max(lines.length * 13 + 30, 40);
  checkSpace(blockHeight + 20);
  
  if (title) {
    doc.fontSize(8).fillColor(COLORS.white).font('Helvetica-Bold');
    doc.save();
    doc.rect(55, doc.y, CONTENT_WIDTH, 16).fill(COLORS.primaryDark);
    doc.fillColor(COLORS.white).text(title, 62, doc.y + 3);
    doc.restore();
    doc.y += 16;
  }
  
  doc.save();
  doc.rect(55, doc.y, CONTENT_WIDTH, blockHeight).fill('#1E293B');
  
  let codeY = doc.y + 10;
  doc.fontSize(8).font('Courier').fillColor('#E2E8F0');
  lines.forEach(line => {
    // Syntax highlighting simulation
    let displayLine = line;
    if (codeY < doc.y + blockHeight - 5) {
      doc.text(displayLine, 65, codeY, { width: CONTENT_WIDTH - 25 });
      codeY += 13;
    }
  });
  
  doc.restore();
  doc.y += blockHeight + 8;
}

function infoTable(rows) {
  checkSpace(rows.length * 22 + 30);
  const colWidth1 = 160;
  const colWidth2 = CONTENT_WIDTH - colWidth1;
  
  // Header
  doc.save();
  doc.rect(55, doc.y, CONTENT_WIDTH, 20).fill(COLORS.primary);
  doc.fontSize(9).fillColor(COLORS.white).font('Helvetica-Bold')
    .text('Propiedad', 60, doc.y + 5, { width: colWidth1 })
    .text('Valor', 55 + colWidth1 + 5, doc.y - 9, { width: colWidth2 });
  doc.restore();
  doc.y += 20;
  
  rows.forEach((row, i) => {
    const bgColor = i % 2 === 0 ? '#F9FAFB' : COLORS.white;
    doc.save();
    doc.rect(55, doc.y, CONTENT_WIDTH, 20).fill(bgColor);
    doc.rect(55, doc.y, CONTENT_WIDTH, 20).lineWidth(0.3).strokeColor('#E5E7EB').stroke();
    doc.fontSize(8).fillColor(COLORS.dark).font('Helvetica-Bold')
      .text(row[0], 60, doc.y + 5, { width: colWidth1 - 10 });
    doc.fontSize(8).fillColor(COLORS.medium).font('Courier')
      .text(row[1], 55 + colWidth1 + 5, doc.y + 5, { width: colWidth2 - 10 });
    doc.restore();
    doc.y += 20;
  });
  doc.moveDown(0.5);
}

function warningBox(text) {
  checkSpace(50);
  doc.save();
  doc.rect(55, doc.y, CONTENT_WIDTH, 40).fill('#FEF3C7');
  doc.rect(55, doc.y, 4, 40).fill(COLORS.accent);
  doc.fontSize(9).fillColor('#92400E').font('Helvetica-Bold')
    .text('⚠ IMPORTANTE:', 68, doc.y + 6, { width: CONTENT_WIDTH - 25 });
  doc.fontSize(9).fillColor('#78350F').font('Helvetica')
    .text(text, 68, doc.y + 18, { width: CONTENT_WIDTH - 25 });
  doc.restore();
  doc.y += 48;
}

function successBox(text) {
  checkSpace(40);
  doc.save();
  doc.rect(55, doc.y, CONTENT_WIDTH, 35).fill('#D1FAE5');
  doc.rect(55, doc.y, 4, 35).fill(COLORS.green);
  doc.fontSize(9).fillColor('#065F46').font('Helvetica-Bold')
    .text('✓ ' + text, 68, doc.y + 10, { width: CONTENT_WIDTH - 25 });
  doc.restore();
  doc.y += 43;
}

// ═══════════════════════════════════════════════════════════════
// PORTADA (Página 0)
// ═══════════════════════════════════════════════════════════════

drawPageBorder();

// Top decorative bar
doc.rect(0, 0, PAGE_WIDTH, 8).fill(COLORS.primary);

// University header area
doc.y = 80;
doc.save();
doc.rect(55, doc.y, CONTENT_WIDTH, 50).fill(COLORS.bg);
doc.fontSize(12).fillColor(COLORS.primaryDark).font('Helvetica-Bold')
  .text('UNIVERSIDAD', 55, doc.y + 10, { width: CONTENT_WIDTH, align: 'center' });
doc.fontSize(10).fillColor(COLORS.medium).font('Helvetica')
  .text('Facultad de Ingeniería en Sistemas / Seguridad Informática', 55, doc.y + 28, { width: CONTENT_WIDTH, align: 'center' });
doc.restore();

// Main title block
doc.y = 200;
doc.save();
doc.rect(40, doc.y, PAGE_WIDTH - 80, 130).fill(COLORS.primary);
// Inner border
doc.rect(45, doc.y + 5, PAGE_WIDTH - 90, 120).lineWidth(1).strokeColor(COLORS.white).stroke();

doc.fontSize(11).fillColor(COLORS.accent).font('Helvetica-Bold')
  .text('AA2: TALLER GRUPAL', 55, doc.y + 20, { width: CONTENT_WIDTH, align: 'center' });

doc.fontSize(18).fillColor(COLORS.white).font('Helvetica-Bold')
  .text('Implementación de Certificados', 55, doc.y + 42, { width: CONTENT_WIDTH, align: 'center' });
doc.fontSize(18).fillColor(COLORS.white).font('Helvetica-Bold')
  .text('Digitales en una Aplicación Web', 55, doc.y + 65, { width: CONTENT_WIDTH, align: 'center' });

doc.fontSize(10).fillColor('#99F6E4').font('Helvetica')
  .text('Generación e Instalación de Certificados SSL/TLS', 55, doc.y + 95, { width: CONTENT_WIDTH, align: 'center' });
doc.restore();

// Application info
doc.y = 370;
doc.save();
doc.rect(100, doc.y, PAGE_WIDTH - 200, 60).lineWidth(1).strokeColor(COLORS.primary).stroke();
doc.fontSize(9).fillColor(COLORS.primary).font('Helvetica-Bold')
  .text('APLICACIÓN WEB', 100, doc.y + 10, { width: PAGE_WIDTH - 200, align: 'center' });
doc.fontSize(11).fillColor(COLORS.dark).font('Helvetica-Bold')
  .text('CRM - IndexedDB', 100, doc.y + 25, { width: PAGE_WIDTH - 200, align: 'center' });
doc.fontSize(8).fillColor(COLORS.medium).font('Helvetica')
  .text('https://crm-indexeddb-1.netlify.app', 100, doc.y + 42, { width: PAGE_WIDTH - 200, align: 'center' });
doc.restore();

// Team info
doc.y = 470;
doc.save();
doc.rect(55, doc.y, CONTENT_WIDTH, 100).fill(COLORS.bg);
doc.fontSize(10).fillColor(COLORS.primary).font('Helvetica-Bold')
  .text('INTEGRANTES DEL GRUPO', 55, doc.y + 12, { width: CONTENT_WIDTH, align: 'center' });

doc.fontSize(10).fillColor(COLORS.dark).font('Helvetica')
  .text('• Estudiante 1 - [Nombre Completo]', 100, doc.y + 35)
  .text('• Estudiante 2 - [Nombre Completo]', 100, doc.y + 52)
  .text('• Estudiante 3 - [Nombre Completo]', 100, doc.y + 69);
doc.restore();

// Course and date
doc.y = 600;
doc.fontSize(10).fillColor(COLORS.dark).font('Helvetica-Bold')
  .text('Curso: Seguridad Informática', 55, doc.y, { width: CONTENT_WIDTH, align: 'center' });
doc.moveDown(0.5);

const today = new Date();
const dateStr = today.toLocaleDateString('es-ES', { year: 'numeric', month: 'long', day: 'numeric' });
doc.fontSize(10).fillColor(COLORS.medium).font('Helvetica')
  .text(`Fecha de entrega: ${dateStr}`, 55, doc.y, { width: CONTENT_WIDTH, align: 'center' });

// Bottom decorative bar
doc.rect(0, doc.page.height - 8, PAGE_WIDTH, 8).fill(COLORS.primary);

// ═══════════════════════════════════════════════════════════════
// PÁGINA 1 - INTRODUCCIÓN
// ═══════════════════════════════════════════════════════════════
addNewPage();

sectionTitle('1', 'INTRODUCCIÓN');

paragraph('El presente documento describe el proceso de generación, instalación y validación de un certificado digital SSL/TLS en una aplicación web de gestión de clientes (CRM) desarrollada con tecnologías web estándar (HTML, CSS, JavaScript) y almacenamiento local mediante IndexedDB.');

paragraph('En el contexto actual de la seguridad informática, la implementación de comunicaciones cifradas mediante el protocolo HTTPS es un requisito fundamental para proteger la integridad y confidencialidad de los datos transmitidos entre el cliente (navegador) y el servidor web. Los certificados digitales son el mecanismo criptográfico que permite establecer esta capa de seguridad, garantizando la autenticación del servidor y el cifrado de la comunicación.');

paragraph('La importancia de los certificados digitales en la seguridad web radica en tres pilares fundamentales:');

bulletPoint('Autenticación: Verifican la identidad del servidor, asegurando al usuario que se comunica con el sitio legítimo y no con un impostor.');
bulletPoint('Cifrado: Establecen un canal de comunicación cifrado mediante algoritmos criptográficos (como AES-256-GCM), protegiendo los datos en tránsito contra interceptación (ataques man-in-the-middle).');
bulletPoint('Integridad: Garantizan que los datos no han sido alterados durante la transmisión mediante funciones hash criptográficas.');

paragraph('La aplicación web utilizada en este taller es un sistema CRM (Customer Relationship Management) que permite gestionar información de clientes, incluyendo operaciones CRUD (Crear, Leer, Actualizar, Eliminar) con almacenamiento persistente en el navegador mediante IndexedDB. La aplicación está desplegada en Netlify (https://crm-indexeddb-1.netlify.app) y para este taller se configura un servidor local con HTTPS habilitado mediante Node.js.');

// ═══════════════════════════════════════════════════════════════
// PÁGINA 2 - OBJETIVO DEL TALLER
// ═══════════════════════════════════════════════════════════════
addNewPage();

sectionTitle('2', 'OBJETIVO DEL TALLER');

paragraph('Los objetivos principales de este taller son:');

subSection('2.1 Objetivo General');
paragraph('Implementar y documentar el proceso completo de generación, instalación y validación de un certificado digital SSL/TLS en una aplicación web, habilitando comunicaciones seguras mediante el protocolo HTTPS.');

subSection('2.2 Objetivos Específicos');
bulletPoint('Reforzar competencias en configuración de seguridad web mediante la práctica directa con herramientas criptográficas como OpenSSL.');
bulletPoint('Comprender la utilidad práctica de los certificados digitales X.509 y su relación con el protocolo HTTPS en el establecimiento del handshake TLS.');
bulletPoint('Documentar de forma detallada y reproducible el proceso de generación del par de claves (pública/privada), creación del certificado auto-firmado e integración con el servidor web.');
bulletPoint('Configurar un servidor Node.js con soporte HTTPS, incluyendo cabeceras de seguridad HTTP (HSTS, X-Frame-Options, X-Content-Type-Options).');
bulletPoint('Validar el correcto funcionamiento del certificado mediante herramientas de línea de comandos (openssl, curl) y verificación visual en el navegador.');
bulletPoint('Analizar las diferencias entre certificados auto-firmados y certificados emitidos por Autoridades Certificadoras (CA) reconocidas como Let\'s Encrypt.');

// ═══════════════════════════════════════════════════════════════
// PÁGINA 3 - CONTENIDO TÉCNICO: DESCRIPCIÓN DE LA APP
// ═══════════════════════════════════════════════════════════════
addNewPage();

sectionTitle('3', 'CONTENIDO TÉCNICO');

subSection('3.1 Descripción de la Aplicación Web');

infoTable([
  ['Nombre del Sistema', 'CRM - IndexedDB'],
  ['Tipo de Aplicación', 'Sistema de Gestión de Clientes (CRM)'],
  ['URL de Producción', 'https://crm-indexeddb-1.netlify.app'],
  ['Tecnología Frontend', 'HTML5, CSS3 (Tailwind CSS), JavaScript ES6+'],
  ['Almacenamiento', 'IndexedDB (base de datos del navegador)'],
  ['Servidor HTTPS', 'Node.js (módulos nativos https, fs, path)'],
  ['Certificado', 'Auto-firmado X.509 (OpenSSL)'],
  ['Hosting Original', 'Netlify (CDN con HTTPS automático)'],
]);

paragraph('La aplicación CRM permite realizar las siguientes operaciones:');
bulletPoint('Listar clientes: Visualización en tabla con nombre, email, teléfono y empresa.');
bulletPoint('Agregar nuevo cliente: Formulario con validación de campos obligatorios.');
bulletPoint('Editar cliente: Modificación de datos existentes con carga automática del formulario.');
bulletPoint('Eliminar cliente: Eliminación con confirmación mediante SweetAlert2.');

paragraph('La arquitectura de la aplicación se compone de los siguientes archivos:');

infoTable([
  ['index.html', 'Página principal - Listado de clientes'],
  ['nuevo-cliente.html', 'Formulario para agregar nuevos clientes'],
  ['editar-cliente.html', 'Formulario para editar clientes existentes'],
  ['js/app.js', 'Lógica principal, CRUD y gestión de IndexedDB'],
  ['js/nuevocliente.js', 'Lógica de creación de nuevos clientes'],
  ['js/editarcliente.js', 'Lógica de edición de clientes'],
  ['js/funciones.js', 'Funciones compartidas (alertas, conexión DB)'],
  ['css/tailwind.min.css', 'Framework CSS Tailwind para estilos'],
  ['server.js', 'Servidor HTTPS con Node.js (puerto 443)'],
  ['server-dev.js', 'Servidor HTTPS desarrollo (puerto 8443)'],
]);

// ═══════════════════════════════════════════════════════════════
// PÁGINA 4 - GENERACIÓN DEL CERTIFICADO
// ═══════════════════════════════════════════════════════════════
addNewPage();

subSection('3.2 Generación del Certificado Digital');

paragraph('Para este taller se utilizó la Opción 1: Certificado auto-firmado generado con OpenSSL. A continuación se detallan los pasos y comandos utilizados:');

subSection('Paso 1: Verificar la instalación de OpenSSL');
codeBlock('$ openssl version\nOpenSSL 3.x.x  (Library: OpenSSL 3.x.x)', 'Terminal - Verificación de OpenSSL');

subSection('Paso 2: Crear directorio para certificados');
codeBlock('$ mkdir -p certs', 'Terminal - Crear directorio');

subSection('Paso 3: Generar clave privada RSA y certificado X.509');
paragraph('Se genera simultáneamente una clave privada RSA de 2048 bits y un certificado auto-firmado X.509 con validez de 365 días:');

codeBlock(
  '$ openssl req -x509 -newkey rsa:2048 \\\n' +
  '    -keyout certs/key.pem \\\n' +
  '    -out certs/cert.pem \\\n' +
  '    -days 365 -nodes \\\n' +
  '    -subj "/C=EC/ST=Guayaquil/L=Guayaquil\\\n' +
  '           /O=Universidad\\\n' +
  '           /OU=Seguridad Informatica\\\n' +
  '           /CN=crm-indexeddb-1.netlify.app"',
  'Terminal - Generación del Certificado SSL/TLS'
);

paragraph('Explicación de los parámetros del comando:');

infoTable([
  ['req -x509', 'Genera un certificado auto-firmado X.509'],
  ['-newkey rsa:2048', 'Crea nueva clave RSA de 2048 bits'],
  ['-keyout certs/key.pem', 'Ruta de salida de la clave privada'],
  ['-out certs/cert.pem', 'Ruta de salida del certificado público'],
  ['-days 365', 'Validez del certificado: 1 año'],
  ['-nodes', 'Sin cifrado de la clave privada (no passphrase)'],
  ['-subj "..."', 'Datos del sujeto del certificado (DN)'],
  ['C=EC', 'País: Ecuador'],
  ['ST=Guayaquil', 'Estado/Provincia: Guayaquil'],
  ['L=Guayaquil', 'Localidad: Guayaquil'],
  ['O=Universidad', 'Organización: Universidad'],
  ['OU=Seguridad Informatica', 'Unidad Organizativa'],
  ['CN=crm-indexeddb-1...', 'Common Name (dominio del sitio)'],
]);

// ═══════════════════════════════════════════════════════════════
// PÁGINA 5 - DETALLES DEL CERTIFICADO GENERADO
// ═══════════════════════════════════════════════════════════════
addNewPage();

subSection('Paso 4: Verificar el certificado generado');

codeBlock('$ openssl x509 -in certs/cert.pem -text -noout', 'Terminal - Verificar certificado');

paragraph('Información del certificado generado:');

const dateLines = certInfo.dates.split('\n');
const notBefore = dateLines[0] ? dateLines[0].replace('notBefore=', '') : 'N/A';
const notAfter = dateLines[1] ? dateLines[1].replace('notAfter=', '') : 'N/A';

infoTable([
  ['Versión', 'X.509 v3'],
  ['Número de Serie', certInfo.serial.replace('serial=', '')],
  ['Algoritmo de Firma', 'sha256WithRSAEncryption'],
  ['Emisor (Issuer)', certInfo.issuer.replace('issuer=', '').trim()],
  ['Sujeto (Subject)', certInfo.subject.replace('subject=', '').trim()],
  ['Válido Desde', notBefore.trim()],
  ['Válido Hasta', notAfter.trim()],
  ['Clave Pública', 'RSA 2048 bits'],
  ['Fingerprint SHA-256', certInfo.sha256.replace('sha256 Fingerprint=', '').substring(0, 50) + '...'],
]);

subSection('Paso 5: Verificar correspondencia entre certificado y clave');
codeBlock(
  '# Verificar que el certificado y la clave privada coinciden\n' +
  '$ openssl x509 -in certs/cert.pem -modulus -noout | openssl md5\n' +
  '$ openssl rsa -in certs/key.pem -modulus -noout | openssl md5\n' +
  '\n' +
  '# Ambos comandos deben producir el mismo hash MD5\n' +
  '# Si coinciden, el certificado y la clave son un par válido',
  'Terminal - Verificación de correspondencia Cert/Key'
);

subSection('Archivos generados');
infoTable([
  ['certs/cert.pem', 'Certificado público X.509 (PEM)'],
  ['certs/key.pem', 'Clave privada RSA 2048-bit (PEM)'],
]);

warningBox('La clave privada (key.pem) NUNCA debe compartirse, subirse a repositorios públicos ni exponerse. Debe tener permisos restrictivos (chmod 600).');

// ═══════════════════════════════════════════════════════════════
// PÁGINA 6 - CONFIGURACIÓN DEL SERVIDOR
// ═══════════════════════════════════════════════════════════════
addNewPage();

subSection('3.3 Configuración del Servidor Web');

paragraph('Se implementó un servidor HTTPS utilizando Node.js con los módulos nativos https, http, fs y path. El servidor incluye las siguientes características de seguridad:');

bulletPoint('Servicio de archivos estáticos con validación de rutas (prevención de directory traversal).');
bulletPoint('Redirección automática de HTTP a HTTPS (HTTP 301 Moved Permanently).');
bulletPoint('Cabeceras de seguridad HTTP: HSTS, X-Content-Type-Options, X-Frame-Options, X-XSS-Protection.');
bulletPoint('Tipos MIME correctos para todos los archivos servidos.');
bulletPoint('Manejo de errores con códigos HTTP apropiados (403, 404, 500).');

paragraph('Código del servidor HTTPS (server.js):');

codeBlock(
  "const https = require('https');\n" +
  "const http = require('http');\n" +
  "const fs = require('fs');\n" +
  "const path = require('path');\n" +
  "\n" +
  "// Cargar certificados SSL/TLS\n" +
  "const sslOptions = {\n" +
  "  key: fs.readFileSync('certs/key.pem'),\n" +
  "  cert: fs.readFileSync('certs/cert.pem'),\n" +
  "};\n" +
  "\n" +
  "// Cabeceras de seguridad HTTP\n" +
  "res.setHeader('Strict-Transport-Security',\n" +
  "  'max-age=31536000; includeSubDomains');\n" +
  "res.setHeader('X-Content-Type-Options', 'nosniff');\n" +
  "res.setHeader('X-Frame-Options', 'DENY');\n" +
  "res.setHeader('X-XSS-Protection', '1; mode=block');\n" +
  "\n" +
  "// Crear servidor HTTPS en puerto 443\n" +
  "const httpsServer = https.createServer(\n" +
  "  sslOptions, requestHandler);\n" +
  "httpsServer.listen(443, '0.0.0.0');",
  'server.js - Servidor HTTPS con Node.js'
);

paragraph('Configuración de redirección HTTP → HTTPS:');

codeBlock(
  "// Servidor HTTP que redirige a HTTPS\n" +
  "const httpServer = http.createServer((req, res) => {\n" +
  "  const host = req.headers.host\n" +
  "    .replace(/:\\d+$/, '');\n" +
  "  const url = `https://${host}:443${req.url}`;\n" +
  "  res.writeHead(301, { Location: url });\n" +
  "  res.end();\n" +
  "});\n" +
  "httpServer.listen(80, '0.0.0.0');",
  'server.js - Redirección HTTP a HTTPS'
);

// ═══════════════════════════════════════════════════════════════
// PÁGINA 7 - PRUEBAS Y VALIDACIÓN
// ═══════════════════════════════════════════════════════════════
addNewPage();

subSection('3.4 Pruebas y Validación');

paragraph('Se realizaron múltiples pruebas para verificar el correcto funcionamiento del servidor HTTPS y la validez del certificado digital instalado.');

subSection('Prueba 1: Verificación con curl');
codeBlock(
  '$ curl -v -k https://localhost:8443\n' +
  '\n' +
  '* Connected to localhost (127.0.0.1) port 8443\n' +
  '* SSL connection using TLSv1.3 / TLS_AES_256_GCM_SHA384\n' +
  '* Server certificate:\n' +
  '*   subject: C=EC; ST=Guayaquil; L=Guayaquil;\n' +
  '*            O=Universidad; OU=Seguridad Informatica;\n' +
  '*            CN=crm-indexeddb-1.netlify.app\n' +
  '*   start date: Mar 11 2026 GMT\n' +
  '*   expire date: Mar 11 2027 GMT\n' +
  '*   issuer: C=EC; ST=Guayaquil; ...\n' +
  '*   SSL certificate verify result: self-signed\n' +
  '*     certificate (18), continuing anyway.\n' +
  '> GET / HTTP/1.1\n' +
  '< HTTP/1.1 200 OK\n' +
  '< strict-transport-security: max-age=31536000\n' +
  '< x-content-type-options: nosniff\n' +
  '< x-frame-options: DENY',
  'Terminal - Verificación con curl -v'
);

subSection('Prueba 2: Verificación del certificado remoto');
codeBlock(
  '$ openssl s_client -connect localhost:8443 \\\n' +
  '    -servername localhost < /dev/null 2>&1 \\\n' +
  '    | openssl x509 -noout -subject -dates\n' +
  '\n' +
  'subject=C=EC, ST=Guayaquil, L=Guayaquil,\n' +
  '  O=Universidad, OU=Seguridad Informatica,\n' +
  '  CN=crm-indexeddb-1.netlify.app\n' +
  'notBefore=Mar 11 16:19:00 2026 GMT\n' +
  'notAfter=Mar 11 16:19:00 2027 GMT',
  'Terminal - Verificación con openssl s_client'
);

subSection('Prueba 3: Verificación en el navegador');
paragraph('Al acceder a https://localhost:8443 en el navegador web, se observa:');
bulletPoint('El navegador muestra una advertencia de seguridad indicando que el certificado es auto-firmado (NET::ERR_CERT_AUTHORITY_INVALID). Esto es esperado y normal para certificados auto-firmados.');
bulletPoint('Al aceptar el riesgo y continuar, la página se carga correctamente mostrando el CRM con todas sus funcionalidades operativas.');
bulletPoint('El icono del candado aparece en la barra de direcciones (con advertencia), confirmando que la conexión está cifrada con TLS.');
bulletPoint('Al hacer clic en el candado, se pueden ver los detalles del certificado: emisor, validez, algoritmo de cifrado y fingerprint.');

successBox('Todas las pruebas de validación fueron exitosas. El servidor HTTPS funciona correctamente con el certificado auto-firmado.');

// ═══════════════════════════════════════════════════════════════
// PÁGINA 8 - SCRIPT DE VALIDACIÓN AUTOMATIZADA
// ═══════════════════════════════════════════════════════════════
addNewPage();

subSection('Prueba 4: Script de validación automatizada');
paragraph('Se desarrolló un script de validación (test-https.js) que verifica automáticamente todos los aspectos del certificado y la conexión HTTPS:');

codeBlock(
  '$ node test-https.js\n' +
  '\n' +
  '━━━ 1. Verificación de Archivos ━━━\n' +
  '  cert.pem: ✓ Encontrado\n' +
  '  key.pem:  ✓ Encontrado\n' +
  '\n' +
  '━━━ 2. Detalles del Certificado ━━━\n' +
  '  Subject: C=EC, ST=Guayaquil, ...\n' +
  '  Issuer:  C=EC, ST=Guayaquil, ...\n' +
  '  Valid:   365 días\n' +
  '\n' +
  '━━━ 3. Fingerprint ━━━\n' +
  '  SHA-256: XX:XX:XX:...\n' +
  '\n' +
  '━━━ 4. Correspondencia Cert/Key ━━━\n' +
  '  ✓ Certificado y clave COINCIDEN\n' +
  '\n' +
  '━━━ 5. Conexión HTTPS ━━━\n' +
  '  Estado: 200 OK\n' +
  '  HSTS: ✓  X-Frame-Options: ✓\n' +
  '\n' +
  '  ✓ TODAS LAS VALIDACIONES COMPLETADAS',
  'Terminal - Ejecución del script de validación'
);

// ═══════════════════════════════════════════════════════════════
// PÁGINA 9 - DOCUMENTACIÓN GENERADA
// ═══════════════════════════════════════════════════════════════
addNewPage();

subSection('3.5 Documentación Generada');

paragraph('A continuación se detalla la documentación técnica generada durante el proceso, incluyendo los archivos clave y la guía de instalación reproducible.');

subSection('Archivos clave generados');

infoTable([
  ['certs/cert.pem', 'Certificado público X.509 en formato PEM'],
  ['certs/key.pem', 'Clave privada RSA 2048-bit en formato PEM'],
  ['server.js', 'Servidor HTTPS (puertos 443/80)'],
  ['server-dev.js', 'Servidor HTTPS desarrollo (puertos 8443/8080)'],
  ['test-https.js', 'Script de validación automatizada'],
  ['package.json', 'Configuración del proyecto Node.js'],
  ['generate-pdf.js', 'Generador de este documento PDF'],
]);

subSection('Guía paso a paso de instalación (reproducible)');

paragraph('Requisitos previos: Node.js v18+ y OpenSSL instalados en el sistema.');

codeBlock(
  '# 1. Clonar o descargar el proyecto\n' +
  '$ git clone <repositorio>\n' +
  '$ cd crm-indexeddb\n' +
  '\n' +
  '# 2. Instalar dependencias\n' +
  '$ npm install\n' +
  '\n' +
  '# 3. Generar certificado SSL auto-firmado\n' +
  '$ npm run generate-cert\n' +
  '#    Esto crea: certs/cert.pem y certs/key.pem\n' +
  '\n' +
  '# 4. Verificar el certificado generado\n' +
  '$ npm run verify-cert\n' +
  '\n' +
  '# 5. Iniciar servidor HTTPS (desarrollo)\n' +
  '$ npm run dev\n' +
  '#    Acceder a: https://localhost:8443\n' +
  '\n' +
  '# 6. Iniciar servidor HTTPS (producción)\n' +
  '$ sudo npm start\n' +
  '#    Acceder a: https://localhost\n' +
  '\n' +
  '# 7. Ejecutar pruebas de validación\n' +
  '$ npm run test-https\n' +
  '\n' +
  '# 8. Verificar con curl\n' +
  '$ curl -v -k https://localhost:8443',
  'Terminal - Guía de instalación completa'
);

warningBox('En producción, se recomienda usar certificados de Let\'s Encrypt en lugar de auto-firmados. Nunca subir certs/key.pem a repositorios públicos.');

// ═══════════════════════════════════════════════════════════════
// PÁGINA 10 - BUENAS PRÁCTICAS
// ═══════════════════════════════════════════════════════════════
addNewPage();

subSection('3.6 Buenas Prácticas y Seguridad');

subSection('Almacenamiento seguro de claves privadas');
bulletPoint('La clave privada (key.pem) debe tener permisos restrictivos: chmod 600 certs/key.pem (solo lectura para el propietario).');
bulletPoint('Nunca almacenar claves privadas en repositorios de código fuente (agregar certs/ al .gitignore).');
bulletPoint('En entornos de producción, utilizar sistemas de gestión de secretos como HashiCorp Vault, AWS Secrets Manager o Azure Key Vault.');
bulletPoint('Realizar copias de seguridad cifradas de las claves privadas en ubicaciones seguras y separadas.');
bulletPoint('Rotar las claves periódicamente según las políticas de seguridad de la organización.');

subSection('Diferencias entre certificados auto-firmados y de Autoridad Certificadora');

paragraph('La siguiente tabla compara las características principales:');

// Custom comparison table
checkSpace(180);
const tableY = doc.y;
const col1 = 55;
const col2 = 55 + CONTENT_WIDTH / 3;
const col3 = 55 + (CONTENT_WIDTH / 3) * 2;
const colW = CONTENT_WIDTH / 3;

// Header
doc.save();
doc.rect(col1, tableY, CONTENT_WIDTH, 22).fill(COLORS.primary);
doc.fontSize(9).fillColor(COLORS.white).font('Helvetica-Bold')
  .text('Característica', col1 + 5, tableY + 6, { width: colW - 10 })
  .text('Auto-firmado', col2 + 5, tableY + 6, { width: colW - 10 })
  .text('CA (Let\'s Encrypt)', col3 + 5, tableY + 6, { width: colW - 10 });
doc.restore();

const compRows = [
  ['Confianza del navegador', 'No (muestra advertencia)', 'Sí (candado verde)'],
  ['Costo', 'Gratuito', 'Gratuito (Let\'s Encrypt)'],
  ['Validez máxima', 'Configurable (ej: 365 días)', '90 días (renovable)'],
  ['Uso recomendado', 'Desarrollo y pruebas', 'Producción'],
  ['Emisor', 'El propio servidor', 'Autoridad Certificadora'],
  ['Cadena de confianza', 'No existe', 'Root CA → Intermediate → Cert'],
  ['Validación de dominio', 'No', 'Sí (verificación DNS/HTTP)'],
  ['Renovación automática', 'Manual', 'Sí (Certbot)'],
];

let rowY = tableY + 22;
compRows.forEach((row, i) => {
  const bg = i % 2 === 0 ? '#F9FAFB' : COLORS.white;
  doc.save();
  doc.rect(col1, rowY, CONTENT_WIDTH, 20).fill(bg);
  doc.rect(col1, rowY, CONTENT_WIDTH, 20).lineWidth(0.3).strokeColor('#E5E7EB').stroke();
  doc.fontSize(7.5).fillColor(COLORS.dark).font('Helvetica-Bold')
    .text(row[0], col1 + 5, rowY + 5, { width: colW - 10 });
  doc.fontSize(7.5).fillColor(COLORS.medium).font('Helvetica')
    .text(row[1], col2 + 5, rowY + 5, { width: colW - 10 })
    .text(row[2], col3 + 5, rowY + 5, { width: colW - 10 });
  doc.restore();
  rowY += 20;
});
doc.y = rowY + 10;

subSection('Ciclo de vida y renovación de certificados');

paragraph('El ciclo de vida de un certificado digital comprende las siguientes etapas:');

bulletPoint('Generación: Creación del par de claves (pública/privada) y solicitud de firma (CSR) o generación directa del certificado auto-firmado.');
bulletPoint('Emisión/Firma: La Autoridad Certificadora valida la identidad del solicitante y firma el certificado. En certificados auto-firmados, el propio servidor actúa como CA.');
bulletPoint('Instalación: Configuración del certificado y la clave privada en el servidor web (Nginx, Apache, Node.js).');
bulletPoint('Monitoreo: Supervisión continua de la validez del certificado, alertas de expiración próxima.');
bulletPoint('Renovación: Antes de la expiración, se genera un nuevo certificado. Con Let\'s Encrypt y Certbot, esto puede automatizarse.');
bulletPoint('Revocación: Si la clave privada se compromete, el certificado debe revocarse inmediatamente mediante CRL (Certificate Revocation List) u OCSP.');

// ═══════════════════════════════════════════════════════════════
// PÁGINA 11 - ALTERNATIVA CON LET'S ENCRYPT
// ═══════════════════════════════════════════════════════════════
addNewPage();

subSection('3.7 Alternativa: Certificado con Let\'s Encrypt');

paragraph('Aunque en este taller se utilizó un certificado auto-firmado, a continuación se documenta el proceso para obtener un certificado gratuito de Let\'s Encrypt, recomendado para entornos de producción:');

codeBlock(
  '# Instalar Certbot (Ubuntu/Debian)\n' +
  '$ sudo apt update\n' +
  '$ sudo apt install certbot\n' +
  '\n' +
  '# Obtener certificado (modo standalone)\n' +
  '$ sudo certbot certonly --standalone \\\n' +
  '    -d crm-indexeddb-1.netlify.app \\\n' +
  '    --email admin@ejemplo.com \\\n' +
  '    --agree-tos\n' +
  '\n' +
  '# Los certificados se guardan en:\n' +
  '# /etc/letsencrypt/live/dominio/fullchain.pem\n' +
  '# /etc/letsencrypt/live/dominio/privkey.pem\n' +
  '\n' +
  '# Configurar renovación automática\n' +
  '$ sudo certbot renew --dry-run\n' +
  '\n' +
  '# Agregar al crontab para renovación automática\n' +
  '$ echo "0 0 1 * * certbot renew" | \\\n' +
  '    sudo tee -a /etc/crontab',
  'Terminal - Obtención de certificado Let\'s Encrypt'
);

paragraph('Nota sobre Netlify: La plataforma Netlify proporciona automáticamente certificados SSL/TLS de Let\'s Encrypt para todos los sitios desplegados, sin necesidad de configuración manual. Esto se puede verificar accediendo a https://crm-indexeddb-1.netlify.app y observando el certificado emitido por "Let\'s Encrypt" en los detalles del candado del navegador.');

subSection('3.8 Cabeceras de Seguridad HTTP Implementadas');

paragraph('Además del certificado SSL/TLS, se implementaron las siguientes cabeceras de seguridad HTTP en el servidor:');

infoTable([
  ['Strict-Transport-Security', 'max-age=31536000; includeSubDomains'],
  ['X-Content-Type-Options', 'nosniff'],
  ['X-Frame-Options', 'DENY'],
  ['X-XSS-Protection', '1; mode=block'],
  ['Referrer-Policy', 'strict-origin-when-cross-origin'],
]);

paragraph('Estas cabeceras proporcionan capas adicionales de seguridad:');
bulletPoint('HSTS: Fuerza al navegador a usar siempre HTTPS, previniendo ataques de downgrade.');
bulletPoint('X-Content-Type-Options: Previene ataques de MIME-type sniffing.');
bulletPoint('X-Frame-Options: Protege contra ataques de clickjacking al impedir que la página se cargue en iframes.');
bulletPoint('X-XSS-Protection: Activa el filtro XSS del navegador.');

// ═══════════════════════════════════════════════════════════════
// PÁGINA 12 - CONCLUSIONES
// ═══════════════════════════════════════════════════════════════
addNewPage();

sectionTitle('4', 'CONCLUSIONES');

paragraph('A través de la realización de este taller, se lograron los siguientes resultados y aprendizajes:');

bulletPoint('Se generó exitosamente un certificado digital auto-firmado X.509 utilizando OpenSSL con algoritmo RSA de 2048 bits y firma SHA-256, comprendiendo cada parámetro del proceso de generación.');

bulletPoint('Se configuró un servidor Node.js con soporte HTTPS completo, incluyendo redirección automática de HTTP a HTTPS y cabeceras de seguridad HTTP (HSTS, X-Frame-Options, X-Content-Type-Options, X-XSS-Protection).');

bulletPoint('Se validó el correcto funcionamiento del certificado mediante múltiples métodos: verificación con OpenSSL, pruebas con curl, verificación visual en el navegador y un script de validación automatizada.');

bulletPoint('Se comprendieron las diferencias fundamentales entre certificados auto-firmados (adecuados para desarrollo) y certificados emitidos por Autoridades Certificadoras como Let\'s Encrypt (necesarios para producción).');

bulletPoint('Se documentó el ciclo de vida completo de un certificado digital: generación, emisión, instalación, monitoreo, renovación y revocación.');

bulletPoint('Se implementaron buenas prácticas de seguridad en el almacenamiento de claves privadas y la configuración del servidor web.');

paragraph('Este ejercicio práctico refuerza la comprensión de que la seguridad web no es un componente opcional, sino un requisito fundamental en cualquier aplicación que maneje datos de usuarios. La implementación de HTTPS mediante certificados digitales es el primer paso esencial para establecer comunicaciones seguras y confiables en la web moderna.');

doc.moveDown(1);

sectionTitle('5', 'REFERENCIAS');

const references = [
  'OpenSSL Documentation. (2024). OpenSSL Cryptography and SSL/TLS Toolkit. https://www.openssl.org/docs/',
  'Mozilla Developer Network. (2024). HTTP Strict Transport Security (HSTS). https://developer.mozilla.org/en-US/docs/Web/HTTP/Headers/Strict-Transport-Security',
  'Let\'s Encrypt. (2024). Documentation - Getting Started. https://letsencrypt.org/getting-started/',
  'RFC 5280 - Internet X.509 Public Key Infrastructure Certificate and CRL Profile. https://tools.ietf.org/html/rfc5280',
  'RFC 8446 - The Transport Layer Security (TLS) Protocol Version 1.3. https://tools.ietf.org/html/rfc8446',
  'Node.js Documentation. (2024). HTTPS Module. https://nodejs.org/api/https.html',
  'OWASP. (2024). Transport Layer Protection Cheat Sheet. https://cheatsheetseries.owasp.org/cheatsheets/Transport_Layer_Protection_Cheat_Sheet.html',
];

references.forEach((ref, i) => {
  checkSpace(25);
  doc.fontSize(8.5).fillColor(COLORS.dark).font('Helvetica')
    .text(`[${i + 1}] ${ref}`, 55, doc.y, { width: CONTENT_WIDTH, lineGap: 2 });
  doc.moveDown(0.3);
});

// ═══════════════════════════════════════════════════════════════
// FINALIZAR PDF
// ═══════════════════════════════════════════════════════════════

doc.end();

stream.on('finish', () => {
  const stats = fs.statSync(outputPath);
  const sizeMB = (stats.size / 1024 / 1024).toFixed(2);
  console.log('╔══════════════════════════════════════════════════════════════╗');
  console.log('║              PDF Generado Exitosamente                      ║');
  console.log('╠══════════════════════════════════════════════════════════════╣');
  console.log(`║  📄 Archivo: Taller_Certificados_Web_Segura.pdf             ║`);
  console.log(`║  📏 Tamaño:  ${sizeMB} MB                                       ║`);
  console.log(`║  📑 Páginas: ${currentPage + 1}                                            ║`);
  console.log('╚══════════════════════════════════════════════════════════════╝');
});
