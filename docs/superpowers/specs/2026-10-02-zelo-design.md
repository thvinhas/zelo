# Zelo — Design

Data: 2026-10-02
Status: aprovado em conversa, aguardando revisão do spec

## Objetivo

Sistema pessoal de manutenção. Usuário descreve o que precisa de manutenção
(serviço contratado, limpeza, renovação, inspeção etc.) em texto livre; o
sistema sugere os detalhes, agenda no Google Calendar e avisa por e-mail e
notificação antes do vencimento. Ao marcar como feito, registra histórico e
reagenda a próxima.

## Restrições

- Um usuário (o dono) na v1.
- Google Calendar + Gmail (conta Google do usuário).
- Custo zero: todos os serviços no plano gratuito.

## Arquitetura

| Camada | Escolha |
|---|---|
| App | Next.js (App Router) + TypeScript + Tailwind |
| Hospedagem | Vercel (free) |
| Login | Auth.js, provider Google |
| Banco | Postgres no Neon (free) + Drizzle ORM |
| IA | Gemini API free tier (modelo Flash) via Google AI Studio |
| Calendário | Google Calendar API, escopo `calendar.app.created` |

### Avisos

Os avisos usam os lembretes nativos do Google Calendar. Não há cron nem job em
background, e o app não usa a Gmail API. O Google envia o e-mail de lembrete.

- Primeiro login: o app cria um calendário secundário "Manutenções". O escopo
  `calendar.app.created` só dá acesso aos calendários criados pelo app.
- Toda chamada ao Calendar acontece com o usuário logado (criar, editar, marcar
  feito, sincronizar). Não é preciso refresh token de longa duração, então o app
  OAuth pode ficar em modo "Testing" no Google Cloud, com o dono como usuário de
  teste, sem verificação.

### IA (custo zero)

- Gemini free tier. Ressalva conhecida: no plano grátis o Google pode usar os
  prompts para melhorar seus produtos. Os prompts contêm só nomes de
  manutenção, sem dados sensíveis. Aceito.
- Fallback: catálogo local de modelos (ar condicionado, caixa d'água, extintor,
  filtro de água, dedetização, revisão do carro, etc.).
- Ordem: Gemini → catálogo (melhor match por palavras-chave) → formulário vazio.
  A sugestão nunca bloqueia o cadastro.

## Dados

### `maintenances`

| Campo | Tipo | Nota |
|---|---|---|
| id | uuid | |
| user_id | text FK | dono (preparado para multiusuário) |
| name | text | ex. "Limpeza ar condicionado sala" |
| type | enum | `servico`, `limpeza`, `renovacao`, `inspecao`, `outro` |
| interval_value | int | > 0 |
| interval_unit | enum | `dias`, `meses`, `anos` |
| lead_days | int | 1–28 (limite de lembrete do Google: 40320 min) |
| checklist | text[] | |
| provider_name | text? | |
| provider_phone | text? | |
| estimated_cost | numeric? | BRL |
| last_done_at | date? | null = nunca feito / não sei |
| next_due_at | date | |
| calendar_event_id | text? | |
| sync_status | enum | `ok`, `pendente` |
| notes | text? | |
| active | bool | false = pausada |
| created_at, updated_at | timestamptz | |

### `maintenance_logs`

| Campo | Tipo |
|---|---|
| id | uuid |
| maintenance_id | uuid FK |
| done_at | date |
| cost | numeric? |
| provider_name | text? |
| notes | text? |
| created_at | timestamptz |

A tabela de usuário e as contas ficam com o adapter do Auth.js. O calendar id
do calendário "Manutenções" é guardado em `user_settings.calendar_id`.

## Telas

1. **Login**: "Entrar com Google". No primeiro login cria o calendário.
2. **Painel `/`**: grupos Atrasadas / Próximos 30 dias / Depois. Card com
   nome, tipo, dias restantes e botão "Feito". Mostra um aviso e o botão
   "sincronizar de novo" se houver itens com `sync_status = pendente`.
