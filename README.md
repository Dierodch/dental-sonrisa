# Dental Sonrisa — Landing Page

Landing page profesional para consultorio dental ficticio en CDMX con sistema de agendado de citas, notificaciones por email y panel de administración.

**Demo en vivo:** [dental-sonrisa-production.up.railway.app](https://dental-sonrisa-production.up.railway.app)

---

## Stack tecnológico

| Tecnología | Uso |
|-----------|-----|
| **Node.js** | Entorno de ejecución |
| **Express** | Servidor web y API REST |
| **PostgreSQL** | Base de datos relacional |
| **Nodemailer** | Envío de emails con Gmail |
| **express-session** | Autenticación del panel admin |
| **Tailwind CSS** (CDN) | Estilos y utilidades |
| **Flowbite** (CDN) | Componentes UI |
| **Vanilla JS** | Lógica del frontend |

---

## Funcionalidades

- Landing page con Hero, Servicios, Testimonios y Formulario de contacto
- Formulario de citas con validación en frontend y backend
- Citas guardadas en **PostgreSQL** (persisten entre reinicios del servidor)
- Emails automáticos al agendar: uno al consultorio y uno de confirmación al paciente
- Panel de administración protegido con contraseña:
  - Estadísticas en tiempo real (total, citas del día, servicio más solicitado)
  - Tabla con búsqueda y filtro por servicio
  - Eliminación de citas con confirmación
- 100% responsive con Tailwind CSS

---

## Estructura del proyecto

```
landing-dental/
├── public/
│   └── index.html        # Landing page
├── views/
│   ├── login.html        # Login del admin
│   └── admin.html        # Dashboard
├── db.js                 # Conexión PostgreSQL y migración
├── server.js             # Servidor Express + rutas API
├── .env                  # Variables de entorno (no incluido en git)
├── .env.example          # Plantilla de variables
├── railway.json          # Configuración de deploy
└── package.json
```

---

## Instalación local

### 1. Clona el repositorio

```bash
git clone https://github.com/tu-usuario/dental-sonrisa.git
cd dental-sonrisa
```

### 2. Instala las dependencias

```bash
npm install
```

### 3. Configura las variables de entorno

```bash
cp .env.example .env
```

Edita el `.env`:

```env
PORT=3000
DATABASE_URL=postgresql://usuario:password@localhost:5432/dental_sonrisa
ADMIN_PASSWORD=tu_contraseña
SESSION_SECRET=cualquier-cadena-larga-aleatoria
```

### 4. Crea la base de datos local

Necesitas PostgreSQL instalado. La tabla se crea automáticamente al iniciar el servidor.

```bash
psql -U postgres -c "CREATE DATABASE dental_sonrisa;"
```

### 5. Inicia el servidor

```bash
npm start        # producción
npm run dev      # desarrollo con recarga automática
```

---

## Deploy en Railway

Railway es la forma más sencilla de desplegar este proyecto con base de datos incluida.

### 1. Crea el proyecto

1. Entra a [railway.app](https://railway.app) y crea una cuenta
2. New Project → **Deploy from GitHub repo**
3. Selecciona el repositorio `dental-sonrisa`

### 2. Agrega PostgreSQL

1. En tu proyecto de Railway: **New** → **Database** → **PostgreSQL**
2. Railway crea la base de datos y agrega `DATABASE_URL` automáticamente a tus variables

### 3. Configura las variables de entorno

En Railway → pestaña **Variables**, agrega:

| Variable | Valor |
|----------|-------|
| `ADMIN_PASSWORD` | contraseña segura |
| `SESSION_SECRET` | cadena larga aleatoria |

Las variables `DATABASE_URL` y `PORT` las genera Railway solo.

### 4. Listo

Railway genera una URL pública automáticamente. Puedes verla en **Settings → Domains**.

---

## Variables de entorno

| Variable | Requerida | Descripción |
|----------|-----------|-------------|
| `DATABASE_URL` | Sí | URL de conexión a PostgreSQL |
| `ADMIN_PASSWORD` | Sí | Contraseña del panel admin |
| `SESSION_SECRET` | Sí | Secreto para firmar las sesiones |
| `PORT` | No | Puerto del servidor (default: 3000) |
| `EMAIL_USER` | No | Correo Gmail para notificaciones |
| `EMAIL_PASS` | No | Contraseña de aplicación de Gmail |
| `EMAIL_DESTINO` | No | Correo del consultorio que recibe las citas |

> Si no configuras las variables de email el sistema funciona igual, solo sin envío de correos.

---

## Panel de administración

- URL: `/admin`
- Contraseña: definida en `ADMIN_PASSWORD`
- Sesión de 4 horas

---

## Licencia

MIT
