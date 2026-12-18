# SPEC-003 · Listar a agenda do dia por sala

- **Situação:** implementada (`agendaDoDia` em `src/reservas.js`, rota `GET /agenda`; testes `SPEC-003 CA-n` em `test/reservas.test.js` e `test/app.test.js`)
- **Dono:** secretaria

## Problema
A secretaria abre o dia sem saber quais salas estão ocupadas e quando. Hoje ela procura e-mails
para montar a agenda à mão, e um professor chega à sala achando que ela está livre.

## Quem usa
Secretaria (todo dia de manhã) e professores (antes de reservar). 3 salas.

## Contrato
`GET /agenda?data=2026-12-01`. Datas e horas no fuso `-03:00`.

## Critérios de aceite
- **CA-1** · Dado reservas ativas de 01/12 no lab-1 das 16h às 18h e das 14h às 15h, e no auditório das 9h às 11h, quando faço `GET /agenda?data=2026-12-01`, então recebo 200 com `[{ sala: "lab-1", reservas: [14h, 16h] }, { sala: "lab-2", reservas: [] }, { sala: "auditorio", reservas: [9h] }]`: salas na ordem de `GET /salas`, reservas ordenadas por `inicio`.
- **CA-2** · Dado uma reserva cancelada no dia, quando peço a agenda, então ela não aparece.
- **CA-3** · Dado um pedido sem `data` ou com `data=01/12/2026`, quando peço a agenda, então recebo 400 e `erro` cita o formato `AAAA-MM-DD`.
- **CA-4** · Dado `data=2026-02-30`, quando peço a agenda, então recebo 400 e `erro` diz que a data 2026-02-30 não existe.

## Fora de escopo
Agenda da semana ou do mês, horários livres calculados, exportar para calendário, filtrar por professor.

## Riscos e perguntas
- Reserva que atravessa a meia-noite aparece nos dois dias? (Hoje não acontece: o limite é 4 h e não há aula de madrugada. Decidir quando acontecer.)
- Formato de cada sala na resposta? Decidido no plano do card B: `{ sala: <id>, reservas }`, com os objetos de reserva completos (como em `GET /reservas`), ordenados por `inicio`.
- O que conta como reserva "do dia"? Decidido no plano do card B: `inicio` dentro de `[dataT00:00:00-03:00, +24h)`. Reserva sem `situacao` conta como ativa; canceladas ficam fora. Data no passado é aceita.