3. **Nova `/nova`**: campo único "O que precisa de manutenção?" e o botão
   "Sugerir", que preenche o formulário (tipo, frequência, antecedência,
   checklist, custo estimado). O usuário ajusta, informa a última vez (data /
   nunca / não sei) e salva, o que cria o evento.
4. **Detalhe `/m/[id]`**: dados, fornecedor (o telefone vira link `wa.me`),
   histórico, custo total, editar / pausar / excluir.
5. **Feito `/m/[id]/feito`**: data (padrão hoje), custo, fornecedor
   (pré-preenchido com o último) e observação. Ao salvar: grava o log,
   recalcula a próxima data e atualiza o evento.

Layout responsivo (uso no celular).

## Regras de data (`lib/schedule.ts`, puro)

- `next_due_at = last_done_at + intervalo`.
- Soma de meses ou anos que cai num dia inexistente usa o último dia do mês
  (31/jan + 1 mês = 28 ou 29/fev).
- `last_done_at` nulo: `next_due_at = hoje + lead_days`.
- Atrasada: `next_due_at < hoje`.

## Evento no Calendar (`lib/calendar.ts`)

- Um evento por manutenção, sempre a próxima ocorrência. Sem RRULE: ao marcar
  feito, o mesmo evento é atualizado (patch) para a nova data.
- Evento de dia inteiro em `next_due_at`. Título: `🔧 <name>`.
- Lembretes às 9h (fuso do calendário, `America/Sao_Paulo`): `email` em
  `lead_days * 1440 - 540` min, `popup` em 900 min (véspera, 9h).
- Descrição: checklist, fornecedor e telefone, observações e um link para
  `<APP_URL>/m/<id>/feito`.
- Pausar ou excluir remove o evento. Reativar recria o evento.

## Módulos

- `lib/suggest/` — `suggest(text): Promise<Suggestion>`. Gemini com resposta
  em JSON, validada com zod. Em caso de erro ou resposta inválida, usa
  `catalog.ts`.
- `lib/schedule.ts` — cálculo de datas (puro).
- `lib/calendar.ts` — `ensureCalendar`, `upsertEvent`, `deleteEvent`,
  `buildEventPayload` (puro).
- `lib/db/` — schema Drizzle e queries.
- `app/` — páginas e server actions.

## Segurança

- `ALLOWED_EMAIL`: só esse e-mail consegue logar, mesmo com o app público na Vercel.

## Erros

- Falha no Calendar: os dados são salvos no banco com `sync_status = pendente`,
  e o painel oferece "sincronizar de novo". Nada se perde.
- Falha na IA: fallback silencioso para o catálogo, com uma mensagem discreta
  ("sugestão do catálogo").
- Token expirado: redireciona para o login.

## Testes

- Vitest, unitários:
  - `schedule.ts`: intervalos, fim de mês, nunca feito, atrasada.
  - `suggest`: Gemini ok, Gemini inválido → catálogo, sem match → vazio.
  - `buildEventPayload`: lembretes e descrição.
- `calendar.ts` usando `fetch` direto na REST API, sem o pacote googleapis. Testes com `fetch` falso.
- Verificação manual ponta a ponta: rodar local, criar uma manutenção,
  conferir o evento no Calendar, marcar feito e conferir a data movida.

## Setup (feito pelo usuário, com guia)

1. Google Cloud: projeto, Calendar API ativada, tela de consentimento em
   "Testing" com o dono como usuário de teste, OAuth client (web) com
   redirect URIs para local e Vercel.
2. Google AI Studio: chave do Gemini.
3. Neon: banco grátis, `DATABASE_URL`.
4. Vercel: projeto e variáveis de ambiente.

Segredos ficam em `.env.local` (fora do git) e nas env vars da Vercel.

## Fora da v1

- Resumo semanal ou e-mails próprios via Gmail.
- Multiusuário, vários imóveis, cadastro de fornecedores.
- App mobile nativo.
- Anexos (fotos, notas fiscais).
