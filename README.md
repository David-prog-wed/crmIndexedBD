# CRM - IndexedDB con Certificados Digitales SSL/TLS

## 🔒 Taller: Implementación de Certificados Digitales en una Aplicación Web

### Descripción
Aplicación CRM (Customer Relationship Management) con almacenamiento en IndexedDB, configurada con servidor HTTPS mediante certificados digitales auto-firmados.

**URL de producción:** https://crm-indexeddb-1.netlify.app

---

### 📋 Requisitos Previos
- **Node.js** v18 o superior
- **OpenSSL** (incluido en la mayoría de sistemas Linux/macOS)
- **npm** (incluido con Node.js)

---

### 🚀 Instalación Rápida

```bash
# 1. Clonar el repositorio
git clone <url-del-repositorio>
cd crm-indexeddb

# 2. Instalar dependencias
npm install

# 3. Generar certificado SSL auto-firmado
npm run generate-cert

# 4. Iniciar servidor HTTPS (desarrollo - puerto 8443)
npm run dev

# 5. Abrir en el navegador
# https://localhost:8443
```

---

### 📜 Scripts Disponibles

| Comando | Descripción |
|---------|-------------|
| `npm run dev` | Inicia servidor HTTPS en puerto 8443 (no requiere sudo) |
| `npm start` | Inicia servidor HTTPS en puerto 443 (requiere sudo) |
| `npm run generate-cert` | Genera certificado SSL auto-firmado |
| `npm run verify-cert` | Muestra detalles del certificado |
| `npm run test-https` | Ejecuta validación completa del certificado |
| `npm run generate-pdf` | Genera el documento PDF del taller |

---

### 📁 Estructura del Proyecto

```
crm-indexeddb/
├── index.html              # Página principal - Listado de clientes
├── nuevo-cliente.html      # Formulario nuevo cliente
├── editar-cliente.html     # Formulario editar cliente
├── server.js               # Servidor HTTPS (producción, puerto 443)
├── server-dev.js           # Servidor HTTPS (desarrollo, puerto 8443)
├── test-https.js           # Script de validación del certificado
├── generate-pdf.js         # Generador del documento PDF
├── package.json            # Configuración del proyecto
├── .gitignore              # Archivos excluidos de git
├── README.md               # Este archivo
├── css/
│   └── tailwind.min.css    # Framework CSS
├── js/
│   ├── app.js              # Lógica principal y CRUD
│   ├── nuevocliente.js     # Lógica de nuevo cliente
│   ├── editarcliente.js    # Lógica de editar cliente
│   └── funciones.js        # Funciones compartidas
└── certs/
    ├── cert.pem            # Certificado público X.509
    └── key.pem             # Clave privada RSA (⚠️ NO compartir)
```

---

### 🔐 Seguridad

- La clave privada (`certs/key.pem`) está excluida del repositorio via `.gitignore`
- El servidor implementa cabeceras de seguridad HTTP: HSTS, X-Frame-Options, X-Content-Type-Options, X-XSS-Protection
- Redirección automática de HTTP a HTTPS

---

### 📄 Documento del Taller

Para generar el PDF del taller:
```bash
npm run generate-pdf
```
Esto genera `Taller_Certificados_Web_Segura.pdf` con toda la documentación técnica.
