# SPEC-001 · Reservar sala

- **Situação:** aprovada · CA-1 a CA-6 prontos (CA-4 e CA-5: desafios da aula 1; CA-6: desafio da aula 3)
- **Dono:** coordenação do curso

## Problema
Professores reservam salas por e-mail com a secretaria. Toda semana há duas turmas marcadas
na mesma sala e no mesmo horário, e a aula começa com 15 minutos de improviso.

## Quem usa
Professores (fazem a reserva) e secretaria (consulta a agenda). Cerca de 80 professores, 3 salas.

## Critérios de aceite
- **CA-1** · Dado uma sala livre, quando reservo das 14h às 16h, então a reserva é criada (201).
- **CA-2** · Dado uma reserva no lab-1 das 14h às 16h, quando outra pessoa pede o lab-1 das 15h às 17h,
  então recebe 409 com a mensagem do conflito. Horário encostado (16h às 18h) **não** é conflito.
  Outra sala no mesmo horário **não** é conflito.
- **CA-3** · Dado o horário atual, quando peço uma reserva que começa no passado, então recebo 400, e a mensagem diz a hora atual e o que fazer.
- **CA-4** · Dado reservas no lab-1 e no lab-2, quando peço `GET /reservas?sala=lab-1`, então recebo 200 só com as do lab-1. Sala que não existe no filtro devolve 404.
- **CA-5** · Dado uma sala livre, quando peço uma reserva com mais de 4 horas, então recebo 400 dizendo o limite. Exatamente 4 horas é aceito.
- **CA-6** · Dado o lab-1 com capacidade 30, quando peço uma reserva com `pessoas: 31`, então recebo 400 e `erro` cita a capacidade 30. Com `pessoas: 30`, a reserva é criada. `pessoas` é opcional; se vier, precisa ser um inteiro maior que zero (senão, 400).

## Mudanças vindas de outras SPECs
- SPEC-002: toda reserva nasce com `situacao: "ativa"`, e o conflito (CA-2) ignora as reservas canceladas.

## Fora de escopo
Cancelamento (SPEC-002), reserva recorrente, aprovação, notificação por e-mail, login.

## Riscos e perguntas
- Ordem das verificações ao criar: campos (400) → sala (404) → datas válidas e fim depois do início (400) → mais de 4 h (400) → pessoas (400) → passado (400) → conflito (409).
- Duração máxima: por que 4 horas? (Decidido: um turno de aula; 4 h exatas cabem, porque o limite é "mais de 4 h".)
- Fuso horário: todas as datas em ISO 8601 com fuso (ex.: `-03:00`).
- Reserva que começa agora, neste minuto, é passado? (Decidido: só é passado se `inicio < agora`.)
