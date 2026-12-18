# SPEC-004 · Reservar sala toda semana

- **Situação:** revisada pelo `critico` (6/10 → reescrita aplicada; desafio da aula 2; sem implementação)
- **Dono:** coordenação do curso

## Problema
Um professor com aula toda terça das 14h às 16h precisa fazer 18 reservas iguais no semestre.
Ele esquece algumas, e outra turma ocupa a sala justamente na semana em que ele não reservou.

## Quem usa
Professores com disciplina semanal (a maioria dos 80). 3 salas.

## Contrato
`POST /reservas/semanal` com `{ sala, inicio, fim, responsavel, ate }`: repete o horário de `inicio`/`fim` toda semana até a data `ate` (inclusive).

## Critérios de aceite
- **CA-1** · Dado `agora` = 2026-11-30T10:00-03:00 e o lab-1 livre, quando peço a semanal com `inicio` 2026-12-01T14:00-03:00, `fim` 16:00 e `ate` 2026-12-22, então recebo 201 com `{ reservas: [...] }`: 4 reservas ativas, em 01/12, 08/12, 15/12 e 22/12, às 14:00-03:00.
- **CA-2** · Dado uma reserva de outra pessoa no lab-1 em 15/12 às 15h, quando peço a mesma semanal, então recebo 409, **nenhuma** das 4 reservas é criada, e `erro` contém `2026-12-15`.
- **CA-3** · Dado `ate` exatamente 20 semanas depois de `inicio`, quando peço a semanal, então recebo 201 com 21 reservas. Com `ate` 20 semanas e 1 dia depois, recebo 400 e `erro` cita "20 semanas".
- **CA-4** · Dado `ate` antes de `inicio`, quando peço a semanal, então recebo 400 e `erro` cita as duas datas.
- **CA-5** · Dado `ate` no mesmo dia de `inicio`, quando peço a semanal, então recebo 201 com 1 reserva.
- **CA-6** · Dado `inicio` antes de `agora`, quando peço a semanal, então recebo 400 (CA-3 da SPEC-001) e nenhuma reserva é criada.

## Casos de borda (pensados antes do código)
1. `ate` antes de `inicio` → CA-4.
2. `ate` no mesmo dia de `inicio` → CA-5.
3. Feriado → **fora de escopo**: não temos calendário de feriados.
4. Mudança de horário de verão no meio do período → hoje o Brasil não tem horário de verão; se voltar, o horário local é o que vale.
5. Cada ocorrência segue as regras da SPEC-001: passado (CA-6), conflito (CA-2) e duração máxima de 4 h (CA-5 da SPEC-001, desafio da aula 1).

## Fora de escopo
O que **não** entra agora, mesmo parecendo parte disto:
- cancelar a série inteira ou "esta e as próximas" (a SPEC-002 cancela uma ocorrência por vez);
- editar a série;
- repetição diferente de semanal (quinzenal, mensal, dias úteis);
- feriados e recesso;
- reservar mesmo com conflito, pulando as semanas ocupadas (é tudo ou nada, CA-2).

## Riscos e perguntas
- Tudo ou nada (CA-2) é melhor que criar as semanas livres? (Decidido: tudo ou nada; criar pela metade é o problema que esta SPEC quer resolver.)
