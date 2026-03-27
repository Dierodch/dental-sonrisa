require('dotenv').config();

const express = require('express');
const path = require('path');
const fs = require('fs');
const session = require('express-session');
const nodemailer = require('nodemailer');

const app = express();
const PORT = process.env.PORT || 3000;
const DB_PATH = path.join(__dirname, 'citas.json');

// helpers para la base de datos JSON
function leerCitas() {
  if (!fs.existsSync(DB_PATH)) return [];
  try {
    return JSON.parse(fs.readFileSync(DB_PATH, 'utf-8'));
  } catch {
    return [];
  }
}

function guardarCitas(citas) {
  fs.writeFileSync(DB_PATH, JSON.stringify(citas, null, 2));
}

// configuración de nodemailer
const mailer = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

async function enviarEmails(cita) {
  if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS) return;

  // email al consultorio
  const emailConsultorio = {
    from: `"Dental Sonrisa Web" <${process.env.EMAIL_USER}>`,
    to: process.env.EMAIL_DESTINO || process.env.EMAIL_USER,
    subject: `Nueva cita: ${cita.nombre} — ${cita.servicio}`,
    html: `
      <div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto">
        <div style="background:linear-gradient(135deg,#0f2d5e,#0eb5b5);padding:24px;border-radius:8px 8px 0 0">
          <h1 style="color:white;margin:0;font-size:22px">🦷 Nueva cita agendada</h1>
        </div>
        <div style="background:#f9fafb;padding:24px;border:1px solid #e5e7eb;border-top:none;border-radius:0 0 8px 8px">
          <table style="width:100%;border-collapse:collapse">
            <tr><td style="padding:8px 0;color:#6b7280;width:140px">Paciente</td><td style="padding:8px 0;font-weight:bold;color:#111827">${cita.nombre}</td></tr>
            <tr><td style="padding:8px 0;color:#6b7280">Email</td><td style="padding:8px 0;color:#111827">${cita.email}</td></tr>
            <tr><td style="padding:8px 0;color:#6b7280">Teléfono</td><td style="padding:8px 0;color:#111827">${cita.telefono}</td></tr>
            <tr><td style="padding:8px 0;color:#6b7280">Servicio</td><td style="padding:8px 0;color:#111827">${cita.servicio}</td></tr>
            <tr><td style="padding:8px 0;color:#6b7280">Fecha solicitada</td><td style="padding:8px 0;color:#111827">${cita.fecha}</td></tr>
            ${cita.mensaje ? `<tr><td style="padding:8px 0;color:#6b7280;vertical-align:top">Comentarios</td><td style="padding:8px 0;color:#111827">${cita.mensaje}</td></tr>` : ''}
          </table>
          <p style="margin-top:20px;font-size:12px;color:#9ca3af">Solicitud recibida el ${new Date().toLocaleString('es-MX')}</p>
        </div>
      </div>
    `,
  };

  // email de confirmación al paciente
  const emailPaciente = {
    from: `"Dental Sonrisa" <${process.env.EMAIL_USER}>`,
    to: cita.email,
    subject: '¡Tu cita ha sido recibida! — Dental Sonrisa',
    html: `
      <div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto">
        <div style="background:linear-gradient(135deg,#0f2d5e,#0eb5b5);padding:24px;border-radius:8px 8px 0 0">
          <h1 style="color:white;margin:0;font-size:22px">🦷 ¡Solicitud recibida, ${cita.nombre}!</h1>
        </div>
        <div style="background:#f9fafb;padding:24px;border:1px solid #e5e7eb;border-top:none;border-radius:0 0 8px 8px">
          <p style="color:#374151">Hemos recibido tu solicitud de cita. Te contactaremos en menos de <strong>24 horas</strong> para confirmar.</p>
          <div style="background:white;border:1px solid #e5e7eb;border-radius:8px;padding:16px;margin:16px 0">
            <p style="margin:0 0 8px;font-weight:bold;color:#0f2d5e">Resumen de tu solicitud:</p>
            <p style="margin:4px 0;color:#374151">📋 Servicio: <strong>${cita.servicio}</strong></p>
            <p style="margin:4px 0;color:#374151">📅 Fecha preferida: <strong>${cita.fecha}</strong></p>
          </div>
          <p style="color:#374151">¿Tienes dudas? Llámanos al <strong>+52 (55) 5678-9012</strong></p>
          <p style="margin-top:20px;font-size:12px;color:#9ca3af">Av. Insurgentes Sur 1216, Col. Del Valle, CDMX</p>
        </div>
      </div>
    `,
  };

  await mailer.sendMail(emailConsultorio);
  await mailer.sendMail(emailPaciente);
}

