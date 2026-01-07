# APPLIX.io (Next.js) — IA Suite + NFC Studio

## 1) Installation locale

```bash
npm i
npm run dev
```

Ouvre: http://localhost:3000

## 2) Configurer l'API Gemini/Imagen

1. Crée une clé API dans Google AI Studio.
2. Copie `.env.example` -> `.env.local`
3. Mets ta clé:

```bash
GEMINI_API_KEY=... 
```

> Les appels sont proxifiés via:
- `POST /api/gemini` (chat)
- `POST /api/imagen` (images)

## 3) Déploiement sur Vercel (gratuit)

### Option A — Import depuis GitHub (recommandé)
1. Crée un repo GitHub (ex: `applix-io`).
2. Mets ce dossier dedans et push.
3. Dans Vercel → **Add New... → Project** → importe le repo.
4. Dans **Environment Variables** ajoute `GEMINI_API_KEY`.
5. Deploy.

### Option B — Vercel CLI
```bash
npm i -g vercel
vercel login
vercel
# puis
vercel --prod
```

## 4) Connecter le domaine applix.io

Dans Vercel:
1. Projet → **Settings → Domains**
2. Ajoute `applix.io` + `www.applix.io`
3. Chez ton registrar, ajoute les DNS (Vercel te dit exactement lesquels).

## 5) Routes
- `/` : IA Suite (dashboard/chat/images)
- `/nfc` : NFC Studio Pro

