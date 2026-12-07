# Myria255 — Portfolio & Administration

Portfolio bilingue FR/EN consacré à la cybersécurité et à l’intelligence artificielle, doté d’un espace d’administration privé propulsé par Supabase (Auth, PostgreSQL, Storage et RLS) et compatible avec GitHub Pages.

## Démarrer en local

Prérequis : Node.js 20+ et npm.

```bash
npm install
cp .env.example .env
npm run dev
```

Sans fichier `.env`, le portfolio public fonctionne en mode repli avec les données locales. Pour activer l’administration privée et la persistance en base, configurez Supabase ci-dessous.

## Configuration Supabase

1. Créez un projet sur [Supabase](https://supabase.com/).
2. Dans **SQL Editor**, exécutez dans l’ordre :
   - `supabase/migrations/001_admin_platform.sql` (tables, RLS et buckets Storage `project-screenshots` et `certificates`)
   - `supabase/seed.sql` (données initiales : BOOTCAMP-TTA, Meetora, anciens projets archivés et parcours initial)
3. Dans **Authentication → Providers → Email**, désactivez **Allow new users to sign up** (recommandé pour un espace admin mono-utilisateur).
4. Dans **Authentication → Users**, créez votre compte administrateur, copiez son **UUID**, puis autorisez-le dans **SQL Editor** :

```sql
INSERT INTO public.admin_users (user_id) VALUES ('VOTRE-UUID-UTILISATEUR');
```

5. Renseignez `VITE_SUPABASE_URL` et `VITE_SUPABASE_ANON_KEY` (clé publique **anon** uniquement, jamais `service_role`) dans `.env` en local et dans **Settings → Secrets and variables → Actions** sur GitHub.

## Accès à l’administration

L’espace d’administration n’est pas affiché dans la navigation publique. Accédez-y directement via :

- En local : `http://localhost:5173/#/admin`
- En production (GitHub Pages) : `https://myria255.github.io/#/admin`

## Construire et déployer

```bash
npm run build
npm run preview
```

Le routage utilise `HashRouter` et `base: "/"` dans `vite.config.ts` pour une compatibilité native avec GitHub Pages (`myria255.github.io`).
