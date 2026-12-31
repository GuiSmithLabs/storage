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
| `make lint` / `make test` | qualidade |
