# Fase 5: Virada

> Decisão do dono (31/12/2026): o kanban e o VPS Backup não são alterados a partir deste projeto. Os itens sobre eles
> ficam como passos manuais; ver `publicacao.md`.

**Objetivo:** publicar o Storage, guardar backup e passar o kanban a usá-lo.
**Depende de:** fase 4.

## Passos

1. **Imagens de produção:** `guismith/storage-api` e `guismith/storage-front`.
2. **GitHub Actions:** testes, build, push e deploy na VPS, como no Notifier. O usuário `deploy` da VPS já chama `deploy-project storage`.
3. **nginx e domínio** (`storage.guismith.com`): `/api/` para a API sem o prefixo, `/files/` para a API, o resto para o front; HTTPS; limite de tentativas de login (`limit_req`); `client_max_body_size` de acordo com `MAX_UPLOAD_MB`.
4. **Backup:** `scripts/backup.sh`, chamado por `make bkp BKP_DIR=…`, salva o banco e depois os arquivos (sem `uploads/tmp`) e falha se qualquer parte falhar.
5. **VPS Backup:** incluir `storage` em `config.yml`. O backup é montado em `/tmp`, então o espaço livre precisa acompanhar o tamanho dos arquivos.
6. **Restaurar o backup em um local de teste** antes de confiar nele.
7. **Kanban:** envio em multipart com `Authorization: Bearer`, gravar a URL completa recebida, excluir pelo novo ID (`id_opera` é inteiro hoje e precisa virar texto), ajustar variáveis de ambiente.
8. Desligar o OperaFR depois de validar.

## Atenção

Sem migração, **as imagens e os anexos já gravados no kanban param de abrir** quando o OperaFR for desligado.

## Volta atrás

Manter o OperaFR ligado e reverter o ajuste do kanban.

## Pronto quando

O kanban envia e mostra arquivos pelo Storage em produção e um backup restaurado foi conferido.
