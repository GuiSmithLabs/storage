# Fase 2: Aplicações e tokens

**Objetivo:** cadastrar aplicações e gerar os tokens que elas usam na API.
**Depende de:** fase 1.

## Passos

1. Modelos `Project` e `Token` e migration.
2. **Aplicações** (`ADMIN`): `GET/POST /v1/projects`, `GET/PATCH /v1/projects/:id`. Sem exclusão.
3. **Tokens** (`ADMIN`): em `/v1/projects/:projectId/tokens`: listar, `POST {name}`, `PATCH :id {name, active}`, `POST :id/revoke`. Sem exclusão.
4. Token aleatório de 32 bytes, guardado só como hash SHA-256 e devolvido uma única vez.
5. **Estratégia do token:** Bearer; recusa token inativo, revogado ou de aplicação inativa; atualiza `lastUsedAt`; define a aplicação e o autor da requisição.
6. Auditoria das duas entidades.
7. `GET /v1/projects/current` (só token): a aplicação confere o próprio acesso. Acrescentada na implementação, para o
   token poder ser testado antes das rotas de arquivos.
8. **Front:** `/projects/`, `/projects/new/`, `/projects/edit/?id=…` (ativar e desativar, tamanho máximo de envio, tokens com botão de copiar, confirmação ao revogar) e histórico.

## Testes

Token exibido uma vez e nunca devolvido depois; revogação é definitiva; aplicação inativa recusa o token; auditoria sem o valor nem o hash.

## Pronto quando

Um token criado no painel autentica e, depois de revogado, é recusado e continua no histórico.
