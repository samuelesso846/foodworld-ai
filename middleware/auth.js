const { pool } = require('../db/init');

// Vérifie si l'utilisateur est connecté
const requireAuth = (req, res, next) => {
  if (!req.session.userId) {
    return res.redirect('/auth/login?redirect=' + encodeURIComponent(req.originalUrl));
  }
  next();
};

// Vérifie la limite de recherches (freemium)
const checkSearchLimit = async (req, res, next) => {
  try {
    const ip = req.headers['x-forwarded-for'] || req.socket.remoteAddress;

    if (req.session.userId) {
      const { rows } = await pool.query(
        `SELECT plan, searches_today, searches_reset_at FROM users WHERE id = $1`,
        [req.session.userId]
      );
      if (!rows.length) return next();

      const user = rows[0];

      // Reset quotidien
      const today = new Date().toISOString().split('T')[0];
      if (user.searches_reset_at !== today) {
        await pool.query(
          `UPDATE users SET searches_today = 0, searches_reset_at = $1 WHERE id = $2`,
          [today, req.session.userId]
        );
        user.searches_today = 0;
      }

      // Limite : free = 5/jour, premium = illimité
      if (user.plan === 'free' && user.searches_today >= 5) {
        return res.status(429).json({
          error: 'limit_reached',
          message: 'Limite atteinte. Passez en Premium pour des recherches illimitées.',
          upgrade_url: '/pricing'
        });
      }

      // Incrémenter
      await pool.query(
        `UPDATE users SET searches_today = searches_today + 1 WHERE id = $1`,
        [req.session.userId]
      );
    }

    next();
  } catch (err) {
    console.error('Erreur checkSearchLimit:', err);
    next();
  }
};

// Injecte les infos user dans toutes les vues
const injectUser = async (req, res, next) => {
  if (req.session.userId) {
    try {
      const { rows } = await pool.query(
        `SELECT id, name, email, plan, searches_today FROM users WHERE id = $1`,
        [req.session.userId]
      );
      res.locals.user = rows[0] || null;
    } catch {
      res.locals.user = null;
    }
  } else {
    res.locals.user = null;
  }
  next();
};

module.exports = { requireAuth, checkSearchLimit, injectUser };
