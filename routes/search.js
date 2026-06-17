const express = require('express');
const router = express.Router();
const { pool } = require('../db/init');
const { checkSearchLimit } = require('../middleware/auth');
const Groq = require('groq-sdk');

const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });

// ─── RECHERCHE GLOBALE ─────────────────────────────────────────
router.get('/', checkSearchLimit, async (req, res) => {
  const query = (req.query.q || '').trim();
  if (!query) return res.redirect('/explore');

  try {
    // Recherche en base de données d'abord
    const { rows: dbResults } = await pool.query(
      `SELECT d.*, co.name_fr as country_name, co.flag_emoji, cont.name_fr as continent_name,
              r.name as region_name, cont.slug as continent_slug, co.slug as country_slug, r.slug as region_slug
       FROM dishes d
       JOIN regions r ON r.id = d.region_id
       JOIN countries co ON co.id = d.country_id
       JOIN continents cont ON cont.id = d.continent_id
       WHERE d.name ILIKE $1 OR d.name_local ILIKE $1 OR $1 = ANY(d.ingredients)
       OR d.description ILIKE $1
       ORDER BY d.views_count DESC LIMIT 20`,
      [`%${query}%`]
    );

    // Log la recherche
    await pool.query(
      `INSERT INTO search_logs (query, user_id, results_count) VALUES ($1, $2, $3)`,
      [query, req.session.userId || null, dbResults.length]
    );

    res.render('pages/search', {
      query,
      results: dbResults,
      title: `Recherche : ${query}`
    });
  } catch (err) {
    console.error(err);
    res.status(500).render('pages/error', { message: 'Erreur de recherche' });
  }
});

// ─── ANALYSE IA D'UN PLAT (appelée en AJAX) ───────────────────
router.post('/ai-analyze', checkSearchLimit, async (req, res) => {
  const { dishName, country } = req.body;
  if (!dishName) return res.status(400).json({ error: 'Nom du plat requis' });

  try {
    const prompt = `Tu es un expert culinaire mondial. Analyse ce plat de façon précise et structurée.

Plat : ${dishName}
Pays/Région : ${country || 'non précisé'}

Réponds UNIQUEMENT en JSON valide avec cette structure exacte :
{
  "name": "nom officiel du plat",
  "name_local": "nom dans la langue locale",
  "description": "description en 2-3 phrases",
  "history": "histoire et origine culturelle en 2-3 phrases",
  "ingredients": ["ingrédient 1", "ingrédient 2", ...],
  "allergens": ["allergène 1", ...],
  "calories_per_portion": nombre,
  "prep_time_minutes": nombre,
  "meal_type": "petit_dejeuner|plat_principal|dessert|street_food|boisson|snack",
  "diet_tags": ["vegan", "végétarien", "sans-gluten", "sans-lactose", "halal", "casher"],
  "fun_fact": "anecdote intéressante sur ce plat",
  "similar_dishes": ["plat similaire 1", "plat similaire 2"]
}`;

    const completion = await groq.chat.completions.create({
      messages: [{ role: 'user', content: prompt }],
      model: 'mixtral-8x7b-32768',
      temperature: 0.3,
      max_tokens: 1000,
    });

    const raw = completion.choices[0]?.message?.content || '{}';
    const clean = raw.replace(/```json|```/g, '').trim();
    const data = JSON.parse(clean);

    res.json({ success: true, data });
  } catch (err) {
    console.error('Erreur IA:', err);
    res.status(500).json({ error: 'Erreur analyse IA' });
  }
});

module.exports = router;
