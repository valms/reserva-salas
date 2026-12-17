# /revisar-spec SPEC-002 · rodada 1 (rascunho, commit 255a81b)

Subagente com contexto limpo, seguindo `.claude/commands/revisar-spec.md`. **Nota: 6/10.**

## Critérios não testáveis
- CA-3: "continua ativa", mas o estado "ativa" não existe; a reserva não tem `situacao`.
- CA-1: "reserva futura" não diz em relação a quê; faltam o `agora` e o horário.
- Todos: falta o contrato HTTP (método, rota) e de onde vem a identidade de quem cancela.
- CA-2: depende do CA-2 da SPEC-001 (ainda TODO); hoje passaria sem código, um falso verde. Acrescentar: com a reserva ativa, 409.

## Ambiguidades
1. Rota e identidade. 2. Pode cancelar reserva já começada ou terminada? Com qual status? 3. A cancelada some da lista ou fica? (sair do array repete ids). 4. Comparação do nome (maiúsculas, espaços). 5. 403 ou 404 para reserva de outra pessoa.

## Casos de borda esquecidos
Cancelar duas vezes; sem `responsavel`; id não numérico; reserva em andamento ou terminada (`inicio == agora`); cancelada que se sobrepõe só em parte; várias canceladas e depois uma ativa.

## Escopo
Registrar o pré-requisito (CA-2 da SPEC-001) e o campo novo `situacao`. Mandar para fora de escopo: auditoria, filtro de canceladas, cancelamento parcial, cancelamento em lote, identidade real.

## Nota: 6/10
O problema está claro e o formato Dado/Quando/Então está certo, mas faltam o contrato e o estado "ativa", e as perguntas abertas mudam o comportamento.
