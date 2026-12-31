# Storage

Serviço de arquivos para aplicações. API NestJS em `api/`, painel Next.js estático em `front/`, um repositório só.
Planos: `docs/plano.md` e `docs/fase-*.md`.

## Regras
- Mesmo padrão de código do projeto `notifier`.
- Sem perfis nem permissões: só os guards `@Auth(AuthMode.ADMIN | PROJECT | ANY)` em cada controller.
- Toda criação, edição e exclusão grava auditoria na mesma transação. Nunca gravar senha, token ou hash.
- Em todo formulário, o switch de ativo/inativo é o primeiro campo.
- Telas de um registro (editar, histórico) mostram o ID no breadcrumb; o histórico mostra também o tipo,
  no breadcrumb e no título (nem tudo tem nome).
- No front, cada client, hook e lib tem a própria pasta, com o teste dentro (`lib/routes/routes.ts`), sem
  `index.ts`. É a única diferença de organização em relação ao `notifier`.
- Textos da interface sempre em pt-BR e en-US (i18next).
- Git Flow (`develop`, `feature/*`), Conventional Commits. Nunca fazer `git push`.

## Testes de hooks
Dispensados em todas as fases, por decisão do dono do projeto (30/12/2026): exigiriam a React Testing Library, que a
regra da Aktie restringe para fluxos de tela. Os demais testes e as coberturas mínimas continuam valendo.

## Conferir
- `make dev-up`: painel em http://localhost:3022, API em http://localhost:3021 (Swagger em `/docs`).
- `make lint` e `make test`; `npm run build` em `api/` e `front/`.
- Mudança visual: capturar as telas com Playwright (Chromium) no ambiente dev e olhar as imagens,
  em largura de computador e de celular. Playwright é só conferência, sem testes de UI no projeto.