// middleware de autenticación para admin
function requireAuth(req, res, next) {
  if (req.session && req.session.admin) return next();
  res.redirect('/admin/login');
}

// middleware general
app.use(express.static(path.join(__dirname, 'public')));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(session({
  secret: process.env.SESSION_SECRET || 'dental-sonrisa-dev-secret',
  resave: false,
  saveUninitialized: false,
  cookie: { maxAge: 1000 * 60 * 60 * 4 }, // 4 horas
}));

// POST /agendar — guarda cita y envía emails
app.post('/agendar', async (req, res) => {
  const { nombre, email, telefono, servicio, fecha, mensaje } = req.body;

  // validación backend
  if (!nombre || !email || !telefono || !servicio || !fecha) {
    return res.status(400).json({ success: false, mensaje: 'Faltan campos obligatorios.' });
  }

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    return res.status(400).json({ success: false, mensaje: 'El email no es válido.' });
  }

  const cita = {
    id: Date.now(),
    nombre: nombre.trim(),
    email: email.trim().toLowerCase(),
    telefono: telefono.trim(),
    servicio,
    fecha,
    mensaje: mensaje ? mensaje.trim() : '',
    creadoEn: new Date().toISOString(),
  };

  const citas = leerCitas();
  citas.unshift(cita);
  guardarCitas(citas);

  // emails en background — no bloquea la respuesta
  enviarEmails(cita).catch(err => console.log('Email error:', err.message));

  console.log(`cita guardada -> ${cita.nombre} | ${cita.servicio} | ${cita.fecha}`);
  res.json({ success: true, mensaje: '¡Cita agendada! Revisa tu correo, te contactaremos pronto.' });
});

// GET /admin/login
app.get('/admin/login', (req, res) => {
  if (req.session.admin) return res.redirect('/admin');
  res.sendFile(path.join(__dirname, 'views', 'login.html'));
});

// POST /admin/login
app.post('/admin/login', (req, res) => {
  const { password } = req.body;
  if (password === process.env.ADMIN_PASSWORD) {
    req.session.admin = true;
    res.redirect('/admin');
  } else {
    res.redirect('/admin/login?error=1');
  }
});

// GET /admin/logout
app.get('/admin/logout', (req, res) => {
  req.session.destroy();
  res.redirect('/admin/login');
});

// GET /admin — dashboard (protegido)
app.get('/admin', requireAuth, (req, res) => {
  res.sendFile(path.join(__dirname, 'views', 'admin.html'));
});

// GET /admin/api/citas — devuelve JSON con las citas (protegido)
app.get('/admin/api/citas', requireAuth, (req, res) => {
  const citas = leerCitas();
  const hoy = new Date().toISOString().split('T')[0];
  const citasHoy = citas.filter(c => c.fecha === hoy).length;

  // agrupar por servicio para stats
  const porServicio = citas.reduce((acc, c) => {
    acc[c.servicio] = (acc[c.servicio] || 0) + 1;
    return acc;
  }, {});

  res.json({ citas, total: citas.length, hoy: citasHoy, porServicio });
});

// DELETE /admin/api/citas/:id — elimina una cita (protegido)
app.delete('/admin/api/citas/:id', requireAuth, (req, res) => {
  const id = Number(req.params.id);
  const citas = leerCitas().filter(c => c.id !== id);
  guardarCitas(citas);
  res.json({ success: true });
});

// fallback al index
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.listen(PORT, () => {
  console.log(`servidor    -> http://localhost:${PORT}`);
  console.log(`admin       -> http://localhost:${PORT}/admin`);
});
