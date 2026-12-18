# L-04 · Arquivos de um card entraram no PR de outro

- **Data e lab:** 17/12, desafios das aulas 1 e 2
- **Ferramenta e modelo:** Claude Code, Opus 5.5

**O que aconteceu (com evidência):** a SPEC-003, a SPEC-004 e o `critico.md` estavam no stage da branch `extra/aula-2`, sem commit. O agente trocou para `extra/aula-1`, o stage foi junto, e o `git commit -a` seguinte colocou os três arquivos no PR #9. Quem pegou foi a revisão por IA do CI ("o PR também traz SPEC-003, SPEC-004 e critico.md"); o PR #10 tinha ficado só com um arquivo de crítica.

**Esperado:** cada PR com os arquivos do seu card.

**Por que aconteceu:** troca de branch com o stage sujo, e nenhum portão comparava os arquivos do diff com o escopo do PR.

**Sugestão:** o revisor confere que cada arquivo do diff pertence à SPEC ou ao card do PR; quem trabalha em paralelo usa uma worktree por card.

**Virou regra?** sim: item 4 do `.claude/agents/revisor.md`. Prática adotada, mas ainda sem portão: na aula 4, cada card em paralelo usou uma worktree.
