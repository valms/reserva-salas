# L-02 · Teste novo que nasce verde por casar com uma resposta genérica

- **Data e lab:** 17/12, Lab 4 (e Lab 2)
- **Ferramenta e modelo:** Claude Code, Opus 5.5 (subagente construtor)

**O que aconteceu (com evidência):** o teste HTTP do CA-4 da SPEC-002 (`POST /reservas/abc/cancelar` → 404, `erro` contém `não encontrada`) passou **antes** de existir a rota: o 404 genérico "Rota não encontrada" casava com a regex. O construtor percebeu e reforçou o teste para exigir o id na mensagem. No Lab 2, a crítica da SPEC já tinha achado o mesmo padrão: o CA-2 da SPEC-002 passaria sem código, porque o conflito ainda não existia.

**Esperado:** todo teste novo de um critério novo falha antes do código.

**Por que aconteceu:** a asserção conferia uma palavra comum ("não encontrada") em vez de um dado do próprio critério (o id).

**Sugestão:** o revisor confere que cada teste novo cita um dado específico do critério e que, para status de erro, a mensagem não pode ser a genérica.

**Virou regra?** sim: item 3 do `.claude/agents/revisor.md` (commit do Lab 4).
