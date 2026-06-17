// Ce fichier génère toutes les vues restantes via un script Node
// Exécuter : node db/generate-views.js

const fs = require('fs');
const path = require('path');

const views = {
  'pages/continent.ejs': `<%
const content = \`
<div class="breadcrumb">
  <a href="/">Accueil</a> <span class="breadcrumb-sep">›</span>
  <a href="/explore">Explorer</a> <span class="breadcrumb-sep">›</span>
  <span>\${continent.name_fr}</span>
</div>
<div class="section">
  <h1 class="section-title">\${continent.emoji || '🌍'} \${continent.name_fr}</h1>
  <p class="section-sub">Sélectionnez un pays pour découvrir ses spécialités culinaires</p>
  <div class="countries-grid">
    \${countries.map(c => \`
      <a href="/explore/\${continent.slug}/\${c.slug}" class="country-card">
        <div class="country-flag">\${c.flag_emoji || '🏳️'}</div>
        <div class="country-name">\${c.name_fr}</div>
        <div class="country-count">\${c.dish_count} plat(s)</div>
      </a>
    \`).join('')}
  </div>
</div>
\`;
%>
<%- include('../partials/layout', { body: content, title, user, query: '' }) %>`,

  'pages/country.ejs': `<%
const content = \`
<div class="breadcrumb">
  <a href="/">Accueil</a> <span class="breadcrumb-sep">›</span>
  <a href="/explore">Explorer</a> <span class="breadcrumb-sep">›</span>
  <a href="/explore/\${country.continent_slug}">\${country.continent_name}</a> <span class="breadcrumb-sep">›</span>
  <span>\${country.name_fr}</span>
</div>
<div class="section">
  <h1 class="section-title">\${country.flag_emoji} \${country.name_fr}</h1>
  <p class="section-sub">Choisissez une région ou ethnie pour explorer ses plats traditionnels</p>
  \${regions.length === 0 ? '<p style="text-align:center;color:var(--text-light);padding:3rem">Aucune région enregistrée pour ce pays pour le moment.</p>' : \`
  <div class="regions-grid">
    \${regions.map(r => \`
      <a href="/explore/\${country.continent_slug}/\${country.slug}/\${r.slug}" class="region-card">
        <div class="region-type">\${r.type === 'ethnie' ? '👥 Ethnie' : '📍 Région'}</div>
        <div class="region-name">\${r.name}</div>
        <div class="region-count">\${r.dish_count} plat(s)</div>
      </a>
    \`).join('')}
  </div>
  \`}
</div>
\`;
%>
<%- include('../partials/layout', { body: content, title, user, query: '' }) %>`,

  'pages/region.ejs': `<%
const content = \`
<div class="breadcrumb">
  <a href="/">Accueil</a> <span class="breadcrumb-sep">›</span>
  <a href="/explore">Explorer</a> <span class="breadcrumb-sep">›</span>
  <a href="/explore/\${region.continent_slug}">\${region.continent_name}</a> <span class="breadcrumb-sep">›</span>
  <a href="/explore/\${region.continent_slug}/\${region.country_slug}">\${region.flag_emoji} \${region.country_name}</a> <span class="breadcrumb-sep">›</span>
  <span>\${region.name}</span>
</div>
<div class="section">
  <h1 class="section-title">\${region.name}</h1>
  <p class="section-sub">\${region.type === 'ethnie' ? 'Cuisine traditionnelle de ce peuple' : 'Spécialités culinaires de cette région'}</p>
  \${dishes.length === 0 ? \`
    <div style="text-align:center;padding:4rem;color:var(--text-light)">
      <div style="font-size:3rem;margin-bottom:1rem">🍽️</div>
      <p>Aucun plat enregistré pour le moment.</p>
      <p style="margin-top:0.5rem;font-size:0.85rem">Notre base de données s'enrichit continuellement.</p>
    </div>
  \` : \`
  <div class="dishes-grid">
    \${dishes.map(d => \`
      <a href="/explore/\${region.continent_slug}/\${region.country_slug}/\${region.slug}/\${d.slug}" class="dish-card">
        <div class="dish-card-img">🍽️</div>
        <div class="dish-card-body">
          <div class="dish-card-meta">
            \${d.meal_type ? \`<span class="tag tag-green">\${d.meal_type.replace('_',' ')}</span>\` : ''}
            \${(d.diet_tags||[]).slice(0,1).map(t => \`<span class="tag tag-gold">\${t}</span>\`).join('')}
          </div>
          <h3>\${d.name}</h3>
          <p>\${d.description || ''}</p>
        </div>
        <div class="dish-card-footer">
          <span class="dish-calories"><strong>\${d.calories_per_portion || '?'}</strong> kcal</span>
          <span class="btn-dish">Voir →</span>
        </div>
      </a>
    \`).join('')}
  </div>
  \`}
</div>
\`;
%>
<%- include('../partials/layout', { body: content, title, user, query: '' }) %>`,

  'pages/dish.ejs': `<%
const content = \`
<div class="breadcrumb">
  <a href="/explore">Explorer</a> <span class="breadcrumb-sep">›</span>
  <a href="/explore/\${dish.continent_slug}">\${dish.continent_name}</a> <span class="breadcrumb-sep">›</span>
  <a href="/explore/\${dish.continent_slug}/\${dish.country_slug}">\${dish.flag_emoji} \${dish.country_name}</a> <span class="breadcrumb-sep">›</span>
  <a href="/explore/\${dish.continent_slug}/\${dish.country_slug}/\${dish.region_slug}">\${dish.region_name}</a> <span class="breadcrumb-sep">›</span>
  <span>\${dish.name}</span>
</div>

<div class="dish-detail">
  <div class="dish-header">
    <div class="dish-header-flag">\${dish.flag_emoji} \${dish.country_name} · \${dish.region_name}</div>
    <h1>\${dish.name}</h1>
    \${dish.name_local && dish.name_local !== dish.name ? \`<div class="dish-header-local">"\${dish.name_local}"</div>\` : ''}
    <p class="dish-header-desc">\${dish.description || ''}</p>
  </div>

  <div class="dish-info-grid">
    <div class="info-card"><div class="info-icon">🔥</div><div class="info-value">\${dish.calories_per_portion || '?'}</div><div class="info-label">Calories</div></div>
    <div class="info-card"><div class="info-icon">⏱️</div><div class="info-value">\${dish.prep_time_minutes || '?'}</div><div class="info-label">Minutes</div></div>
    <div class="info-card"><div class="info-icon">🍽️</div><div class="info-value">\${(dish.meal_type || '?').replace('_',' ')}</div><div class="info-label">Type</div></div>
    <div class="info-card"><div class="info-icon">👁️</div><div class="info-value">\${dish.views_count}</div><div class="info-label">Vues</div></div>
  </div>

  \${dish.ingredients && dish.ingredients.length ? \`
  <div class="dish-section">
    <h2>🥕 Ingrédients</h2>
    <ul class="ingredients-list">
      \${dish.ingredients.map(i => \`<li>\${i}</li>\`).join('')}
    </ul>
  </div>\` : ''}

  \${dish.allergens && dish.allergens.length ? \`
  <div class="dish-section">
    <h2>⚠️ Allergènes</h2>
    <ul class="allergens-list">
      \${dish.allergens.map(a => \`<li class="allergen-tag">\${a}</li>\`).join('')}
    </ul>
  </div>\` : ''}

  \${dish.history ? \`
  <div class="dish-section">
    <h2>📖 Histoire & Culture</h2>
    <p style="line-height:1.8;color:var(--text-mid)">\${dish.history}</p>
  </div>\` : ''}

  \${dish.diet_tags && dish.diet_tags.length ? \`
  <div class="dish-section">
    <h2>✅ Convient pour</h2>
    <div style="display:flex;flex-wrap:wrap;gap:0.6rem">
      \${dish.diet_tags.map(t => \`<span class="tag tag-green">\${t}</span>\`).join('')}
    </div>
  </div>\` : ''}

  \${similar.length ? \`
  <div class="dish-section">
    <h2>🍽️ Plats similaires</h2>
    <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(200px,1fr));gap:1rem;margin-top:1rem">
      \${similar.map(s => \`
        <a href="/explore/\${dish.continent_slug}/\${dish.country_slug}/\${dish.region_slug}/\${s.slug}" style="background:var(--cream);border-radius:var(--radius);padding:1rem;display:block;transition:all 0.2s">
          <div style="font-size:1.5rem;margin-bottom:0.4rem">🍽️</div>
          <div style="font-weight:600;font-size:0.9rem">\${s.name}</div>
          <div style="font-size:0.78rem;color:var(--text-light);margin-top:0.2rem">\${s.calories_per_portion || '?'} kcal</div>
        </a>
      \`).join('')}
    </div>
  </div>\` : ''}
</div>
\`;
%>
<%- include('../partials/layout', { body: content, title, user, query: '' }) %>`,

  'pages/search.ejs': `<%
const content = \`
<div class="search-header">
  <h1>Résultats pour "\${query}"</h1>
</div>
<div class="search-results">
  <p class="search-count">\${results.length} résultat(s) trouvé(s)</p>
  \${results.length === 0 ? \`
    <div style="text-align:center;padding:4rem;color:var(--text-light)">
      <div style="font-size:3rem;margin-bottom:1rem">🔍</div>
      <h2 style="margin-bottom:0.5rem">Aucun résultat</h2>
      <p>Essayez un autre terme ou <a href="/explore" style="color:var(--green-mid)">explorez par continent</a>.</p>
    </div>
  \` : \`
  <div class="dishes-grid">
    \${results.map(d => \`
      <a href="/explore/\${d.continent_slug}/\${d.country_slug}/\${d.region_slug}/\${d.slug}" class="dish-card">
        <div class="dish-card-img">🍽️</div>
        <div class="dish-card-body">
          <div class="dish-card-meta">
            <span class="tag tag-green">\${d.flag_emoji} \${d.country_name}</span>
            \${d.meal_type ? \`<span class="tag tag-gray">\${d.meal_type.replace('_',' ')}</span>\` : ''}
          </div>
          <h3>\${d.name}</h3>
          <p>\${d.description || ''}</p>
        </div>
        <div class="dish-card-footer">
          <span class="dish-calories"><strong>\${d.calories_per_portion || '?'}</strong> kcal</span>
          <span class="btn-dish">Voir →</span>
        </div>
      </a>
    \`).join('')}
  </div>
  \`}
</div>
\`;
%>
<%- include('../partials/layout', { body: content, title, user, query }) %>`,

  'pages/pricing.ejs': `<%
const content = \`
<div style="text-align:center;background:var(--green-deep);padding:3rem 2rem;color:var(--cream)">
  <h1 style="color:var(--cream)">Tarifs simples et transparents</h1>
  <p style="color:rgba(248,244,236,0.7);margin-top:0.5rem">Commencez gratuitement, évoluez quand vous êtes prêt</p>
</div>
<div class="pricing-grid">
  <div class="pricing-card">
    <div class="pricing-plan">Gratuit</div>
    <div class="pricing-price">0€<span>/mois</span></div>
    <ul class="pricing-features">
      <li>5 recherches par jour</li>
      <li>Navigation complète</li>
      <li>Fiches basiques des plats</li>
      <li>Accès mobile (PWA)</li>
    </ul>
    <a href="/auth/register" class="btn btn-outline btn-full">Commencer gratuitement</a>
  </div>
  <div class="pricing-card featured">
    <div class="pricing-badge">⭐ Populaire</div>
    <div class="pricing-plan">Premium</div>
    <div class="pricing-price">3.99€<span>/mois</span></div>
    <ul class="pricing-features">
      <li>Recherches illimitées</li>
      <li>Analyse IA complète</li>
      <li>Historique des plats vus</li>
      <li>Plats favoris sauvegardés</li>
      <li>Comparateur nutritionnel</li>
      <li>Sans publicité</li>
    </ul>
    <a href="/auth/register" class="btn btn-gold btn-full">Essayer Premium</a>
  </div>
  <div class="pricing-card">
    <div class="pricing-plan">API Business</div>
    <div class="pricing-price">49€<span>/mois</span></div>
    <ul class="pricing-features">
      <li>Accès API complet</li>
      <li>10 000 requêtes/mois</li>
      <li>Données structurées JSON</li>
      <li>Support prioritaire</li>
      <li>Intégration restaurant/app</li>
    </ul>
    <a href="mailto:contact@foodworldai.com" class="btn btn-primary btn-full">Nous contacter</a>
  </div>
</div>
\`;
%>
<%- include('../partials/layout', { body: content, title, user, query: '' }) %>`,

  'pages/404.ejs': `<%
const content = \`
<div style="text-align:center;padding:8rem 2rem">
  <div style="font-size:5rem;margin-bottom:1rem">🍽️</div>
  <h1>Page introuvable</h1>
  <p style="color:var(--text-light);margin:1rem 0 2rem">Ce plat n'est pas dans notre carte...</p>
  <a href="/" class="btn btn-primary">Retour à l'accueil</a>
</div>
\`;
%>
<%- include('../partials/layout', { body: content, title: 'Page introuvable', user, query: '' }) %>`,

  'pages/error.ejs': `<%
const content = \`
<div style="text-align:center;padding:8rem 2rem">
  <div style="font-size:5rem;margin-bottom:1rem">⚠️</div>
  <h1>Erreur</h1>
  <p style="color:var(--text-light);margin:1rem 0 2rem">\${message || 'Une erreur est survenue.'}</p>
  <a href="/" class="btn btn-primary">Retour à l'accueil</a>
</div>
\`;
%>
<%- include('../partials/layout', { body: content, title: 'Erreur', user, query: '' }) %>`,

  'pages/auth/login.ejs': `<%
const content = \`
<div class="auth-page">
  <div class="auth-card">
    <h1>Connexion</h1>
    <p>Accédez à votre espace FoodWorld AI</p>
    \${error ? \`<div class="form-error">\${error}</div>\` : ''}
    <form method="POST" action="/auth/login">
      <div class="form-group">
        <label>Email</label>
        <input type="email" name="email" required placeholder="vous@email.com" />
      </div>
      <div class="form-group">
        <label>Mot de passe</label>
        <input type="password" name="password" required placeholder="••••••••" />
      </div>
      <button type="submit" class="btn btn-primary btn-full">Se connecter</button>
    </form>
    <div class="auth-footer">
      Pas encore inscrit ? <a href="/auth/register">Créer un compte</a>
    </div>
  </div>
</div>
\`;
%>
<%- include('../../partials/layout', { body: content, title, user, query: '' }) %>`,

  'pages/auth/register.ejs': `<%
const content = \`
<div class="auth-page">
  <div class="auth-card">
    <h1>Créer un compte</h1>
    <p>Rejoignez FoodWorld AI gratuitement</p>
    \${error ? \`<div class="form-error">\${error}</div>\` : ''}
    <form method="POST" action="/auth/register">
      <div class="form-group">
        <label>Nom complet</label>
        <input type="text" name="name" required placeholder="Votre nom" />
      </div>
      <div class="form-group">
        <label>Email</label>
        <input type="email" name="email" required placeholder="vous@email.com" />
      </div>
      <div class="form-group">
        <label>Mot de passe</label>
        <input type="password" name="password" required placeholder="8 caractères minimum" minlength="8" />
      </div>
      <button type="submit" class="btn btn-gold btn-full">Créer mon compte gratuit</button>
    </form>
    <div class="auth-footer">
      Déjà inscrit ? <a href="/auth/login">Se connecter</a>
    </div>
  </div>
</div>
\`;
%>
<%- include('../../partials/layout', { body: content, title, user, query: '' }) %>`
};

// Créer les dossiers manquants
fs.mkdirSync(path.join(__dirname, '../views/pages/auth'), { recursive: true });

// Écrire tous les fichiers
for (const [filePath, content] of Object.entries(views)) {
  const fullPath = path.join(__dirname, '../views', filePath);
  fs.writeFileSync(fullPath, content, 'utf8');
  console.log(`✅ Créé : views/${filePath}`);
}

console.log('\n🎉 Toutes les vues générées avec succès !');
