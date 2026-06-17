require('dotenv').config();
const express = require('express');
const session = require('express-session');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const path = require('path');
const { initDB } = require('./db/init');
const { injectUser } = require('./middleware/auth');

const app = express();
const PORT = process.env.PORT || 3000;

// ─── SÉCURITÉ ─────────────────────────────────────────────────
app.use(helmet({ contentSecurityPolicy: false }));
app.use(rateLimit({ windowMs: 15 * 60 * 1000, max: 200 }));

// ─── MIDDLEWARES ──────────────────────────────────────────────
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public')));

// ─── SESSIONS ─────────────────────────────────────────────────
app.use(session({
  secret: process.env.SESSION_SECRET || 'foodworld_dev_secret',
  resave: false,
  saveUninitialized: false,
  cookie: {
    secure: process.env.NODE_ENV === 'production',
    maxAge: 7 * 24 * 60 * 60 * 1000 // 7 jours
  }
}));

// ─── MOTEUR DE VUES ───────────────────────────────────────────
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// ─── INJECTION GLOBALE ────────────────────────────────────────
app.use(injectUser);
app.use((req, res, next) => {
  res.locals.appName = 'FoodWorld AI';
  res.locals.currentPath = req.path;
  next();
});

// ─── ROUTES ───────────────────────────────────────────────────
app.use('/', require('./routes/main'));
app.use('/explore', require('./routes/explore'));
app.use('/search', require('./routes/search'));
app.use('/auth', require('./routes/auth'));

// 404
app.use((req, res) => {
  res.status(404).render('pages/404', { title: 'Page introuvable' });
});

// Erreur globale
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).render('pages/error', { message: 'Erreur interne', title: 'Erreur' });
});

// ─── DÉMARRAGE ────────────────────────────────────────────────
const start = async () => {
  await initDB();
  app.listen(PORT, () => {
    console.log(`\n🌍 FoodWorld AI lancé sur http://localhost:${PORT}`);
    console.log(`📦 Mode : ${process.env.NODE_ENV || 'development'}\n`);
  });
};

start();
