# Console CyberAware (frontend)

Interface du responsable sécurité : tableau de bord, campagnes, génération par l'IA et envoi.
Pour l'installation complète (backend, `.env`, base de test), voir le [README principal](../README.md).

**Stack** : React 19, Vite, TypeScript, Tailwind CSS v4, react-router, Recharts, lucide-react, axios, oxlint.

## Commandes

```bash
npm install       # une seule fois
npm run dev       # http://localhost:5173
npm run build     # vérification TypeScript + build de production
npm run lint      # oxlint
```

Lancez la console sur le port **5173**. C'est l'adresse qu'Express autorise par défaut (variable `FRONTEND_URL` du `.env` racine). Sur un autre port, le navigateur bloque les appels à l'API (CORS).

## Données réelles ou fictives

Chaque partie de la console peut fonctionner en **données fictives** (fichiers dans `src/mocks/`) ou être **branchée sur le backend**. On peut ainsi relier les pages une par une.

Le réglage se fait dans `frontend/.env.local`, à créer à partir de `.env.example` :

```bash
# Parties branchées sur le backend, séparées par des virgules
VITE_LIVE_DOMAINS=campaigns,employees

# Adresse du serveur Express
VITE_API_URL=http://localhost:3000
```

| Domaine | Pages concernées | État |
|---|---|---|
| `campaigns` | Vue d'ensemble, Campagnes, Analyses (évolution mensuelle, e-mail / deepfake), Assistant IA (génération et envoi) | ✅ branché |
| `employees` | Collaborateurs, Analyses (résultats par service, niveaux de risque) | ✅ branché |
| `training` | Sensibilisation | données fictives |
| `reports` | Rapports | données fictives |
| `settings` | Configuration | données fictives |
| `scenarios` | Assistant IA, version de démonstration (utilisée si `campaigns` n'est pas branché) | données fictives |

- **Sans `.env.local`**, tout est en données fictives : pratique pour travailler sur l'interface sans lancer le backend.
- **`VITE_USE_MOCKS=false`** branche tout d'un coup. Toutes les routes doivent alors exister côté backend.
- **L'en-tête et le pied de page** indiquent la situation : « Données de démonstration » ou « Données en partie réelles ».
- **Après une modification de `.env.local`**, redémarrez `npm run dev`.

## Organisation du code

```
src/
├── pages/              une page par route (App.tsx déclare les routes)
├── components/
│   ├── ui/             composants génériques : Card, Button, Badge, Modal, Toast, LoadError…
│   ├── campaigns/      aperçu du mail, envoi avec confirmation, actions d'une campagne « Prête »
│   ├── dashboard/      cartes d'indicateurs (KPI)
│   ├── layout/         menu latéral, en-tête, mise en page
│   └── settings/       panneau Apparence (thème)
├── services/           seuls fichiers qui appellent l'API (un par domaine)
├── mocks/              données fictives
├── types/              types TypeScript partagés
├── hooks/useAsync.ts   chargement des données (chargement, erreur, rafraîchissement)
├── lib/                formatage (dates, taux, export CSV), thème
└── theme/              ThemeProvider (mode clair/sombre, couleurs d'accent)
```

## Conventions

- **Les pages n'appellent jamais `axios` directement.** Elles passent par une fonction de `src/services/`, qui décide entre données fictives et backend :

  ```ts
  export async function getCampaigns(): Promise<Campaign[]> {
    if (isMocked('campaigns')) return mock(campaignData)
    const { data } = await api.get<CampaignOverviewDTO[]>('/campaigns/overview')
    return data.map(toCampaign)   // conversion du format backend vers celui de la console
  }
  ```

- **Le format du backend est converti dans le service**, pas dans les pages. Par exemple, `titre` devient `name`, et le statut `sent` devient « Envoyée ». Les types `…DTO` décrivent les réponses du backend.
- **Chargement des données** avec `useAsync` : `const { data, loading, error, reload } = useAsync(getCampaigns)`.
  - L'option `{ refreshMs: 15_000 }` recharge les données en arrière-plan, et au retour sur l'onglet.
  - En cas d'erreur, affichez `<LoadError onRetry={reload} />`.
- **Une valeur non mesurée vaut `null`**, jamais 0. C'est le cas du signalement aujourd'hui. `formatRate` et `percent` affichent alors « — ».
- **Le HTML généré par Gemini** s'affiche uniquement dans l'iframe isolée de `EmailPreview` (`sandbox=""`), jamais avec `dangerouslySetInnerHTML`.
- **Thème** : les couleurs passent par des variables CSS (`index.css`). Utilisez les classes `stone-*`, `brand-*`, `bg-surface` et `bg-canvas` plutôt que des couleurs en dur : le mode sombre et les couleurs d'accent suivent alors automatiquement.

## Brancher une nouvelle partie sur le backend

1. Créez la route dans Express (`src/routes/`) et, si besoin, dans FastAPI (`src/gemini/api.py`).
2. Dans le service concerné (`src/services/…`), écrivez l'appel `api.get(...)`, sa conversion et le type `…DTO`.
3. Ajoutez le domaine dans `VITE_LIVE_DOMAINS` (`.env.local`), puis redémarrez `npm run dev`.
4. Vérifiez la page avec le backend arrêté : elle doit afficher le message d'erreur et le bouton « Réessayer ».
