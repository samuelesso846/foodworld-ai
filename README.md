# 🌍 FoodWorld AI

> La gastronomie mondiale expliquée par l'intelligence artificielle.
> Explorez chaque plat du monde par continent → pays → région/ethnie.

---

## 🚀 Installation locale (Dell Latitude / Windows)

```bash
# 1. Cloner le repo
git clone https://github.com/TON_USERNAME/foodworld-ai.git
cd foodworld-ai

# 2. Installer les dépendances
npm install

# 3. Configurer l'environnement
cp .env.example .env
# Éditer .env avec tes clés

# 4. Initialiser + seeder la base de données
node -e "require('./db/init').initDB()"
node db/seed.js

# 5. Lancer en développement
npm run dev
```

Ouvrir : http://localhost:3000

---

## 🌐 Déploiement sur Render

### Étape 1 — Base de données (Neon)
1. Créer un compte sur https://neon.tech
2. Créer un projet → copier la **Connection String**
3. La coller dans la variable `DATABASE_URL` sur Render

### Étape 2 — Render
1. Aller sur https://render.com
2. New Web Service → connecter ton repo GitHub
3. Ajouter les variables d'environnement :
   - `DATABASE_URL` = ta connection string Neon
   - `SESSION_SECRET` = une chaîne aléatoire longue
   - `GROQ_API_KEY` = ta clé Groq (gratuit sur groq.com)
   - `NODE_ENV` = production
4. Build command : `npm install`
5. Start command : `npm start`
6. Cliquer **Deploy**

### Étape 3 — Initialiser la BDD en production
Dans le shell Render :
```bash
node -e "require('./db/init').initDB()"
node db/seed.js
```

---

## 📁 Structure du projet

```
foodworld-ai/
├── server.js              # Point d'entrée
├── db/
│   ├── init.js            # Création des tables
│   ├── seed.js            # Données initiales
│   └── generate-views.js  # Générateur de vues
├── routes/
│   ├── main.js            # Home + Pricing
│   ├── explore.js         # Navigation Continent→Plat
│   ├── search.js          # Recherche + IA
│   └── auth.js            # Inscription / Connexion
├── middleware/
│   └── auth.js            # Auth + Freemium
├── views/
│   ├── partials/layout.ejs
│   └── pages/             # Toutes les pages
├── public/
│   ├── css/main.css
│   └── js/main.js
└── render.yaml
```

---

## 💰 Modèle économique

| Plan | Prix | Limite |
|------|------|--------|
| Gratuit | 0€ | 5 recherches/jour |
| Premium | 3.99€/mois | Illimité + IA complète |
| API Business | 49€/mois | 10 000 requêtes/mois |

---

## 🛠️ Stack technique

- **Backend** : Node.js + Express
- **BDD** : PostgreSQL (Neon)
- **Vues** : EJS + CSS custom
- **IA** : Groq (mixtral-8x7b)
- **Paiement** : Stripe + FedaPay
- **Hébergement** : Render
- **PWA** : Service Worker inclus

---

## 📞 Contact

Pour toute question : contact@foodworldai.com
