# Publicação

O que já está no repositório: GitHub Actions (`.github/workflows/deploy.yml`), nginx (`deploy/storage.guismith.com`),
backup (`make bkp`) e conferência da restauração (`make bkp-check`). O que falta é feito fora deste computador.

## 1. Antes do primeiro deploy

- [ ] Criar o repositório `storage` no GitHub e enviar `main` e `develop`.
- [ ] Criar `guismith/storage-api` e `guismith/storage-front` no Docker Hub.
- [ ] No GitHub: variáveis `DOCKER_USERNAME`, `VPS_USERNAME`, `VPS_IP`; segredos `DOCKER_TOKEN`, `VPS_SSH_PKEY`.
- [ ] Registrar os segredos de produção no `security-inventory`.
- [ ] Apontar o DNS do domínio para a VPS.

## 2. Na VPS

- [ ] Clonar em `/opt/projects/storage` e criar o `.env` a partir do `.env.example`, com senhas novas,
      `PUBLIC_URL=https://storage.guismith.com` e `MAX_UPLOAD_MB=100`.
- [ ] `sudo chown -R 1000:1000 uploads`: a API roda com o uid 1000 e precisa gravar ali.
- [ ] Criar o comando de deploy `storage` (o Actions o chama por SSH), por exemplo:
      `cd /opt/projects/storage && git pull --ff-only && make up`.
- [ ] Gerar o certificado antes (`certbot certonly`), porque o arquivo do nginx já aponta para ele.
- [ ] Copiar `deploy/storage.guismith.com` para `/etc/nginx/sites-available/` e ativar. Requer nginx 1.25.1 ou mais novo
      (`http2 on`).

## 3. Depois de no ar

- [ ] Entrar no painel, criar a aplicação do kanban, ajustar o tamanho máximo e gerar o token.
- [ ] Incluir `storage` no VPS Backup (branch `feature/storage` daquele repositório). Só depois do deploy: antes disso o
      backup termina com erro por não achar o projeto.
- [ ] `make bkp BKP_DIR=/tmp/storage-bkp && make bkp-check BKP_DIR=/tmp/storage-bkp`, e apagar a pasta.

## 4. Virada do kanban

A branch `feature/storage` do kanban faz o envio e a exclusão pelo Storage.

- [ ] No `.env` do kanban: `STORAGE_URL=https://storage.guismith.com/api` e `STORAGE_TOKEN`.
- [ ] Publicar. O kanban aplica a migration ao subir; ela só acrescenta a coluna `id_storage`.
- [ ] Conferir um anexo e uma foto de perfil.

Arquivos antigos continuam abrindo enquanto o OperaFR estiver ligado. **Quando ele for desligado, deixam de abrir**
(não há migração).

## Volta atrás

Republicar o kanban anterior, com o OperaFR ligado. A coluna `id_storage` pode ficar.
