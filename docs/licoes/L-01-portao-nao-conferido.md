# L-01 · O portão foi dado como ligado sem ninguém ver ele bloquear

- **Data e lab:** 17/12, Lab 1 (e Lab 3)
- **Ferramenta e modelo:** Claude Code, Opus 5.5

**O que aconteceu (com evidência):** depois de `npm run hooks:git`, o agente disse "ligou o pre-commit". No primeiro commit o git avisou: `hint: The '.githooks/pre-commit' hook was ignored because it's not set as executable`. O commit `af7bb7b` entrou sem portão. No Lab 3 aconteceu de novo, de outro jeito: o hook do Claude Code não estava carregado, porque a sessão foi aberta fora de `reserva-salas/`.

**Esperado:** o portão bloquear um commit com teste vermelho desde o primeiro commit.

**Por que aconteceu:** o template guardou `.githooks/pre-commit` com modo 100644, e ninguém provocou uma falha para ver o portão funcionar.

**Sugestão:** todo portão novo é provado com uma falha provocada antes de ser dado como ligado.

**Virou regra?** sim: "nunca faça" no `AGENTS.md` (PR #2) e `chmod +x` versionado (commit 3ec5d54).
