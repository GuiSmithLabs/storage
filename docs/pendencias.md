# Pendências para discutir

## Tamanho das pastas (anotado em 31/12/2026)

Hoje a lista mostra `-` no tamanho de uma pasta, mesmo com arquivos dentro. Só o arquivo guarda o tamanho (`files.size`).
Falta decidir como obter o da pasta. Nada foi implementado.

**A combinar:** o tamanho inclui as subpastas? (proposta: sim)

| Opção | Como funciona | A favor | Contra |
|---|---|---|---|
| Calcular ao listar | Uma consulta soma os arquivos da pasta e das subpastas (consulta recursiva no PostgreSQL) | Nada novo no banco, nunca fica errado | Fica mais lento com muitos arquivos |
| Guardar na pasta | Coluna de tamanho em `folders`, atualizada na mesma transação de enviar, excluir e mover | Listagem rápida | Toda operação precisa atualizar a pasta e as de cima; precisa de um cálculo inicial e pode divergir por erro |

**Proposta inicial:** calcular ao listar. No volume atual é suficiente, e dá para passar a guardar depois sem mudar a tela.

Ponto de atenção: `files.size` é um inteiro de 32 bits. A soma precisa ser feita em 64 bits, e uma coluna na pasta teria
de ser `BigInt`.
