# Fase 4: Painel de arquivos

**Objetivo:** organizar pastas e arquivos pelo navegador, sempre sabendo onde se está.
**Depende de:** fase 3.

## Passos

1. Clients e hooks de pastas e arquivos.
2. Tela `/browse/?projectId=…&folderId=…`: escolha da aplicação, pastas e arquivos da pasta atual.
3. Trilha de navegação com os nomes (aplicação e pastas). Recarregar ou compartilhar a URL abre o mesmo lugar.
4. Criar e renomear pasta; enviar um ou vários arquivos (botão e arrastar para a área), com progresso.
5. **Mover para…** com seleção da pasta de destino, para pastas e arquivos.
6. Copiar link público, baixar, ver imagem, excluir com confirmação.
7. Histórico de pasta e arquivo; o histórico da aplicação mostra também as exclusões.

As rotas do painel não usam `/files` nem `/api`, reservadas para a API. Como o front é estático, os identificadores vão depois do `?`.

## Testes

Montagem da URL e da trilha, hooks de envio e de mover, mensagens de erro (pasta não vazia, arquivo grande).

## Pronto quando

Dá para criar pastas, enviar uma imagem, movê-la, copiar o link e excluir tudo pelo navegador.
