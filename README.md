# Zelo

Sistema pessoal de manutenção: descreva o que precisa de manutenção, a IA sugere a frequência e o checklist, e o Zelo agenda no seu Google Agenda com aviso por e-mail. Configurado para a Irlanda (euro, fuso Europe/Dublin, telefones +353).

## Funcionalidades
- Categorias (ex.: Carro → revisão, NCT, motor tax, seguro): filtro no painel, página /categorias pra renomear/apagar, e a IA sugere a categoria.
- Página pública /privacidade (exigida pelo Google pra publicar o OAuth).

- Setup: [docs/SETUP.md](docs/SETUP.md)
- Design: [docs/superpowers/specs/2026-10-02-zelo-design.md](docs/superpowers/specs/2026-10-02-zelo-design.md)

## Comandos
- `npm run dev` — local em http://localhost:3000
- `npm test` — testes
- `npm run db:migrate` — aplica as migrações (`drizzle/`) no banco. No Vercel isso roda sozinho a cada deploy (`vercel-build`).
- `npm run db:push` — empurra o schema direto (só pra desenvolvimento)
- Mudou o schema? `npx drizzle-kit generate` e faz commit da pasta `drizzle/`
