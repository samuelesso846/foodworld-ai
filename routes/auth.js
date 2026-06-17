const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const { pool } = require('../db/init');

// ─── INSCRIPTION ───────────────────────────────────────────────
router.get('/register', (req, res) => {
  if (req.session.userId) return res.redirect('/explore');
  res.render('pages/auth/register', { title: 'Créer un compte', error: null });
});

router.post('/register', async (req, res) => {
  const { name, email, password } = req.body;
  if (!name || !email || !password) {
    return res.render('pages/auth/register', { title: 'Créer un compte', error: 'Tous les champs sont requis' });
  }

  try {
    const existing = await pool.query(`SELECT id FROM users WHERE email = $1`, [email]);
    if (existing.rows.length) {
      return res.render('pages/auth/register', { title: 'Créer un compte', error: 'Email déjà utilisé' });
    }

    const hash = await bcrypt.hash(password, 12);
    const { rows } = await pool.query(
      `INSERT INTO users (name, email, password_hash) VALUES ($1, $2, $3) RETURNING id`,
      [name, email, hash]
    );

    req.session.userId = rows[0].id;
    res.redirect('/explore?welcome=1');
  } catch (err) {
    console.error(err);
    res.render('pages/auth/register', { title: 'Créer un compte', error: 'Erreur serveur' });
  }
});

// ─── CONNEXION ─────────────────────────────────────────────────
router.get('/login', (req, res) => {
  if (req.session.userId) return res.redirect('/explore');
  res.render('pages/auth/login', { title: 'Connexion', error: null });
});

router.post('/login', async (req, res) => {
  const { email, password } = req.body;
  try {
    const { rows } = await pool.query(`SELECT * FROM users WHERE email = $1`, [email]);
    if (!rows.length || !(await bcrypt.compare(password, rows[0].password_hash))) {
      return res.render('pages/auth/login', { title: 'Connexion', error: 'Email ou mot de passe incorrect' });
    }

    req.session.userId = rows[0].id;
    const redirect = req.query.redirect || '/explore';
    res.redirect(redirect);
  } catch (err) {
    console.error(err);
    res.render('pages/auth/login', { title: 'Connexion', error: 'Erreur serveur' });
  }
});

// ─── DÉCONNEXION ───────────────────────────────────────────────
router.get('/logout', (req, res) => {
  req.session.destroy(() => res.redirect('/'));
});

module.exports = router;
