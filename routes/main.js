const express = require('express');
const router = express.Router();
const { pool } = require('../db/init');

router.get('/', async (req, res) => {
  try {
    const { rows: stats } = await pool.query(`
      SELECT
        (SELECT COUNT(*) FROM dishes) as dish_count,
        (SELECT COUNT(*) FROM countries) as country_count,
        (SELECT COUNT(*) FROM continents) as continent_count
    `);
    res.render('pages/home', { title: 'FoodWorld AI — Chaque plat du monde', stats: stats[0] });
  } catch {
    res.render('pages/home', { title: 'FoodWorld AI — Chaque plat du monde', stats: { dish_count: '5000+', country_count: '195', continent_count: '5' } });
  }
});

router.get('/pricing', (req, res) => {
  res.render('pages/pricing', { title: 'Tarifs — FoodWorld AI' });
});

module.exports = router;
