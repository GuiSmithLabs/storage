# Storage

Serviço de gerenciamento de arquivos para aplicações.

## Começar
1. Copiar `.env.example` para `.env` e preencher os valores.
2. `make dev-up`

| Comando | O que faz |
|---|---|
| `make dev-up` / `dev-restart` / `dev-logs` | ambiente de desenvolvimento |
| `make dev-migrate` | cria e aplica migrations |
| `make build` / `push` / `pull` / `up` / `migrate` / `restart` | produção |
| `make down` | para tudo |
| `make psql` / `make bkp BKP_DIR=<dir>` | banco e backup |
| `make bkp-check BKP_DIR=<dir>` | restaura o último backup em um local de teste e confere os arquivos |
| `make lint` / `make test` | qualidade |

## Uso pela aplicação

Com um token gerado no painel (guardado em `STORAGE_TOKEN`):

```bash
# envia; a resposta traz "url", o link público do arquivo
curl -H "Authorization: Bearer $STORAGE_TOKEN" -F "file=@foto.png" http://localhost:3021/v1/files
```

Pastas em `/v1/folders`, arquivos em `/v1/files` (detalhes no Swagger, em `/docs`). `PUBLIC_URL` define o endereço que
aparece nos links: em produção, o domínio do painel, que repassa `/files/` para a API.

## Publicação

Passo a passo em [docs/publicacao.md](docs/publicacao.md).
