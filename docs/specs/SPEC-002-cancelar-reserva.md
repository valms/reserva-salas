# SPEC-002 · Cancelar reserva

- **Situação:** rascunho
- **Dono:** coordenação do curso

## Problema
Quando um professor desiste de uma aula, a reserva continua ocupando a sala. Hoje ele precisa
pedir à secretaria por e-mail, e muitas vezes não pede: a sala fica vazia enquanto outra turma
procura lugar.

## Quem usa
Professores (cancelam as próprias reservas). Cerca de 80 professores, 3 salas.

## Critérios de aceite
- **CA-1** · Dado uma reserva futura de prof.ana, quando prof.ana a cancela, então recebe 200 e a reserva passa a ter `situacao: "cancelada"`.
- **CA-2** · Dado uma reserva cancelada no lab-1 das 14h às 16h, quando outra pessoa pede o lab-1 das 14h às 16h, então a reserva é criada (201).
- **CA-3** · Dado uma reserva de prof.ana, quando prof.bruno tenta cancelá-la, então recebe 403 e a reserva continua ativa.
- **CA-4** · Dado um id que não existe, quando alguém tenta cancelar, então recebe 404.

## Fora de escopo
Secretaria cancelar qualquer reserva, login, notificação por e-mail, motivo do cancelamento, desfazer cancelamento.

## Riscos e perguntas
- Sem login, quem cancela é identificado só pelo nome em `responsavel`. Qualquer um pode se passar por outro.
- A reserva cancelada some da lista ou fica no histórico?
- Dá para cancelar uma reserva que já começou?
