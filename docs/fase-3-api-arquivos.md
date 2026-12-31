# Fase 3: API de arquivos

**Objetivo:** a aplicação envia um arquivo e recebe a URL na mesma chamada.
**Depende de:** fase 2.

## Rotas

| Rota | Modo | O que faz |
|---|---|---|
| `GET /v1/folders?projectId&parentId` | ANY | lista pastas |
| `GET /v1/folders/:id` | ANY | pasta e caminho até a raiz |
| `POST /v1/folders` | ANY | cria |
| `PATCH /v1/folders/:id` | ANY | renomeia ou move (`name`, `parentId`) |
| `DELETE /v1/folders/:id` | ANY | exclui se vazia; senão 409 |
| `GET /v1/files?projectId&folderId` | ANY | lista, paginado |
| `GET /v1/files/:id` | ANY | dados do arquivo e URL |
| `POST /v1/files` | ANY | multipart: `file`, `folderId` opcional; responde com `url` |
| `PATCH /v1/files/:id` | ANY | renomeia ou move (`name`, `folderId`) |
| `DELETE /v1/files/:id` | ANY | apaga o registro e depois o arquivo |
| `GET /files/:slug` | público | entrega o arquivo |

## Regras

- `publicSlug`: 32 bytes aleatórios; URL = `PUBLIC_URL/files/<slug>`.
- Só imagens (PNG, JPEG, GIF, WebP) e PDF abrem no navegador. O resto, inclusive SVG e HTML, é baixado. Sempre com `X-Content-Type-Options: nosniff`. `?download=1` força o download.
- Limite: `MAX_UPLOAD_MB` é o teto do servidor; `maxFileSizeMb` é o da aplicação. Acima disso, 413, sem deixar arquivo em disco.
- O envio passa por `uploads/tmp` e só vai para o destino depois de validado.
- Nome repetido na mesma pasta ganha sufixo: `foto (2).png`. Pasta com nome repetido no mesmo lugar é recusada.
- Mover pasta para dentro dela mesma ou de uma filha é recusado.
- Nome com acento precisa chegar correto (o multer lê o nome como latin1).
- Toda criação, edição e exclusão vai para a auditoria, com usuário ou token.

## Testes

Envio e URL; limite de tamanho; ciclo de pastas; pasta não vazia; token de outra aplicação recebe 404; cabeçalhos por tipo de arquivo; mover não muda a URL.

## Pronto quando

Com um token, um `curl` envia um arquivo, abre a URL recebida e o exclui, e o histórico mostra o nome do token.
