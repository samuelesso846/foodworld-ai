const { Pool } = require('pg');
require('dotenv').config();

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: process.env.NODE_ENV === 'production' ? { rejectUnauthorized: false } : false
});

const initDB = async () => {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    // ─── GÉOGRAPHIE ───────────────────────────────────────────────
    await client.query(`
      CREATE TABLE IF NOT EXISTS continents (
        id SERIAL PRIMARY KEY,
        name VARCHAR(100) NOT NULL,
        name_fr VARCHAR(100) NOT NULL,
        slug VARCHAR(100) UNIQUE NOT NULL,
        emoji VARCHAR(10),
        description TEXT,
        created_at TIMESTAMP DEFAULT NOW()
      )
    `);

    await client.query(`
      CREATE TABLE IF NOT EXISTS countries (
        id SERIAL PRIMARY KEY,
        continent_id INTEGER REFERENCES continents(id) ON DELETE CASCADE,
        name VARCHAR(150) NOT NULL,
        name_fr VARCHAR(150) NOT NULL,
        slug VARCHAR(150) UNIQUE NOT NULL,
        flag_emoji VARCHAR(10),
        description TEXT,
        created_at TIMESTAMP DEFAULT NOW()
      )
    `);

    await client.query(`
      CREATE TABLE IF NOT EXISTS regions (
        id SERIAL PRIMARY KEY,
        country_id INTEGER REFERENCES countries(id) ON DELETE CASCADE,
        name VARCHAR(200) NOT NULL,
        slug VARCHAR(200) NOT NULL,
        type VARCHAR(50) DEFAULT 'region',
        description TEXT,
        created_at TIMESTAMP DEFAULT NOW(),
        UNIQUE(country_id, slug)
      )
    `);

    // ─── PLATS ────────────────────────────────────────────────────
    await client.query(`
      CREATE TABLE IF NOT EXISTS dishes (
        id SERIAL PRIMARY KEY,
        region_id INTEGER REFERENCES regions(id) ON DELETE CASCADE,
        country_id INTEGER REFERENCES countries(id),
        continent_id INTEGER REFERENCES continents(id),
        name VARCHAR(200) NOT NULL,
        name_local VARCHAR(200),
        slug VARCHAR(200) NOT NULL,
        description TEXT,
        history TEXT,
        ingredients TEXT[],
        allergens TEXT[],
        calories_per_portion INTEGER,
        prep_time_minutes INTEGER,
        meal_type VARCHAR(50),
        diet_tags TEXT[],
        image_url TEXT,
        ai_generated BOOLEAN DEFAULT FALSE,
        views_count INTEGER DEFAULT 0,
        created_at TIMESTAMP DEFAULT NOW(),
        updated_at TIMESTAMP DEFAULT NOW(),
        UNIQUE(region_id, slug)
      )
    `);

    await client.query(`
      CREATE INDEX IF NOT EXISTS idx_dishes_country ON dishes(country_id);
      CREATE INDEX IF NOT EXISTS idx_dishes_continent ON dishes(continent_id);
    `);

    // ─── UTILISATEURS ─────────────────────────────────────────────
    await client.query(`
      CREATE TABLE IF NOT EXISTS users (
        id SERIAL PRIMARY KEY,
        email VARCHAR(255) UNIQUE NOT NULL,
        password_hash VARCHAR(255),
        name VARCHAR(150),
        plan VARCHAR(20) DEFAULT 'free',
        searches_today INTEGER DEFAULT 0,
        searches_reset_at DATE DEFAULT CURRENT_DATE,
        stripe_customer_id VARCHAR(255),
        subscription_id VARCHAR(255),
        subscription_end DATE,
        created_at TIMESTAMP DEFAULT NOW()
      )
    `);

    await client.query(`
      CREATE TABLE IF NOT EXISTS user_favorites (
        id SERIAL PRIMARY KEY,
        user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
        dish_id INTEGER REFERENCES dishes(id) ON DELETE CASCADE,
        created_at TIMESTAMP DEFAULT NOW(),
        UNIQUE(user_id, dish_id)
      )
    `);

    // ─── ANALYTICS ────────────────────────────────────────────────
    await client.query(`
      CREATE TABLE IF NOT EXISTS dish_views (
        id SERIAL PRIMARY KEY,
        dish_id INTEGER REFERENCES dishes(id) ON DELETE CASCADE,
        user_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
        ip VARCHAR(45),
        viewed_at TIMESTAMP DEFAULT NOW()
      )
    `);

    await client.query(`
      CREATE TABLE IF NOT EXISTS search_logs (
        id SERIAL PRIMARY KEY,
        query VARCHAR(500),
        user_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
        results_count INTEGER,
        searched_at TIMESTAMP DEFAULT NOW()
      )
    `);

    await client.query('COMMIT');
    console.log('✅ Base de données initialisée avec succès');
  } catch (err) {
    await client.query('ROLLBACK');
    console.error('❌ Erreur init DB:', err);
    throw err;
  } finally {
    client.release();
  }
};

module.exports = { pool, initDB };
