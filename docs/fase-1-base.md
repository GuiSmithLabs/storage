# Fase 1: Base

**Objetivo:** subir o ambiente, entrar no painel, gerenciar usuários e ver o histórico deles.
**Depende de:** nada. Referência: `/home/grodrigues/projetos/notifier` (somente leitura).

## Passos

1. **Repositório:** `git init`, branches `main` e `develop`, `.gitignore` (inclui `uploads/*` e `!uploads/.gitkeep`), `.env.example`, `CLAUDE.md` do projeto.
2. **Docker Compose** com os cinco containers, healthchecks e `storage-db` preso a `127.0.0.1`.
3. **Makefile** na raiz: `dev-up`, `dev-migrate`, `dev-restart`, `build`, `push`, `pull`, `up`, `migrate`, `restart`, `down`, `psql`, `bkp`, `lint`, `test`.
4. **API base:** bootstrap do NestJS, validação de ambiente (Joi), Prisma, versionamento `/v1`, ValidationPipe, Swagger, `GET /health`, paginação copiada do Notifier.
5. **Modelos** `User` e `AuditLog` e a primeira migration.
6. **Auth:** login, logout e `me` com cookie HttpOnly; estratégia JWT, guard e `@Auth`.
7. **Primeiro usuário** criado ao subir (`USER_NAME`, `USER_EMAIL`, `USER_PASSWORD`), registrado como `SYSTEM`.
8. **Auditoria:** serviço único que grava na mesma transação da mudança; nunca grava senha nem hash. `GET /v1/audit-logs` (só usuário).
9. **Usuários:** listar, criar, ver, editar, ativar e desativar.
10. **Front base:** menu lateral, trilha de navegação, tema escuro, pt-BR e en-US, `check:routes`, login, usuários e `/history/?type=user&id=…`.

## Variáveis de ambiente

`POSTGRES_*`, `DATABASE_URL`, `API_PORT`, `WEB_PORT`, `API_URL`, `JWT_SECRET_KEY`, `USER_NAME`, `USER_EMAIL`, `USER_PASSWORD`, `PUBLIC_URL`, `MAX_UPLOAD_MB`.

## Testes

Auth (login certo, errado, usuário inativo), guard por modo, usuários, auditoria (autor e ausência de senha), cliente HTTP e hooks do front.

## Pronto quando

- `make dev-up` sobe banco, API e front de desenvolvimento.
- Dá para entrar, criar um usuário e ver no histórico quem o criou.

## Dispensa registrada (30/12/2026)

Os testes de hooks do front ficaram dispensados **nesta fase**, por decisão do dono do projeto: eles exigiriam a
React Testing Library, que a regra da Aktie restringe para fluxos de tela. A cobertura do front, contando os hooks,
é de 37% (mínimo de 30%).
