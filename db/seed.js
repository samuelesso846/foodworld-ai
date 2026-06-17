const { pool } = require('./init');

const seedData = async () => {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    // ─── CONTINENTS ───────────────────────────────────────────────
    const continents = [
      { name: 'Africa', name_fr: 'Afrique', slug: 'afrique', emoji: '🌍' },
      { name: 'Europe', name_fr: 'Europe', slug: 'europe', emoji: '🌍' },
      { name: 'Asia', name_fr: 'Asie', slug: 'asie', emoji: '🌏' },
      { name: 'Americas', name_fr: 'Amériques', slug: 'ameriques', emoji: '🌎' },
      { name: 'Oceania', name_fr: 'Océanie', slug: 'oceanie', emoji: '🌏' },
    ];

    for (const c of continents) {
      await client.query(
        `INSERT INTO continents (name, name_fr, slug, emoji)
         VALUES ($1, $2, $3, $4) ON CONFLICT (slug) DO NOTHING`,
        [c.name, c.name_fr, c.slug, c.emoji]
      );
    }

    // ─── PAYS (échantillon représentatif) ─────────────────────────
    const afriqueId = (await client.query(`SELECT id FROM continents WHERE slug='afrique'`)).rows[0].id;
    const europeId  = (await client.query(`SELECT id FROM continents WHERE slug='europe'`)).rows[0].id;
    const asieId    = (await client.query(`SELECT id FROM continents WHERE slug='asie'`)).rows[0].id;
    const ameriquesId = (await client.query(`SELECT id FROM continents WHERE slug='ameriques'`)).rows[0].id;

    const countries = [
      // Afrique
      { continent_id: afriqueId, name: 'Togo', name_fr: 'Togo', slug: 'togo', flag: '🇹🇬' },
      { continent_id: afriqueId, name: 'Senegal', name_fr: 'Sénégal', slug: 'senegal', flag: '🇸🇳' },
      { continent_id: afriqueId, name: 'Ivory Coast', name_fr: "Côte d'Ivoire", slug: 'cote-divoire', flag: '🇨🇮' },
      { continent_id: afriqueId, name: 'Nigeria', name_fr: 'Nigeria', slug: 'nigeria', flag: '🇳🇬' },
      { continent_id: afriqueId, name: 'Cameroon', name_fr: 'Cameroun', slug: 'cameroun', flag: '🇨🇲' },
      { continent_id: afriqueId, name: 'Morocco', name_fr: 'Maroc', slug: 'maroc', flag: '🇲🇦' },
      { continent_id: afriqueId, name: 'Ethiopia', name_fr: 'Éthiopie', slug: 'ethiopie', flag: '🇪🇹' },
      { continent_id: afriqueId, name: 'Ghana', name_fr: 'Ghana', slug: 'ghana', flag: '🇬🇭' },
      { continent_id: afriqueId, name: 'Madagascar', name_fr: 'Madagascar', slug: 'madagascar', flag: '🇲🇬' },
      { continent_id: afriqueId, name: 'DRC', name_fr: 'RD Congo', slug: 'rd-congo', flag: '🇨🇩' },
      // Europe
      { continent_id: europeId, name: 'France', name_fr: 'France', slug: 'france', flag: '🇫🇷' },
      { continent_id: europeId, name: 'Italy', name_fr: 'Italie', slug: 'italie', flag: '🇮🇹' },
      { continent_id: europeId, name: 'Spain', name_fr: 'Espagne', slug: 'espagne', flag: '🇪🇸' },
      { continent_id: europeId, name: 'Portugal', name_fr: 'Portugal', slug: 'portugal', flag: '🇵🇹' },
      { continent_id: europeId, name: 'Greece', name_fr: 'Grèce', slug: 'grece', flag: '🇬🇷' },
      // Asie
      { continent_id: asieId, name: 'Japan', name_fr: 'Japon', slug: 'japon', flag: '🇯🇵' },
      { continent_id: asieId, name: 'China', name_fr: 'Chine', slug: 'chine', flag: '🇨🇳' },
      { continent_id: asieId, name: 'India', name_fr: 'Inde', slug: 'inde', flag: '🇮🇳' },
      { continent_id: asieId, name: 'Thailand', name_fr: 'Thaïlande', slug: 'thailande', flag: '🇹🇭' },
      { continent_id: asieId, name: 'Lebanon', name_fr: 'Liban', slug: 'liban', flag: '🇱🇧' },
      // Amériques
      { continent_id: ameriquesId, name: 'Mexico', name_fr: 'Mexique', slug: 'mexique', flag: '🇲🇽' },
      { continent_id: ameriquesId, name: 'Brazil', name_fr: 'Brésil', slug: 'bresil', flag: '🇧🇷' },
      { continent_id: ameriquesId, name: 'Peru', name_fr: 'Pérou', slug: 'perou', flag: '🇵🇪' },
      { continent_id: ameriquesId, name: 'Colombia', name_fr: 'Colombie', slug: 'colombie', flag: '🇨🇴' },
      { continent_id: ameriquesId, name: 'USA', name_fr: 'États-Unis', slug: 'etats-unis', flag: '🇺🇸' },
    ];

    for (const c of countries) {
      await client.query(
        `INSERT INTO countries (continent_id, name, name_fr, slug, flag_emoji)
         VALUES ($1,$2,$3,$4,$5) ON CONFLICT (slug) DO NOTHING`,
        [c.continent_id, c.name, c.name_fr, c.slug, c.flag]
      );
    }

    // ─── RÉGIONS / ETHNIES (Togo exemple complet) ─────────────────
    const togoId = (await client.query(`SELECT id FROM countries WHERE slug='togo'`)).rows[0].id;
    const senegalId = (await client.query(`SELECT id FROM countries WHERE slug='senegal'`)).rows[0].id;
    const franceId = (await client.query(`SELECT id FROM countries WHERE slug='france'`)).rows[0].id;
    const japonId = (await client.query(`SELECT id FROM countries WHERE slug='japon'`)).rows[0].id;
    const mexiqueId = (await client.query(`SELECT id FROM countries WHERE slug='mexique'`)).rows[0].id;

    const regions = [
      // Togo - Ethnies
      { country_id: togoId, name: 'Peuple Éwé', slug: 'ewe', type: 'ethnie' },
      { country_id: togoId, name: 'Peuple Kabiyè', slug: 'kabiye', type: 'ethnie' },
      { country_id: togoId, name: 'Peuple Tem (Kotokoli)', slug: 'tem-kotokoli', type: 'ethnie' },
      { country_id: togoId, name: 'Peuple Mina', slug: 'mina', type: 'ethnie' },
      { country_id: togoId, name: 'Peuple Gourma', slug: 'gourma', type: 'ethnie' },
      { country_id: togoId, name: 'Peuple Akposso', slug: 'akposso', type: 'ethnie' },
      // Sénégal
      { country_id: senegalId, name: 'Peuple Wolof', slug: 'wolof', type: 'ethnie' },
      { country_id: senegalId, name: 'Peuple Diola', slug: 'diola', type: 'ethnie' },
      { country_id: senegalId, name: 'Peuple Sérère', slug: 'serere', type: 'ethnie' },
      { country_id: senegalId, name: 'Peuple Pulaar', slug: 'pulaar', type: 'ethnie' },
      // France
      { country_id: franceId, name: 'Alsace', slug: 'alsace', type: 'region' },
      { country_id: franceId, name: 'Bretagne', slug: 'bretagne', type: 'region' },
      { country_id: franceId, name: 'Provence', slug: 'provence', type: 'region' },
      { country_id: franceId, name: 'Normandie', slug: 'normandie', type: 'region' },
      { country_id: franceId, name: 'Île-de-France', slug: 'ile-de-france', type: 'region' },
      // Japon
      { country_id: japonId, name: 'Tokyo / Kanto', slug: 'tokyo-kanto', type: 'region' },
      { country_id: japonId, name: 'Osaka / Kansai', slug: 'osaka-kansai', type: 'region' },
      { country_id: japonId, name: 'Hokkaido', slug: 'hokkaido', type: 'region' },
      // Mexique
      { country_id: mexiqueId, name: 'Oaxaca', slug: 'oaxaca', type: 'region' },
      { country_id: mexiqueId, name: 'Yucatan', slug: 'yucatan', type: 'region' },
      { country_id: mexiqueId, name: 'Mexico City', slug: 'mexico-city', type: 'region' },
    ];

    for (const r of regions) {
      await client.query(
        `INSERT INTO regions (country_id, name, slug, type)
         VALUES ($1,$2,$3,$4) ON CONFLICT (country_id, slug) DO NOTHING`,
        [r.country_id, r.name, r.slug, r.type]
      );
    }

    // ─── PLATS (données initiales) ────────────────────────────────
    const eweId    = (await client.query(`SELECT id FROM regions WHERE slug='ewe'`)).rows[0].id;
    const kabiyeId = (await client.query(`SELECT id FROM regions WHERE slug='kabiye'`)).rows[0].id;
    const wolofId  = (await client.query(`SELECT id FROM regions WHERE slug='wolof'`)).rows[0].id;
    const alsaceId = (await client.query(`SELECT id FROM regions WHERE slug='alsace'`)).rows[0].id;
    const osakaId  = (await client.query(`SELECT id FROM regions WHERE slug='osaka-kansai'`)).rows[0].id;

    const dishes = [
      {
        region_id: eweId, country_id: togoId, continent_id: afriqueId,
        name: 'Akoumé', name_local: 'Akoumé',
        slug: 'akoume',
        description: "Pâte de maïs fermenté, plat de base du peuple Éwé au Togo. Servi avec une sauce gombo ou une sauce d'arachide.",
        history: "L'Akoumé est le plat traditionnel le plus important chez les Éwé. Il accompagne toutes les cérémonies culturelles et familiales.",
        ingredients: ['Maïs fermenté', 'Eau', 'Sel', 'Sauce gombo', 'Huile de palme', 'Poisson fumé'],
        allergens: ['Poisson'],
        calories_per_portion: 380,
        prep_time_minutes: 60,
        meal_type: 'plat_principal',
        diet_tags: ['sans-gluten', 'sans-lactose'],
      },
      {
        region_id: eweId, country_id: togoId, continent_id: afriqueId,
        name: 'Gboma Dessi', name_local: 'Gboma Dessi',
        slug: 'gboma-dessi',
        description: "Sauce aux épinards locaux (gboma) avec poisson ou viande, servie sur du riz ou de l'akoumé.",
        history: "Plat féminin par excellence chez les Éwé, préparé lors des grandes occasions et des funérailles.",
        ingredients: ['Épinards locaux (gboma)', 'Poisson fumé', 'Crevettes', 'Huile de palme', 'Oignon', 'Piment', 'Sel'],
        allergens: ['Poisson', 'Crustacés'],
        calories_per_portion: 320,
        prep_time_minutes: 45,
        meal_type: 'plat_principal',
        diet_tags: ['sans-gluten', 'sans-lactose'],
      },
      {
        region_id: kabiyeId, country_id: togoId, continent_id: afriqueId,
        name: 'Tchoukoutou', name_local: 'Tchoukoutou',
        slug: 'tchoukoutou',
        description: "Bière de sorgho traditionnelle des Kabiyè, brassée par les femmes. Boisson sociale et cérémonielle.",
        history: "Le Tchoukoutou est au cœur de la culture Kabiyè. Sa préparation est un art transmis de mère en fille depuis des générations.",
        ingredients: ['Sorgho', 'Eau', 'Levure naturelle'],
        allergens: ['Gluten'],
        calories_per_portion: 150,
        prep_time_minutes: 4320,
        meal_type: 'boisson',
        diet_tags: ['vegan', 'végétarien'],
      },
      {
        region_id: wolofId, country_id: senegalId, continent_id: afriqueId,
        name: 'Thiéboudienne', name_local: 'Ceebu Jën',
        slug: 'thieboudienne',
        description: "Le plat national du Sénégal. Riz au poisson avec légumes, reconnu au patrimoine immatériel de l'UNESCO.",
        history: "Né à Saint-Louis au XIXe siècle, le Thiéboudienne a été inscrit à l'UNESCO en 2021.",
        ingredients: ['Riz brisé', 'Poisson (thiof)', 'Tomates', 'Oignons', 'Carottes', 'Manioc', 'Aubergines', 'Huile végétale', 'Concentré de tomate', 'Piment'],
        allergens: ['Poisson'],
        calories_per_portion: 650,
        prep_time_minutes: 90,
        meal_type: 'plat_principal',
        diet_tags: ['sans-lactose'],
      },
      {
        region_id: alsaceId, country_id: franceId, continent_id: europeId,
        name: 'Choucroute Garnie', name_local: 'Sürkrüt',
        slug: 'choucroute-garnie',
        description: "Chou fermenté accompagné de charcuteries et pommes de terre. Spécialité emblématique d'Alsace.",
        history: "Héritée de la cuisine germanique, la choucroute alsacienne est devenue l'un des plats régionaux les plus célèbres de France.",
        ingredients: ['Chou fermenté', 'Lard fumé', 'Saucisses de Strasbourg', 'Pommes de terre', 'Baies de genévrier', 'Vin blanc d\'Alsace'],
        allergens: ['Porc', 'Alcool'],
        calories_per_portion: 720,
        prep_time_minutes: 120,
        meal_type: 'plat_principal',
        diet_tags: ['sans-gluten'],
      },
      {
        region_id: osakaId, country_id: japonId, continent_id: asieId,
        name: 'Takoyaki', name_local: 'たこ焼き',
        slug: 'takoyaki',
        description: "Boulettes de pâte garnies de pieuvre, spécialité de rue emblématique d'Osaka.",
        history: "Inventé à Osaka en 1935 par Tomekichi Endo. Symbole de la street food japonaise et de la culture Kansai.",
        ingredients: ['Farine', 'Œufs', 'Dashi', 'Pieuvre', 'Oignons verts', 'Gingembre mariné', 'Sauce takoyaki', 'Mayonnaise', 'Bonite séchée'],
        allergens: ['Gluten', 'Œufs', 'Poisson', 'Crustacés', 'Soja'],
        calories_per_portion: 280,
        prep_time_minutes: 25,
        meal_type: 'street_food',
        diet_tags: [],
      },
    ];

    for (const d of dishes) {
      await client.query(
        `INSERT INTO dishes (region_id, country_id, continent_id, name, name_local, slug, description, history, ingredients, allergens, calories_per_portion, prep_time_minutes, meal_type, diet_tags)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14)
         ON CONFLICT (region_id, slug) DO NOTHING`,
        [d.region_id, d.country_id, d.continent_id, d.name, d.name_local, d.slug, d.description, d.history, d.ingredients, d.allergens, d.calories_per_portion, d.prep_time_minutes, d.meal_type, d.diet_tags]
      );
    }

    await client.query('COMMIT');
    console.log('✅ Données initiales insérées avec succès');
  } catch (err) {
    await client.query('ROLLBACK');
    console.error('❌ Erreur seed:', err);
  } finally {
    client.release();
    process.exit(0);
  }
};

seedData();
