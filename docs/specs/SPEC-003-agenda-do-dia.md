# SPEC-003 · Listar a agenda do dia por sala

- **Situação:** rascunho (desafio da aula 2; sem implementação)
- **Dono:** secretaria

## Problema
A secretaria abre o dia sem saber quais salas estão ocupadas e quando. Hoje ela procura e-mails
para montar a agenda à mão, e um professor chega à sala achando que ela está livre.

## Quem usa
Secretaria (todo dia de manhã) e professores (antes de reservar). 3 salas.

## Contrato
`GET /agenda?data=2026-12-01`. Datas e horas no fuso `-03:00`.

## Critérios de aceite
- **CA-1** · Dado reservas ativas no lab-1 às 14h e no auditório às 9h do dia 01/12, quando peço a agenda de 01/12, então recebo 200 com as 3 salas, cada uma com suas reservas do dia em ordem de início (sala sem reserva aparece com lista vazia).
- **CA-2** · Dado uma reserva cancelada no dia, quando peço a agenda, então ela não aparece.
- **CA-3** · Dado um pedido sem `data` ou com `data=01/12/2026`, quando peço a agenda, então recebo 400 e `erro` cita o formato `AAAA-MM-DD`.

## Fora de escopo
Agenda da semana ou do mês, horários livres calculados, exportar para calendário, filtrar por professor.

## Riscos e perguntas
- Reserva que atravessa a meia-noite aparece nos dois dias? (Hoje não acontece: o limite é 4 h e não há aula de madrugada. Decidir quando acontecer.)
