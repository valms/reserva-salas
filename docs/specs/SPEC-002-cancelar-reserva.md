# SPEC-002 · Cancelar reserva

- **Situação:** implementada no Lab 4 (CA-1 a CA-7 com teste, `npm test` verde) · decisões aceitas pelo aluno em 17/12
- **Dono:** coordenação do curso
- **Pré-requisito:** CA-2 da SPEC-001 (conflito de horário, Lab 3)

## Problema
Quando um professor desiste de uma aula, a reserva continua ocupando a sala. Hoje ele precisa
pedir à secretaria por e-mail, e muitas vezes não pede: a sala fica vazia enquanto outra turma
procura lugar.

## Quem usa
Professores (cancelam as próprias reservas) e secretaria (cancela qualquer reserva, ex.: sala em manutenção). Cerca de 80 professores, 3 salas.

## Contrato
- `POST /reservas/:id/cancelar` com corpo `{ "responsavel": "prof.ana" }`.
- Toda reserva nasce com `situacao: "ativa"`. O cancelamento muda para `"cancelada"`; a reserva **continua** em `GET /reservas`.
- Ordem das verificações: 400 (falta `responsavel`) → 404 (id) → 403 (outra pessoa) → 409 (já cancelada) → 409 (já começou).
- `responsavel` vazio, só com espaços ou que não é texto conta como faltando (400).
- Nos exemplos, `agora` = 2026-12-01T10:00-03:00 e a reserva de prof.ana é no lab-1, das 14h às 16h do mesmo dia.

## Critérios de aceite
- **CA-1** · Dado uma reserva ativa de prof.ana que ainda não começou, quando prof.ana pede o cancelamento, então recebe 200 com a reserva e `situacao: "cancelada"`, e `GET /reservas` mostra a reserva cancelada.
- **CA-2** · Dado uma reserva **cancelada** no lab-1 das 14h às 16h, quando outra pessoa pede o lab-1 das 14h às 16h, então recebe 201. Se a reserva estiver **ativa**, recebe 409.
- **CA-3** · Dado uma reserva de prof.ana, quando prof.bruno pede o cancelamento, então recebe 403, `erro` contém `prof.ana`, e a reserva continua `"ativa"`.
- **CA-4** · Dado o id `99` (não existe) ou `abc`, quando alguém pede o cancelamento, então recebe 404 e `erro` contém `não encontrada`.
- **CA-5** · Dado uma reserva que já começou (`inicio <= agora`), quando prof.ana pede o cancelamento, então recebe 409 e `erro` contém `já começou`. Começar exatamente agora conta como começada.
- **CA-6** · Dado uma reserva já cancelada, quando prof.ana pede o cancelamento de novo, então recebe 409 e `erro` contém `já está cancelada`.
- **CA-7** · Dado um pedido sem `responsavel` (ou com o campo vazio), quando chega o cancelamento, então recebe 400 e `erro` contém `responsavel`.
- **CA-8** · Dado uma reserva ativa de prof.ana que ainda não começou, quando `responsavel: "secretaria"` pede o cancelamento, então recebe 200 com `situacao: "cancelada"`. A secretaria segue as demais regras: reserva já cancelada ou já começada continua dando 409 (CA-5, CA-6).

## Fora de escopo
Login e verificação real de identidade, notificação por e-mail,
motivo do cancelamento, desfazer cancelamento, auditoria (quem cancelou e quando), cancelar só parte
do horário, cancelar várias reservas de uma vez, filtro de canceladas na listagem.

## Riscos e perguntas
Decisões tomadas pelo agente no Lab 2, a pedido do aluno (trabalho individual). O aluno revisou o resumo das quatro decisões e delegou o aceite ("faça os outros pontos da melhor maneira", 17/12):
- Secretaria (CA-8, desafio da aula 4): identificada pelo texto exato `secretaria` em `responsavel`. Mesmo risco aceito da identidade sem login.
- Identidade: compara `responsavel` de forma exata (`prof.ana` ≠ `Prof.Ana`). Risco aceito: sem login, qualquer um pode se passar por outro.
- Histórico: a reserva cancelada fica na lista com `situacao`. Assim os ids (`reservas.length + 1`) não se repetem.
- Reserva começada ou terminada não é cancelada (409). Começar exatamente agora conta como começada (`inicio <= agora`).
- Reserva de outra pessoa devolve 403 e não 404: não há o que esconder, a lista já é pública.
