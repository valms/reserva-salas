# Diário de bordo do grupo

Uma entrada por aula. Vale 20% da nota e é avaliado pela **honestidade**, não pela ausência de erro.
Quem não registra o erro, repete o erro.

- **Grupo:** Valmar Júnior (individual, sem equipe)
- **Tema do projeto:** reserva-salas
- **Ferramenta(s):** Claude Code (Opus 5.5). A pedido do aluno, os labs foram executados pelo agente; os subagentes rodaram com contexto separado.

---

## Entrada N · Aula N · <data>

**O que pedimos ao agente (os 3 prompts mais importantes, copiados):**
1. …

**3 acertos do agente:**
- …

**Erros do agente (pelo menos 1, com evidência):**
- … → virou a lição `docs/licoes/L-NN-….md`

**O que nós decidimos (e o agente não podia decidir):**
- …

**Custo e tempo:** <custo da sessão (/cost no Claude Code, ou o painel da ferramenta)> · <minutos>

**O que faríamos diferente:**
- …

## Entrada 1 · Aula 1 · 2026-12-17

**O que pedimos ao agente (os 3 prompts mais importantes, copiados):**
1. "faca todos os labs e entregue. n tenho equipe" (pedido do aluno que iniciou o trabalho)
2. Ao revisor: "Assuma o papel descrito em `.claude/agents/revisor.md` [...] revisar a mudança ainda não commitada contra a SPEC-001, foco no CA-3. Rode `npm test`."
3. "clona neste repo e faca o q recomendou" (criar o repositório a partir do template)

**3 acertos do agente:**
- Reproduziu o defeito antes de mexer em código: POST com início em 2025 devolveu 201.
- O teste veio antes e falhou (`actual: 201, expected: 400`); depois, uma linha em `src/reservas.js` deixou tudo verde.
- Provou a borda: com `<=` no lugar de `<`, só o teste "começa exatamente agora" quebrou.

**Erros do agente (pelo menos 1, com evidência):**
- Disse que `npm run hooks:git` tinha "ligado o pre-commit" sem conferir se o hook rodava. No primeiro commit o git avisou: `hint: The '.githooks/pre-commit' hook was ignored because it's not set as executable`. O "commit com portão" passou sem portão. Correção: `git update-index --chmod=+x .githooks/pre-commit` (commit 3ec5d54). → virou a lição `docs/licoes/L-01-portao-nao-conferido.md` (Lab 4).
- Antes do lab, criou um ADR que ninguém pediu, e o aluno perguntou "eh pedido adr?". O PDF não pede ADR em nenhuma entrega; o arquivo foi removido.

**O que nós decidimos (e o agente não podia decidir):**
- Trabalhar individualmente, com o código como submódulo do repositório de anotações (decisão do aluno).
- A regra "começar exatamente agora não é passado" já estava decidida na SPEC-001; o agente só a testou.

**Custo e tempo:** custo não medido (o `/cost` não fica disponível para o agente nesta sessão) · cerca de 15 min de agente

**O que faríamos diferente:**
- Conferir que cada portão realmente dispara (provocar uma falha) antes de confiar nele.
