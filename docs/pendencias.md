# Pendências para discutir

## Tamanho das pastas e das aplicações (decidido e implementado em 31/12/2026)

O total fica guardado em `folders.size` e `projects.size`, atualizado pela API na mesma transação do envio,
da exclusão e da mudança de pasta. A alternativa de gatilho no banco foi descartada por esconder a regra.

- A pasta inclui as subpastas.
- Cada mudança de arquivos ou pastas trava a aplicação por um instante, para os totais não divergirem.
- Se algo mexer no banco por fora da API, `make recalc-sizes` refaz os totais a partir dos arquivos.
