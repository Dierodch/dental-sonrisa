# 🦷 Dental Sonrisa — Landing Page

Landing page profesional para consultorio dental ficticio ubicado en CDMX, con sistema de agendado de citas, notificaciones por email y panel de administración.

---

## 🚀 Demo

> Puedes ver el proyecto en vivo en: **[enlace a tu deploy]**

---

## 📸 Screenshots

| Landing | Formulario | Panel Admin |
|---------|-----------|-------------|
| ![hero](https://via.placeholder.com/300x180?text=Hero+Section) | ![form](https://via.placeholder.com/300x180?text=Formulario) | ![admin](https://via.placeholder.com/300x180?text=Admin+Dashboard) |

---

## ✨ Funcionalidades

- **Landing page completa** con 6 secciones: Hero, Servicios, Por qué elegirnos, Testimonios, Formulario de contacto y Footer
- **Formulario de citas** con validación en frontend y backend
- **Persistencia de datos** — las citas se guardan en un archivo `citas.json`
- **Notificaciones por email** — al agendar, se envía automáticamente:
  - Un email al consultorio con los datos de la cita
  - Un email de confirmación al paciente
- **Panel de administración** protegido con contraseña:
  - Estadísticas: total de citas, citas del día, servicio más solicitado
  - Tabla con todas las citas, búsqueda en tiempo real y filtro por servicio
  - Eliminación de citas con modal de confirmación
- **100% responsive** — mobile first con Tailwind CSS
- **Animaciones al hacer scroll** con IntersectionObserver
- Botón flotante de WhatsApp

---

## 🛠️ Stack tecnológico

| Tecnología | Uso |
|-----------|-----|
| **Node.js** | Entorno de ejecución |
| **Express** | Servidor web y rutas API |
| **Nodemailer** | Envío de emails con Gmail |
| **express-session** | Autenticación del panel admin |
| **dotenv** | Variables de entorno |
| **Tailwind CSS** (CDN) | Estilos y utilidades |
| **Flowbite** (CDN) | Componentes UI (navbar, cards, forms, alerts) |
| **Vanilla JS** | Lógica del frontend |

---

## 📁 Estructura del proyecto

```
landing-dental/
├── public/
│   └── index.html        # Landing page principal
├── views/
│   ├── login.html        # Login del panel admin
│   └── admin.html        # Dashboard de administración
├── server.js             # Servidor Express + API
├── citas.json            # Base de datos (generado automáticamente)
├── .env                  # Variables de entorno (no subir a git)
├── .env.example          # Plantilla de variables de entorno
├── .gitignore
└── package.json
```

---

## ⚙️ Instalación y uso local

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

Edita el archivo `.env` con tus datos:

```env
PORT=3000
ADMIN_PASSWORD=tu_contraseña_segura
SESSION_SECRET=cualquier-cadena-larga-aleatoria

EMAIL_USER=tu_correo@gmail.com
EMAIL_PASS=xxxx-xxxx-xxxx-xxxx
EMAIL_DESTINO=correo_del_consultorio@gmail.com
```

> **Nota sobre EMAIL_PASS:** No es tu contraseña de Gmail. Debes generar una **Contraseña de Aplicación**:
> Google Account → Seguridad → Verificación en 2 pasos → Contraseñas de aplicaciones

### 4. Inicia el servidor

```bash
# Producción
npm start

# Desarrollo (recarga automática)
npm run dev
```

### 5. Abre en el navegador

| URL | Descripción |
|-----|-------------|
| `http://localhost:3000` | Landing page |
| `http://localhost:3000/admin` | Panel de administración |

---

## 🔐 Panel de administración

1. Ve a `http://localhost:3000/admin`
2. Ingresa la contraseña definida en `ADMIN_PASSWORD` de tu `.env`
3. La sesión dura 4 horas

Desde el panel puedes:
- Ver todas las citas recibidas
- Buscar por nombre, email o servicio
- Filtrar por tipo de servicio
- Eliminar citas

---

## 🌐 Deploy en Railway (gratis)

1. Crea una cuenta en [railway.app](https://railway.app)
2. Conecta tu repositorio de GitHub
3. Railway detecta automáticamente que es un proyecto Node.js
4. En la sección **Variables**, agrega todas las variables de tu `.env`
5. Railway genera una URL pública automáticamente

---

## 📄 Variables de entorno

| Variable | Requerida | Descripción |
|----------|-----------|-------------|
| `PORT` | No | Puerto del servidor (default: 3000) |
| `ADMIN_PASSWORD` | Sí | Contraseña del panel admin |
| `SESSION_SECRET` | Sí | Secreto para firmar las sesiones |
| `EMAIL_USER` | No | Correo Gmail para enviar notificaciones |
| `EMAIL_PASS` | No | Contraseña de aplicación de Gmail |
| `EMAIL_DESTINO` | No | Correo del consultorio que recibe las citas |

> Si no configuras las variables de email, el sistema funciona igual pero sin enviar correos.

---

## 📝 Licencia

MIT — libre para uso personal y comercial.
