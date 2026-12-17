# L-03 · O planejador trabalhou numa versão velha da SPEC

- **Data e lab:** 17/12, Lab 2
- **Ferramenta e modelo:** Claude Code, Opus 5.5 (subagentes em paralelo)

**O que aconteceu (com evidência):** a segunda rodada do `/revisar-spec` e o planejador rodaram em paralelo. O planejador propôs "sem trim" para `responsavel`; a SPEC, corrigida logo depois, decidiu que só espaços conta como faltando (400). O plano precisou de notas de ajuste no topo (`docs/planos/SPEC-002-plano.md`).

**Esperado:** o plano sair da versão final da SPEC.

**Por que aconteceu:** pressa em paralelizar etapas que dependem uma da outra.

**Sugestão:** a etapa `contrato` do fluxo só começa com a SPEC "aprovada" e depois da última crítica.

**Virou regra?** sim: entrada da etapa `contrato` em `docs/fluxo.yaml` (commit do Lab 4).
