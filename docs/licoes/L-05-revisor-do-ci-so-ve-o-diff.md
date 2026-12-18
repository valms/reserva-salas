# L-05 · O revisor do CI só vê o diff e repete falsos positivos

- **Data e lab:** 17/12, desafios da aula 3 (PR #11)
- **Ferramenta e modelo:** revisão por IA no GitHub Actions (`claude -p`, assinatura Pro)

**O que aconteceu (com evidência):** o PR #11 foi BLOQUEADO duas vezes pelos mesmos dois achados: "o teste usa o relógio real" (o `app.test.js` fixa `agora` na linha 11, fora do diff) e "mudança no workflow sem pedido" (o pedido estava na descrição do PR, que o revisor não recebe). O check de testes estava verde.

**Esperado:** o revisor julgar com o contexto que uma pessoa teria: os arquivos inteiros e a descrição do PR.

**Por que aconteceu:** o `revisao-ia.yml` manda só as instruções, as SPECs e o diff.

**Sugestão:** mandar também a descrição do PR (por variável de ambiente) e o conteúdo inteiro dos arquivos alterados em `src/` e `test/`.

**Virou regra?** não, ainda. O agente tentou mudar o revisor dentro do próprio PR bloqueado e o controle de permissões recusou, com razão: seria ajustar o fiscal para aprovar o próprio trabalho. O aluno fez o merge do PR #11 no portão humano. A mudança no workflow fica para um PR próprio, revisado antes de valer.
