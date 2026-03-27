require('dotenv').config();

const express  = require('express');
const path     = require('path');
const session  = require('express-session');
const nodemailer = require('nodemailer');
const { pool, init } = require('./db');

const app  = express();
const PORT = process.env.PORT || 3000;

// configuración de nodemailer
const mailer = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

async function enviarEmails(cita) {
  if (!process.env.EMAIL_USER || process.env.EMAIL_USER === 'tu_correo@gmail.com') return;

  const emailConsultorio = {
    from: `"Dental Sonrisa Web" <${process.env.EMAIL_USER}>`,
    to: process.env.EMAIL_DESTINO || process.env.EMAIL_USER,
    subject: `Nueva cita: ${cita.nombre} — ${cita.servicio}`,
    html: `
      <div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto">
        <div style="background:linear-gradient(135deg,#0f2d5e,#0eb5b5);padding:24px;border-radius:8px 8px 0 0">
          <h1 style="color:white;margin:0;font-size:22px">Nueva cita agendada</h1>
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
          <p style="margin-top:20px;font-size:12px;color:#9ca3af">Recibida el ${new Date().toLocaleString('es-MX')}</p>
        </div>
      </div>
    `,
  };

  const emailPaciente = {
    from: `"Dental Sonrisa" <${process.env.EMAIL_USER}>`,
    to: cita.email,
    subject: '¡Tu cita ha sido recibida! — Dental Sonrisa',
    html: `
      <div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto">
        <div style="background:linear-gradient(135deg,#0f2d5e,#0eb5b5);padding:24px;border-radius:8px 8px 0 0">
          <h1 style="color:white;margin:0;font-size:22px">¡Solicitud recibida, ${cita.nombre}!</h1>
        </div>
        <div style="background:#f9fafb;padding:24px;border:1px solid #e5e7eb;border-top:none;border-radius:0 0 8px 8px">
          <p style="color:#374151">Recibimos tu solicitud. Te contactaremos en menos de <strong>24 horas</strong> para confirmar.</p>
          <div style="background:white;border:1px solid #e5e7eb;border-radius:8px;padding:16px;margin:16px 0">
            <p style="margin:0 0 8px;font-weight:bold;color:#0f2d5e">Resumen:</p>
            <p style="margin:4px 0;color:#374151">Servicio: <strong>${cita.servicio}</strong></p>
            <p style="margin:4px 0;color:#374151">Fecha preferida: <strong>${cita.fecha}</strong></p>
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

function requireAuth(req, res, next) {
  if (req.session && req.session.admin) return next();
  res.redirect('/admin/login');
}

app.use(express.static(path.join(__dirname, 'public')));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(session({
  secret: process.env.SESSION_SECRET || 'dental-sonrisa-dev-secret',
  resave: false,
  saveUninitialized: false,
  cookie: { maxAge: 1000 * 60 * 60 * 4 },
}));

// POST /agendar
app.post('/agendar', async (req, res) => {
  const { nombre, email, telefono, servicio, fecha, mensaje } = req.body;

  if (!nombre || !email || !telefono || !servicio || !fecha) {
    return res.status(400).json({ success: false, mensaje: 'Faltan campos obligatorios.' });
  }

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    return res.status(400).json({ success: false, mensaje: 'El email no es válido.' });
  }

  const { rows } = await pool.query(
    `INSERT INTO citas (nombre, email, telefono, servicio, fecha, mensaje)
     VALUES ($1, $2, $3, $4, $5, $6) RETURNING *`,
    [nombre.trim(), email.trim().toLowerCase(), telefono.trim(), servicio, fecha, mensaje?.trim() || '']
  );

  const cita = rows[0];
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

// GET /admin
app.get('/admin', requireAuth, (req, res) => {
  res.sendFile(path.join(__dirname, 'views', 'admin.html'));
});

// GET /admin/api/citas
app.get('/admin/api/citas', requireAuth, async (req, res) => {
  const { rows: citas } = await pool.query('SELECT * FROM citas ORDER BY creado_en DESC');
  const hoy = new Date().toISOString().split('T')[0];
  const citasHoy = citas.filter(c => c.fecha === hoy).length;

  const porServicio = citas.reduce((acc, c) => {
    acc[c.servicio] = (acc[c.servicio] || 0) + 1;
    return acc;
  }, {});

  res.json({ citas, total: citas.length, hoy: citasHoy, porServicio });
});

// DELETE /admin/api/citas/:id
app.delete('/admin/api/citas/:id', requireAuth, async (req, res) => {
  await pool.query('DELETE FROM citas WHERE id = $1', [req.params.id]);
  res.json({ success: true });
});

app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// arranque — primero crea la tabla si no existe, luego levanta el servidor
init()
  .then(() => {
    app.listen(PORT, () => {
      console.log(`servidor -> http://localhost:${PORT}`);
      console.log(`admin    -> http://localhost:${PORT}/admin`);
    });
  })
  .catch(err => {
    console.error('Error al conectar con la base de datos:', err.message);
    process.exit(1);
  });
