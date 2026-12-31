# Publicação

O que já está no repositório: GitHub Actions (`.github/workflows/deploy.yml`), nginx (`deploy/storage.guismith.com`),
backup (`make bkp`) e conferência da restauração (`make bkp-check`). O que falta é feito fora deste computador.

## 1. Antes do primeiro deploy

- [ ] Criar o repositório `storage` no GitHub e enviar `main` e `develop`.
- [ ] Criar `guismith/storage-api` e `guismith/storage-front` no Docker Hub.
- [ ] No GitHub: variáveis `DOCKER_USERNAME`, `VPS_USERNAME` (`deploy`), `VPS_IP`; segredos `DOCKER_TOKEN`, `VPS_SSH_PKEY`.
- [ ] Registrar os segredos de produção no `security-inventory`.
- [ ] Apontar o DNS do domínio para a VPS.

## 2. Na VPS

- [ ] Clonar em `/opt/projects/storage` e criar o `.env` a partir do `.env.example`, com senhas novas,
      `PUBLIC_URL=https://storage.guismith.com` e `MAX_UPLOAD_MB=100`.
- [ ] `sudo chown -R 1000:1000 uploads`: a API roda com o uid 1000 e precisa gravar ali.
- [ ] Nada a criar para o deploy: o usuário `deploy` já chama `deploy-project storage`, que faz `git pull` da `main`
      e `make up`. O repositório precisa ser público (ou a VPS ter credencial de leitura).
- [ ] Gerar o certificado antes (`certbot certonly`), porque o arquivo do nginx já aponta para ele.
- [ ] Copiar `deploy/storage.guismith.com` para `/etc/nginx/sites-available/` e ativar. Requer nginx 1.25.1 ou mais novo
      (`http2 on`).

## 3. Depois de no ar

- [ ] Entrar no painel, criar a primeira aplicação e gerar o token.
- [ ] Incluir `storage` em `projects`, no `config.yml` do VPS Backup. Só depois do deploy: antes disso o backup termina
      com erro por não achar o projeto.
- [ ] `make bkp BKP_DIR=/tmp/storage-bkp && make bkp-check BKP_DIR=/tmp/storage-bkp`, e apagar a pasta.

## Aplicações que hoje usam o OperaFR

Cada uma é ajustada no próprio repositório, fora deste projeto. Envio: `POST https://storage.guismith.com/api/v1/files`
(multipart, campo `file`), com `Authorization: Bearer <token>`; a resposta traz o `id` e a `url`.
Exclusão: `DELETE /api/v1/files/<id>`.

Arquivos antigos continuam abrindo enquanto o OperaFR estiver ligado. **Quando ele for desligado, deixam de abrir**
(não há migração).
