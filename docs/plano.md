# Storage: plano geral

Serviço de arquivos para aplicações, administrado pelo navegador. Substitui o OperaFR.
Projeto em `/home/grodrigues/projetos/storage`.

Planos por fase: [1 Base](fase-1-base.md), [2 Aplicações e tokens](fase-2-aplicacoes-tokens.md), [3 API de arquivos](fase-3-api-arquivos.md), [4 Painel](fase-4-painel.md), [5 Virada](fase-5-virada.md).

## 1. Quem usa

| Quem | Como |
|---|---|
| Usuário do software | Painel no navegador |
| Usuário da API (aplicação) | Requisições com token; a primeira é o kanban |
| Qualquer pessoa | Abre um arquivo pelo link público |

## 2. Decisões

- **Aplicação** é o separador de tudo: pastas, arquivos e tokens. Não há exclusão de aplicação, só ativar e desativar.
- **Todo arquivo é público.** O envio, pela API ou pelo painel, gera um link longo e aleatório que vale enquanto o arquivo existir. Mover ou renomear não muda o link.
- **Pasta** só pode ser excluída quando estiver vazia.
- **Token** tem nome, é exibido uma única vez, pode ser desativado ou revogado e nunca some do histórico.
- **Sem perfis nem permissões.** O controle é por guard na API (seção 5).
- **Auditoria** de criação, edição e exclusão, com o nome do usuário ou do token que fez.
- **Sem fila e sem ZeroMQ.** **Sem compatibilidade** com o OperaFR e **sem migração** de arquivos antigos.

Fora do escopo: perfis e permissões, excluir aplicação, validade de link, restrição por IP, dashboard.

## 3. Stack e organização

Mesmo padrão de código do Notifier, em **um repositório só**.

| Parte | Escolha |
|---|---|
| API | Node 24, NestJS 12, TypeScript (ESM), Prisma 7, PostgreSQL 15 |
| Front | Next.js 16 (exportação estática), React 19, MUI, i18next |
| Entrega | Docker Compose, Makefile, GitHub Actions, Docker Hub, VPS com nginx |

As versões são mais novas que a stack homologada da Aktie Now, por seguirem o Notifier (projeto pessoal).

```text
storage/
  api/        src/{common,config,database,modules}  prisma/  Dockerfile
  front/      src/{app,clients,hooks,components,lib,i18n}  Dockerfile  nginx.conf.template
  uploads/    .gitkeep (os arquivos não são versionados)
  scripts/    backup.sh
  docs/
  docker-compose.yml  Makefile  .env.example  .gitignore
  .github/workflows/deploy.yml
```

## 4. Containers

| Container | Ambiente | Conteúdo |
|---|---|---|
| `storage-api` | produção | imagem com o build da API |
| `storage-api-dev` | desenvolvimento | dependências locais, watch |
| `storage-front` | produção | nginx com o front estático |
| `storage-front-dev` | desenvolvimento | `next dev`, para acompanhar pelo navegador |
| `storage-db` | os dois | PostgreSQL |

Front e API respondem no mesmo domínio: `/api/...` vai para a API sem o prefixo, `/files/...` vai para a API, o resto vai para o front.

## 5. Acesso

Duas estratégias (cookie do usuário do software; token Bearer da API), um guard e o decorator `@Auth(modo)` em cada controller.

| Modo | Rotas |
|---|---|
| `ADMIN` (só usuário do software) | usuários, aplicações, tokens, histórico |
| `ANY` (usuário ou token) | pastas, arquivos |
| `PROJECT` (só token) | `GET /v1/projects/current` (a aplicação do token) |
| sem guard (qualquer pessoa) | `/files/:slug`, `/health`, login |

Com token, a aplicação vem do próprio token e nada de outra aplicação é visível (responde 404). Com usuário, o `projectId` é informado na requisição.

## 6. Modelo de dados

| Entidade | Campos principais |
|---|---|
| User | name, email (único), password (bcrypt), active, language, lastLoggedAt |
| Project | name, description, active, maxFileSizeMb (padrão 10) |
| Token | projectId, name, tokenHash (único), active, revokedAt, lastUsedAt |
| Folder | projectId, parentId (nulo = raiz), name |
| File | projectId, folderId (nulo = raiz), name, publicSlug (único), mimeType, size |
| AuditLog | action, entityType, entityId, entityName, projectId, actorType (USER, TOKEN, SYSTEM), actorId, actorName, changes, createdAt |

Todos têm `createdAt` e `updatedAt` quando fizer sentido. `actorName` é copiado no momento da ação, para o histórico continuar legível.

## 7. Arquivos em disco

`uploads/<projectId>/<fileId>`. O nome original fica só no banco, então mover e renomear não tocam o disco. A pasta é montada no container e precisa pertencer ao usuário do container (uid 1000).

## 8. Regras de trabalho

- Git Flow: `develop` e uma branch `feature/fase-N` por fase. Commits em Conventional Commits. O push é sempre feito por você.
- Fim de cada fase: lint, prettier, testes, agente `code-quality-reviewer`, commit.
- Testes com Jest: API com cobertura mínima de 50%, front com 30% (clients e utilitários).
- Testes de hooks do front dispensados em todas as fases, por decisão do dono do projeto (30/12/2026).
- Segredos só em `.env`; os de produção são registrados no `security-inventory`.

## 9. Volta atrás

O OperaFR não é alterado. Até a fase 5, nada em produção muda.

## 10. Suposições a corrigir se estiverem erradas

- Desativar uma aplicação bloqueia os tokens dela, mas os links já existentes continuam abrindo.
- A tela inicial é a lista de aplicações (sem dashboard).
- O repositório no GitHub se chama `storage`.
