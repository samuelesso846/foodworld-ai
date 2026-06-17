const express = require('express');
const router = express.Router();
const { pool } = require('../db/init');
const { checkSearchLimit } = require('../middleware/auth');

// ─── PAGE D'ACCUEIL EXPLORE ────────────────────────────────────
router.get('/', async (req, res) => {
  try {
    const { rows: continents } = await pool.query(
      `SELECT c.*, COUNT(co.id) as country_count
       FROM continents c
       LEFT JOIN countries co ON co.continent_id = c.id
       GROUP BY c.id ORDER BY c.name_fr`
    );

    const { rows: popularDishes } = await pool.query(
      `SELECT d.*, co.name_fr as country_name, co.flag_emoji, cont.name_fr as continent_name
       FROM dishes d
       JOIN countries co ON co.id = d.country_id
       JOIN continents cont ON cont.id = d.continent_id
       ORDER BY d.views_count DESC LIMIT 6`
    );

    res.render('pages/explore', { continents, popularDishes, title: 'Explorer le monde' });
  } catch (err) {
    console.error(err);
    res.status(500).render('pages/error', { message: 'Erreur serveur' });
  }
});

// ─── CONTINENT → liste des pays ───────────────────────────────
router.get('/:continentSlug', async (req, res) => {
  try {
    const { rows: continent } = await pool.query(
      `SELECT * FROM continents WHERE slug = $1`, [req.params.continentSlug]
    );
    if (!continent.length) return res.status(404).render('pages/404');

    const { rows: countries } = await pool.query(
      `SELECT co.*, COUNT(DISTINCT r.id) as region_count, COUNT(DISTINCT d.id) as dish_count
       FROM countries co
       LEFT JOIN regions r ON r.country_id = co.id
       LEFT JOIN dishes d ON d.country_id = co.id
       WHERE co.continent_id = $1
       GROUP BY co.id ORDER BY co.name_fr`,
      [continent[0].id]
    );

    res.render('pages/continent', { continent: continent[0], countries, title: continent[0].name_fr });
  } catch (err) {
    console.error(err);
    res.status(500).render('pages/error', { message: 'Erreur serveur' });
  }
});

// ─── PAYS → liste des régions/ethnies ─────────────────────────
router.get('/:continentSlug/:countrySlug', async (req, res) => {
  try {
    const { rows: country } = await pool.query(
      `SELECT co.*, cont.name_fr as continent_name, cont.slug as continent_slug
       FROM countries co
       JOIN continents cont ON cont.id = co.continent_id
       WHERE co.slug = $1 AND cont.slug = $2`,
      [req.params.countrySlug, req.params.continentSlug]
    );
    if (!country.length) return res.status(404).render('pages/404');

    const { rows: regions } = await pool.query(
      `SELECT r.*, COUNT(d.id) as dish_count
       FROM regions r
       LEFT JOIN dishes d ON d.region_id = r.id
       WHERE r.country_id = $1
       GROUP BY r.id ORDER BY r.name`,
      [country[0].id]
    );

    res.render('pages/country', { country: country[0], regions, title: country[0].name_fr });
  } catch (err) {
    console.error(err);
    res.status(500).render('pages/error', { message: 'Erreur serveur' });
  }
});

// ─── RÉGION → liste des plats ─────────────────────────────────
router.get('/:continentSlug/:countrySlug/:regionSlug', async (req, res) => {
  try {
    const { rows: region } = await pool.query(
      `SELECT r.*, co.name_fr as country_name, co.slug as country_slug, co.flag_emoji,
              cont.name_fr as continent_name, cont.slug as continent_slug
       FROM regions r
       JOIN countries co ON co.id = r.country_id
       JOIN continents cont ON cont.id = co.continent_id
       WHERE r.slug = $1 AND co.slug = $2 AND cont.slug = $3`,
      [req.params.regionSlug, req.params.countrySlug, req.params.continentSlug]
    );
    if (!region.length) return res.status(404).render('pages/404');

    const { rows: dishes } = await pool.query(
      `SELECT * FROM dishes WHERE region_id = $1 ORDER BY views_count DESC`,
      [region[0].id]
    );

    res.render('pages/region', { region: region[0], dishes, title: region[0].name });
  } catch (err) {
    console.error(err);
    res.status(500).render('pages/error', { message: 'Erreur serveur' });
  }
});

// ─── PLAT → fiche détaillée ───────────────────────────────────
router.get('/:continentSlug/:countrySlug/:regionSlug/:dishSlug', async (req, res) => {
  try {
    const { rows: dish } = await pool.query(
      `SELECT d.*, r.name as region_name, r.slug as region_slug, r.type as region_type,
              co.name_fr as country_name, co.slug as country_slug, co.flag_emoji,
              cont.name_fr as continent_name, cont.slug as continent_slug
       FROM dishes d
       JOIN regions r ON r.id = d.region_id
       JOIN countries co ON co.id = d.country_id
       JOIN continents cont ON cont.id = d.continent_id
       WHERE d.slug = $1 AND r.slug = $2 AND co.slug = $3 AND cont.slug = $4`,
      [req.params.dishSlug, req.params.regionSlug, req.params.countrySlug, req.params.continentSlug]
    );
    if (!dish.length) return res.status(404).render('pages/404');

    // Incrémenter les vues
    await pool.query(`UPDATE dishes SET views_count = views_count + 1 WHERE id = $1`, [dish[0].id]);

    // Plats similaires (même pays)
    const { rows: similar } = await pool.query(
      `SELECT d.*, co.flag_emoji FROM dishes d
       JOIN countries co ON co.id = d.country_id
       WHERE d.country_id = $1 AND d.id != $2 LIMIT 4`,
      [dish[0].country_id, dish[0].id]
    );

    res.render('pages/dish', { dish: dish[0], similar, title: dish[0].name });
  } catch (err) {
    console.error(err);
    res.status(500).render('pages/error', { message: 'Erreur serveur' });
  }
});

module.exports = router;
