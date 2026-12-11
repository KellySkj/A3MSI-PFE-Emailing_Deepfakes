# CyberAware — Simulations de phishing (PFE A3MSI)

Plateforme de sensibilisation : Gemini rédige un e-mail de phishing simulé adapté au contexte d'un service, la plateforme l'envoie aux employés, puis mesure qui clique sur le lien. Une personne qui clique arrive sur une page qui lui explique que c'était un exercice, et quels indices auraient dû l'alerter.

## Architecture

Trois programmes tournent en même temps :

| Programme | Rôle | Port | Dossier |
|---|---|---|---|
| **FastAPI** (Python) | Base SQLite, appels à Gemini | 8001 | `src/gemini/`, `src/data/` |
| **Express** (Node) | API publique, envoi des mails (SMTP), suivi des clics | 3000 | `src/server.js`, `src/routes/` |
| **Console** (React + Vite) | Interface du responsable sécurité | 5173 | `frontend/` |

```
Console (5173) ──► Express (3000) ──► FastAPI (8001) ──► SQLite + Gemini
                        │
                        └──► SMTP ──► boîtes mail ──► clic ──► Express /t/:token
```

La console n'appelle jamais FastAPI directement : tout passe par Express.

## Prérequis

- Node.js 20 ou plus récent (testé avec Node 26)
- Python 3.10 ou plus récent
- Une clé Gemini ([Google AI Studio](https://aistudio.google.com))
- Un compte d'envoi SMTP. Avec Gmail, il faut un **mot de passe d'application** : Compte Google → Sécurité → Validation en 2 étapes → Mots de passe des applications. Le mot de passe habituel est refusé (erreur `535 BadCredentials`).

## Installation (une seule fois)

Depuis la racine du projet :

```bash
# Backend Node
npm install --ignore-scripts

# Backend Python (environnement virtuel conseillé)
python -m venv .venv
.venv\Scripts\activate          # Windows ; sous macOS/Linux : source .venv/bin/activate
pip install -r src/gemini/requirements.txt

# Console
cd frontend
npm install
cd ..
```

> **Pourquoi `--ignore-scripts` ?** La dépendance `better-sqlite3` ne se compile pas avec les versions récentes de Node. Or elle n'est utilisée nulle part dans le code JavaScript, puisque c'est Python qui gère la base. Cette option l'installe sans la compiler, ce qui débloque le reste de l'installation.

## Configuration

Ces trois fichiers sont exclus de Git (`.gitignore`). Chacun crée les siens.

### 1. `.env` à la racine

Copiez `.env.example` en `.env`, puis remplissez-le :

| Variable | Exemple | Rôle |
|---|---|---|
| `PORT` | `3000` | Port d'Express |
| `FRONTEND_URL` | `http://localhost:5173` | Adresse(s) de la console autorisée(s) à appeler l'API (CORS), séparées par des virgules |
| `SMTP_HOST` / `SMTP_PORT` | `smtp.gmail.com` / `587` | Serveur d'envoi (TLS sur le port 587) |
| `SMTP_USER` / `SMTP_PASS` | votre adresse / mot de passe d'application | Compte d'envoi : les mails partent depuis cette adresse |
| `TEST_EMAIL` | votre adresse personnelle | **Obligatoire.** Tous les mails de campagne sont redirigés vers cette adresse (voir *Garde-fous*) |
| `TRACKING_BASE_URL` | `http://localhost:3000` | Début du lien de suivi placé dans les mails |
| `GEMINI_API_KEY` | `AIza…` | Clé Gemini |
| `GEMINI_MODEL` | `gemini-3.5-flash-lite` | Modèle Gemini utilisé |

Le `.env` doit être **à la racine du projet**. Express le cherche dans le dossier depuis lequel on lance `npm run dev`.

### 2. `src/data/test_ad.csv`, la liste des employés

Au démarrage, FastAPI crée la base `src/data/test_pfe.db` et la remplit à partir de ce fichier. Il imite un export d'annuaire :

```csv
object_id,prenom,nom,email,service,poste,manager_object_id,actif
test-001,Camille,Test,votre.adresse@gmail.com,Etudiant,Etudiante ingenieure,,true
test-002,Alex,Test,votre.adresse+alex@gmail.com,Etudiant,Etudiant ingenieur,,true
test-003,Sam,Test,votre.adresse+sam@gmail.com,Comptabilite,Comptable,,true
```

- **Ne mettez que vos propres adresses.** L'astuce `+quelquechose` crée des adresses distinctes qui arrivent toutes dans votre boîte (Gmail et Outlook l'acceptent). Chaque adresse doit être unique.
- **Créez le fichier avec VS Code, pas avec Excel.** Excel en français sépare les colonnes par `;` au lieu de `,`.
- **Un employé est ignoré** si sa colonne `actif` ne vaut pas `true`.
- **Après une modification du CSV**, arrêtez FastAPI, supprimez `src/data/test_pfe.db`, puis relancez. Un employé déjà présent en base n'est pas mis à jour.

### 3. `frontend/.env.local`, les pages branchées sur le backend

Copiez `frontend/.env.example` en `frontend/.env.local`. Voir le [README de la console](frontend/README.md).

## Lancer le projet (3 terminaux, depuis la racine)

```bash
# Terminal 1 : FastAPI (crée la base au démarrage)
python -m uvicorn src.gemini.api:app --port 8001 --reload

# Terminal 2 : Express
npm run dev

# Terminal 3 : console
cd frontend
npm run dev
```

Si tout va bien :

- Le terminal 1 affiche `Nombre de services : …` et `Nombre d'employés : …`.
- Le terminal 2 affiche `Serveur démarré sur le port 3000` et `Connexion SMTP réussie`.
- La console répond sur **http://localhost:5173**.
- La documentation interactive de FastAPI est sur http://127.0.0.1:8001/docs.

## Tester une campagne

### Depuis la console (recommandé)

1. **Assistant IA** : choisissez un service, puis cliquez sur « Générer la campagne » (10 à 30 secondes). La campagne est enregistrée au statut « Prête ».
2. Relisez l'aperçu du mail et les indices.
3. Cliquez sur « Envoyer à N destinataire(s) », puis sur « Confirmer l'envoi ».
4. Ouvrez un des mails reçus **sur le PC où tournent les serveurs** et cliquez sur le lien. La page « Ce message était une simulation » s'affiche.
5. La page **Campagnes** se met à jour toute seule toutes les 15 secondes, ou dès que vous revenez sur l'onglet.

Une campagne « Prête » peut aussi être envoyée plus tard : depuis la page Campagnes, cliquez sur sa ligne.

### Avec les fichiers `.http`

Installez l'extension VS Code **REST Client** (humao.rest-client), puis cliquez sur « Send Request » au-dessus de chaque requête :

| Fichier | Action |
|---|---|
| `tests/full-test/1.service_completion.http` | Renseigne le contexte du service « Etudiant ». Gemini s'en sert pour adapter le scénario. |
| `tests/full-test/2.generation.http` | Génère une campagne. **Notez l'`id`** renvoyé. |
| `tests/full-test/3.send.http` | Envoie la campagne. Remplacez l'`id` dans l'URL. |
| `tests/full-test/4.stats.http` | Affiche les statistiques de la campagne (même `id`). |

## Suivi des clics

1. Gemini insère le repère `{{LIEN}}` dans le mail. Il n'invente jamais d'URL : si le repère manque, la génération est relancée une fois, puis refusée.
2. À l'envoi, Express remplace `{{LIEN}}` par `TRACKING_BASE_URL/t/<jeton>`. Chaque destinataire a son propre jeton aléatoire.
3. Au clic, `GET /t/:token` enregistre l'événement dans `tracking_events` et affiche la page pédagogique. Un jeton inconnu affiche la même page sans rien enregistrer.
4. Les statistiques distinguent deux chiffres :
   - **Personnes ayant cliqué** (`unique_clicks`) : sert à calculer le taux de clic.
   - **Clics au total** (`total_clicks`) : une même personne peut cliquer plusieurs fois.

Limites actuelles :

- **Lien local uniquement.** `localhost` ne fonctionne que sur la machine qui fait tourner les serveurs. Pour tester depuis un téléphone, il faut une adresse publique (un tunnel par exemple) dans `TRACKING_BASE_URL`.
- **Faux clics possibles.** Les antivirus et les messageries peuvent ouvrir les liens automatiquement, ce qui gonfle les statistiques. Les requêtes `HEAD` sont déjà ignorées. Un comptage confirmé par la page reste à faire.
- **Signalement non mesuré.** Le signalement d'un mail suspect n'est pas encore enregistré : la console affiche « — ».

## Routes de l'API Express

| Méthode | Route | Rôle |
|---|---|---|
| GET | `/health` | Vérifie que l'API répond |
| GET | `/services` | Liste des services (nombre d'employés, contexte renseigné ou non) |
| GET / PATCH | `/services/:service` | Lit ou modifie le contexte d'un service |
| GET | `/campaigns` | Campagnes (données brutes) |
| GET | `/campaigns/overview` | Campagnes avec envois et clics (utilisée par la console) |
| POST | `/campaigns/generate` | `{ "service": "…" }` : Gemini génère la campagne, statut « Prête » |
| GET | `/campaigns/:id` | Détail d'une campagne, avec le contenu du mail |
| GET | `/campaigns/:id/stats` | Statistiques de suivi |
| POST | `/campaigns/:id/send` | Envoie la campagne (vers `TEST_EMAIL`) |
| GET | `/t/:token` | Lien de suivi : publique, ouverte par les destinataires |
| POST | `/emails/send` | ⚠️ Ancienne route d'envoi libre, sans authentification (voir *Garde-fous*) |

## Garde-fous

- **`TEST_EMAIL` est obligatoire.** Tous les mails de campagne partent vers cette adresse, quels que soient les destinataires en base. Sans elle, l'envoi est refusé. Ne retirez pas ce garde-fou tant qu'il n'existe pas d'accord écrit avec une organisation cliente.
- **Le CSV de test ne contient que vos propres adresses.**
- **La route `/emails/send` reste ouverte.** Elle envoie n'importe quel message à n'importe quelle adresse, sans authentification. Elle doit être protégée ou supprimée avant toute mise en ligne.
- **La console n'a pas encore de connexion** : pas d'authentification.

## Dépannage

| Symptôme | Cause probable | Solution |
|---|---|---|
| `No module named uvicorn` / `fastapi` | Dépendances Python absentes de l'environnement actif | `pip install -r src/gemini/requirements.txt` |
| `npm install` échoue sur `better-sqlite3` (`gyp ERR!`) | Compilation impossible avec Node récent | `npm install --ignore-scripts` |
| `Cannot find package 'nodemailer'` | `npm install` interrompu par l'erreur ci-dessus | `npm install --ignore-scripts` |
| REST Client : « The connection was rejected » | Express n'est pas lancé, souvent parce que `npm run dev` a été lancé dans le mauvais dossier | Lancez-le depuis la racine du projet (où se trouve `package.json`) |
| `535 Username and Password not accepted` | Mot de passe Gmail habituel au lieu d'un mot de passe d'application | Créez un mot de passe d'application |
| Génération : `503 UNAVAILABLE` / « Gemini est temporairement saturé » | Gemini surchargé (temporaire) | Le code réessaie 4 fois. Sinon, attendez quelques minutes ou changez `GEMINI_MODEL` |
| Envoi refusé : « ne contient pas de lien de suivi » | Campagne générée avant l'ajout du suivi des clics | Générez une nouvelle campagne |
| Envoi refusé : « TEST_EMAIL est absente » | Variable manquante dans `.env` | Ajoutez `TEST_EMAIL`, puis redémarrez Express |
| La console affiche « Impossible de charger les données » | Express ou FastAPI arrêté, ou console sur un autre port que `FRONTEND_URL` | Vérifiez les deux terminaux et `FRONTEND_URL` |
| Le lien du mail ne s'ouvre pas | Mail ouvert sur un autre appareil (téléphone) | Ouvrez-le sur le PC des serveurs, ou configurez une adresse publique |

## Reste à faire

- Mesurer le signalement (événement `reported`).
- Fiabiliser le comptage des clics face aux robots d'analyse.
- Supprimer ou archiver les campagnes non envoyées (chaque régénération en crée une nouvelle).
- Transmettre la difficulté et l'objectif pédagogique à Gemini.
- Brancher les pages Collaborateurs, Sensibilisation, Rapports et Configuration sur le backend.
- Ajouter l'authentification (SSO Microsoft Entra ID et comptes locaux) et sécuriser `/emails/send`.
