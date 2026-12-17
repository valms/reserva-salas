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

## Entrada 2 · Aula 2 · 2026-12-17

**O que pedimos ao agente (os 3 prompts mais importantes, copiados):**
1. Ao crítico: "Execute o comando descrito em `.claude/commands/revisar-spec.md` com $ARGUMENTS = `docs/specs/SPEC-002-cancelar-reserva.md`. Somente leitura."
2. Ao crítico, segunda rodada: "[...] Destaque só o que ainda BLOQUEIA a implementação."
3. Ao planejador: "Assuma o papel de `.claude/agents/planejador.md` [...] Planeje assumindo que o CA-2 da SPEC-001 já existe e diga como o conflito deve ignorar canceladas."

**3 acertos do agente:**
- A crítica achou um falso verde: o CA-2 da SPEC-002 passaria sem nenhum código, porque o conflito ainda não existe. Por isso o critério ganhou o lado "ativa → 409".
- O planejador achou que `Number('')` vale 0, e por isso o id é validado com `/^\d+$/`.
- O planejador sugeriu filtrar `situacao !== 'cancelada'` em vez de `=== 'ativa'`, para que reservas sem o campo continuem bloqueando.

**Erros do agente (pelo menos 1, com evidência):**
- O Passo 1 pede "SPEC sem IA", mas o rascunho foi escrito pelo agente, porque o aluno delegou o lab inteiro. O exercício de escrever sem IA não aconteceu.
- O planejador rodou em paralelo com a segunda crítica e trabalhou numa versão velha da SPEC: propôs "sem trim" para `responsavel`, e a SPEC final decidiu o contrário. A diferença está registrada no topo de `docs/planos/SPEC-002-plano.md`.

**O que nós decidimos (e o agente não podia decidir):**
- As regras de negócio (identidade exata, histórico, 409 para reserva começada, 403 em vez de 404) foram **decididas pelo agente** e marcadas na SPEC como "confirmação do aluno pendente". Esse portão humano continua aberto.
- Não houve troca entre grupos (trabalho individual).

**Custo e tempo:** custo não medido · nota da SPEC: 6/10 → 7/10 (crítica nas rodadas 1 e 2, em `docs/revisoes/`)

**O que faríamos diferente:**
- Rodar o planejador só depois da última crítica, para ele não trabalhar em cima de uma versão velha da SPEC.

## Entrada 3 · Aula 3 · 2026-12-17

**O que pedimos ao agente (os 3 prompts mais importantes, copiados):**
1. "Siga a skill escrever-teste. Escreva os testes do CA-2: sobreposição, por dentro de outra, horário encostado (NÃO é conflito) e outra sala. Mostre falhando. Não implemente." (roteiro do passo 1)
2. "Agora implemente o mínimo em src/reservas.js para todos passarem. Rode npm test inteiro." (passo 2)
3. "Em src/reservas.js, troque o < da comparação de horários por <=. Não mexa nos testes. Rode npm test." (passo 6)

**3 acertos do agente:**
- Vermelho certo: os 2 testes de conflito falharam (`201 !== 409`) e os 2 de borda nasceram verdes, protegendo o que não pode quebrar.
- Intervalos semiabertos `[inicio, fim)`; com `<=`, **só** o teste "horário encostado" quebrou.
- Os dois portões provados com falha provocada: o hook recusou a chave (código 2) e o pre-commit recusou o `.env` e o commit com teste vermelho. Evidências em `lab-3-prove-que-funciona/evidencias/` no repositório de anotações.

**Erros do agente (pelo menos 1, com evidência):**
- O hook do Claude Code (Passo 3) não estava carregado nesta sessão, que foi aberta fora de `reserva-salas/`. O agente não tentou gravar a chave de verdade, porque ela poderia ir para o disco. Provou o hook passando o JSON da ferramenta direto ao script. É a mesma lição do Lab 1: abrir o agente na pasta certa.
- A proteção da `main` não foi ligada: o GitHub devolveu 403 em repositório privado de conta gratuita. O CI vermelho do PR #4 só avisou; o merge continuava liberado. O critério "proteção da main ligada" **não foi cumprido**.

**O que nós decidimos (e o agente não podia decidir):**
- Tornar o repositório público (para liberar a proteção) ou assinar o Pro: decisão pendente do aluno.

**Custo e tempo:** custo não medido · a revisão por IA no CI foi pulada (sem `ANTHROPIC_API_KEY` no repositório)

**O que faríamos diferente:**
- Ver antes do lab se o plano da conta permite proteger a branch.
