# SPEC-004 · Reservar sala toda semana

- **Situação:** rascunho (desafio da aula 2; sem implementação)
- **Dono:** coordenação do curso

## Problema
Um professor com aula toda terça das 14h às 16h precisa fazer 18 reservas iguais no semestre.
Ele esquece algumas, e outra turma ocupa a sala justamente na semana em que ele não reservou.

## Quem usa
Professores com disciplina semanal (a maioria dos 80). 3 salas.

## Contrato
`POST /reservas/semanal` com `{ sala, inicio, fim, responsavel, ate }`: repete o horário de `inicio`/`fim` toda semana até a data `ate` (inclusive).

## Critérios de aceite
- **CA-1** · Dado o lab-1 livre nas terças de dezembro, quando peço a reserva semanal das 14h às 16h de 01/12 até 22/12, então recebo 201 com 4 reservas, uma por terça.
- **CA-2** · Dado uma reserva de outra pessoa no lab-1 em 15/12 às 15h, quando peço a mesma semanal, então recebo 409, **nenhuma** das 4 reservas é criada, e `erro` cita a data 15/12.
- **CA-3** · Dado `ate` mais de 20 semanas depois de `inicio`, quando peço a semanal, então recebo 400 citando o limite de 20 semanas.

## Casos de borda (pensados antes do código)
1. `ate` antes de `inicio` → 400.
2. `ate` no mesmo dia de `inicio` → uma reserva só (é aceito).
3. Feriado → **fora de escopo**: não temos calendário de feriados.
4. Mudança de horário de verão no meio do período → hoje o Brasil não tem horário de verão; se voltar, o horário local é o que vale.
5. Cada ocorrência segue as regras da SPEC-001 (passado, 4 h, conflito).

## Fora de escopo
O que **não** entra agora, mesmo parecendo parte disto:
- cancelar a série inteira ou "esta e as próximas" (a SPEC-002 cancela uma ocorrência por vez);
- editar a série;
- repetição diferente de semanal (quinzenal, mensal, dias úteis);
- feriados e recesso;
- reservar mesmo com conflito, pulando as semanas ocupadas (é tudo ou nada, CA-2).

## Riscos e perguntas
- Tudo ou nada (CA-2) é melhor que criar as semanas livres? (Decidido: tudo ou nada; criar pela metade é o problema que esta SPEC quer resolver.)
