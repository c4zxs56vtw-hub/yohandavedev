# Portfolio Professionnel — Onobiono Elogo Dave Yohan

Portfolio éditorial bilingue (FR / EN) conçu selon une direction artistique **Swiss Design & Creative Development**, connecté dynamiquement à l'API REST officielle de GitHub (`c4zxs56vtw-hub`), doté d'une synchronisation serveur mise en cache, d'un explorateur de dépôts, d'un générateur de CV PDF et d'un formulaire de contact vérifié côté serveur.

---

## 1. Installation et lancement en local

Aucune variable d'environnement n'est obligatoire pour démarrer ou compiler le portfolio :

```bash
npm install
npm run dev
```

L'application démarre sur **http://localhost:3000** via le serveur Express (`server.ts`) qui sert à la fois l'API (`/api/*`), le SEO (`sitemap.xml`, `robots.txt`) et l'interface React/Vite.

### Vérification TypeScript et build de production

```bash
npm run lint
npm run build
npm start
```

---

## 2. Configuration GitHub & Synchronisation dynamique

La synchronisation s'effectue côté serveur dans `src/server/githubService.ts` **sans aucun token requis** pour les dépôts publics :

- **Endpoints utilisés** :
  - `https://api.github.com/users/c4zxs56vtw-hub`
  - `https://api.github.com/users/c4zxs56vtw-hub/repos?type=owner&sort=updated&direction=desc&per_page=100` (avec gestion automatique de la pagination via l'en-tête `Link`)
  - Chargement différé des langages et du README lors de la consultation détaillée d'un projet
- **Cache serveur** : 15 minutes (`cacheTtlMs` dans `src/config/projects.ts`) avec conservation automatique du dernier instantané valide en cas d'indisponibilité temporaire.
- **Token optionnel (`GITHUB_TOKEN`)** : Uniquement facultatif. S'il est défini avec un vrai token en lecture seule (`public_repo`), le serveur l'utilise côté backend pour augmenter le quota GitHub ; sinon les requêtes partent sans authentification.
- **Filtrage et enrichissement** : Modifiez `src/config/projects.ts` pour :
  - Exclure des dépôts de test (`excludedRepos`) ou masquer un dépôt (`hidden: true`).
  - Épingler des dépôts dans « Projets sélectionnés » (`featured: true`, `featuredOrder`).
  - Ajouter des captures d'écran réelles (placées dans `public/screenshots/...`), des liens de démonstration (`demoUrl`) ou des notes d'architecture complémentaires.
  - Tout nouveau dépôt public publié sur GitHub apparaît automatiquement après actualisation du cache.

---

## 3. Personnalisation du profil, des périodes et du CV

Toutes vos informations personnelles et académiques sont centralisées dans `src/config/profile.ts` :

- **Titre & profil** : `Full-Stack Software Developer | Master 1 Student`
- **Formation académique** : classée du Master 1 (en cours, champs établissement et spécialité configurables) jusqu'au Baccalauréat Scientifique, avec la Licence Professionnelle en Génie Logiciel affichée comme **diplôme obtenu**.
- **Périodes d'expériences** : centralisées dans `PROFILE_CONFIG.experiences` pour faciliter vos mises à jour annuelles.
- **Téléphone & LinkedIn** :
  - Passez `contact.phone.visible` à `true` et renseignez `contact.phone.number` pour afficher votre numéro.
  - Renseignez `contact.linkedinUrl` pour activer le lien LinkedIn.

### Ajouter votre photographie réelle

1. Placez votre photo dans `public/images/portrait.jpg`.
2. Dans `src/config/profile.ts`, renseignez `portrait.url = '/images/portrait.jpg'`.

### Utiliser un CV PDF personnel

Par défaut, `/api/cv.pdf` génère automatiquement un CV PDF éditorial à partir de `src/config/profile.ts` (en français ou en anglais selon `?lang=fr|en`).
Si vous préférez servir votre propre fichier PDF, placez-le simplement dans :

```text
public/cv/onobiono-dave-cv.pdf
```

Le serveur le détectera et le servira automatiquement en priorité.

---

## 4. Configuration du formulaire de contact (100 % facultative)

Par défaut, sans aucune variable d'environnement configurée, le formulaire de contact prépare et ouvre un **email prérempli (`mailto:Onobionoelogo69@icloud.com`)** dans le client de messagerie du visiteur, sans simuler d'envoi serveur.

Si vous souhaitez activer ultérieurement l'envoi direct côté serveur via `POST /api/contact` (`src/server/contactService.ts`), définissez l'une des options suivantes (voir `.env.example`) :

### Option A — Resend
```env
CONTACT_PROVIDER="resend"
RESEND_API_KEY="re_..."
RESEND_FROM_EMAIL="Portfolio Contact <onboarding@resend.dev>"
CONTACT_TO_EMAIL="Onobionoelogo69@icloud.com"
```

### Option B — SMTP (Gmail, iCloud, OVH, etc.)
```env
CONTACT_PROVIDER="smtp"
SMTP_HOST="smtp.example.com"
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USER="votre-utilisateur"
SMTP_PASS="votre-mot-de-passe-application"
SMTP_FROM_EMAIL="votre-adresse@example.com"
CONTACT_TO_EMAIL="Onobionoelogo69@icloud.com"
```

---

## 5. Déploiement

L'application peut être déployée sans aucune variable requise sur **Node.js / Cloud Run / Render / Railway** (`npm run build && npm start`), avec la possibilité d'ajouter les variables optionnelles de `.env.example` à tout moment.
