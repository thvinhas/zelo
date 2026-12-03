# Zelo — Setup

Tudo grátis. Faça na ordem.

## 1. Google Cloud (login + Calendar)
1. https://console.cloud.google.com → criar projeto "Zelo".
2. APIs e serviços → Biblioteca → ativar **Google Calendar API**.
3. Tela de consentimento OAuth → tipo **Externo** → status **Testing**.
   - Escopos: `openid`, `email`, `profile`, `.../auth/calendar.app.created`.
   - Usuários de teste: seu e-mail.
4. Credenciais → Criar → **ID do cliente OAuth** → Aplicativo da Web.
   - URIs de redirecionamento:
     - `http://localhost:3000/api/auth/callback/google`
     - `https://<seu-app>.vercel.app/api/auth/callback/google` (adicionar após deploy)
5. Copiar Client ID → `AUTH_GOOGLE_ID`, Client secret → `AUTH_GOOGLE_SECRET`.

## 2. Gemini (IA grátis)
1. https://aistudio.google.com/apikey → Create API key.
2. Copiar → `GEMINI_API_KEY`. Confirmar no AI Studio qual modelo Flash está no free tier e pôr em `GEMINI_MODEL`.

## 3. Neon (banco)
1. https://neon.tech → criar projeto "zelo" (região AWS Europe West 2 — London, a mais perto do Vercel em Dublin).
2. Copiar connection string → `DATABASE_URL`.

## 4. Local
1. `cp .env.example .env.local` e preencher.
2. `AUTH_SECRET`: `npx auth secret` (ou `openssl rand -base64 32`).
3. `ALLOWED_EMAIL`: seu e-mail Google.
4. `npm run db:push`
5. `npm run dev` → http://localhost:3000

## 5. Vercel (deploy)
1. Subir repo no GitHub → https://vercel.com/new → importar.
2. Env vars: as mesmas do `.env.local`, com `APP_URL=https://<seu-app>.vercel.app`.
3. Adicionar o redirect URI de produção no Google Cloud (passo 1.4).

> Modo "Testing": o Google expira o refresh token após 7 dias. Sem problema:
> o app só usa o Calendar com você logado; se expirar, ele pede login de novo.
