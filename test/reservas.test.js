// Testes das regras de reserva. Cada teste cita o critério de aceite (CA) da SPEC que ele prova.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { criarReserva, cancelarReserva, listarReservas, agendaDoDia } from '../src/reservas.js';

const AGORA = new Date('2026-12-01T08:00:00-03:00');
const pedido = (extra = {}) => ({
  sala: 'lab-1',
  inicio: '2026-12-01T14:00:00-03:00',
  fim: '2026-12-01T16:00:00-03:00',
  responsavel: 'prof.ana',
  ...extra,
});

test('CA-1: sala livre é reservada', () => {
  const r = criarReserva([], pedido(), AGORA);
  assert.equal(r.status, 201);
  assert.equal(r.reserva.sala, 'lab-1');
  assert.equal(r.reserva.responsavel, 'prof.ana');
});

test('campo obrigatório ausente devolve 400 dizendo qual falta', () => {
  const r = criarReserva([], pedido({ responsavel: '' }), AGORA);
  assert.equal(r.status, 400);
  assert.match(r.erro, /responsavel/);
});

test('sala inexistente devolve 404', () => {
  const r = criarReserva([], pedido({ sala: 'sala-que-nao-existe' }), AGORA);
  assert.equal(r.status, 404);
});

test('fim antes do início devolve 400', () => {
  const r = criarReserva([], pedido({ fim: '2026-12-01T13:00:00-03:00' }), AGORA);
  assert.equal(r.status, 400);
});

test('CA-3: reserva que começa no passado devolve 400', () => {
  const r = criarReserva([], pedido({ inicio: '2025-01-01T14:00:00-03:00', fim: '2025-01-01T16:00:00-03:00' }), AGORA);
  assert.equal(r.status, 400);
  assert.match(r.erro, /passado/);
});

test('CA-3: reserva que começa 1 minuto antes de agora devolve 400', () => {
  const r = criarReserva([], pedido({ inicio: '2026-12-01T07:59:00-03:00', fim: '2026-12-01T10:00:00-03:00' }), AGORA);
  assert.equal(r.status, 400);
});

test('CA-3: reserva que começa exatamente agora é aceita', () => {
  const r = criarReserva([], pedido({ inicio: '2026-12-01T08:00:00-03:00', fim: '2026-12-01T10:00:00-03:00' }), AGORA);
  assert.equal(r.status, 201);
});

// Dado do CA-2: uma reserva no lab-1 das 14h às 16h.
const existente = () => [criarReserva([], pedido(), AGORA).reserva];

test('CA-2: horário sobreposto na mesma sala devolve 409', () => {
  const r = criarReserva(existente(), pedido({ inicio: '2026-12-01T15:00:00-03:00', fim: '2026-12-01T17:00:00-03:00', responsavel: 'prof.bruno' }), AGORA);
  assert.equal(r.status, 409);
  assert.match(r.erro, /lab-1/);
});

test('CA-2: horário por dentro de outra reserva devolve 409', () => {
  const r = criarReserva(existente(), pedido({ inicio: '2026-12-01T14:30:00-03:00', fim: '2026-12-01T15:30:00-03:00', responsavel: 'prof.bruno' }), AGORA);
  assert.equal(r.status, 409);
});

test('CA-2: horário encostado (16h às 18h) não é conflito', () => {
  const r = criarReserva(existente(), pedido({ inicio: '2026-12-01T16:00:00-03:00', fim: '2026-12-01T18:00:00-03:00', responsavel: 'prof.bruno' }), AGORA);
  assert.equal(r.status, 201);
});

test('CA-2: outra sala no mesmo horário não é conflito', () => {
  const r = criarReserva(existente(), pedido({ sala: 'lab-2', responsavel: 'prof.bruno' }), AGORA);
  assert.equal(r.status, 201);
});

// SPEC-002 · Cancelar reserva. Nos exemplos da SPEC, agora = 10h e a reserva de prof.ana é no lab-1, das 14h às 16h.
const AGORA_SPEC2 = new Date('2026-12-01T10:00:00-03:00');

test('SPEC-002 CA-2: reserva cancelada não bloqueia o horário (201)', () => {
  const cancelada = { ...existente()[0], situacao: 'cancelada' };
  const r = criarReserva([cancelada], pedido({ responsavel: 'prof.bruno' }), AGORA_SPEC2);
  assert.equal(r.status, 201);
  assert.equal(r.reserva.situacao, 'ativa');
});

test('SPEC-002 CA-2: reserva ativa continua bloqueando o horário (409)', () => {
  const ativa = existente()[0];
  assert.equal(ativa.situacao, 'ativa');
  const r = criarReserva([ativa], pedido({ responsavel: 'prof.bruno' }), AGORA_SPEC2);
  assert.equal(r.status, 409);
  assert.match(r.erro, /lab-1/);
});

// Dado da SPEC-002: a reserva de prof.ana (id 1) no lab-1, das 14h às 16h, ativa.
const reservasDaAna = () => existente();

test('SPEC-002 CA-7: pedido sem responsavel (ausente, vazio, só espaços ou não texto) devolve 400', () => {
  for (const pedidoCancelar of [undefined, {}, { responsavel: '' }, { responsavel: '   ' }, { responsavel: 42 }]) {
    const r = cancelarReserva(reservasDaAna(), '1', pedidoCancelar, AGORA_SPEC2);
    assert.equal(r.status, 400, `pedido ${JSON.stringify(pedidoCancelar)}`);
    assert.match(r.erro, /responsavel/);
  }
});

test('SPEC-002 CA-4: id inexistente (99) ou inválido (abc) devolve 404', () => {
  for (const id of ['99', 'abc', 99, '']) {
    const r = cancelarReserva(reservasDaAna(), id, { responsavel: 'prof.ana' }, AGORA_SPEC2);
    assert.equal(r.status, 404, `id ${JSON.stringify(id)}`);
    assert.match(r.erro, /não encontrada/);
  }
});

test('SPEC-002 CA-7: a falta de responsavel é verificada antes do id (400 antes de 404)', () => {
  const r = cancelarReserva(reservasDaAna(), '99', {}, AGORA_SPEC2);
  assert.equal(r.status, 400);
});

test('SPEC-002 CA-3: outra pessoa pede o cancelamento e recebe 403; a reserva continua ativa', () => {
  const reservas = reservasDaAna();
  const r = cancelarReserva(reservas, '1', { responsavel: 'prof.bruno' }, AGORA_SPEC2);
  assert.equal(r.status, 403);
  assert.match(r.erro, /prof\.ana/);
  assert.equal(reservas[0].situacao, 'ativa');
});

test('SPEC-002 CA-3: responsavel é comparado de forma exata (Prof.Ana não é prof.ana)', () => {
  const r = cancelarReserva(reservasDaAna(), '1', { responsavel: 'Prof.Ana' }, AGORA_SPEC2);
  assert.equal(r.status, 403);
});

test('SPEC-002 CA-6: cancelar de novo uma reserva já cancelada devolve 409', () => {
  const cancelada = { ...existente()[0], situacao: 'cancelada' };
  const r = cancelarReserva([cancelada], '1', { responsavel: 'prof.ana' }, AGORA_SPEC2);
  assert.equal(r.status, 409);
  assert.match(r.erro, /já está cancelada/);
});

test('SPEC-002 CA-5: reserva que já começou não pode ser cancelada (409)', () => {
  const r = cancelarReserva(reservasDaAna(), '1', { responsavel: 'prof.ana' }, new Date('2026-12-01T15:00:00-03:00'));
  assert.equal(r.status, 409);
  assert.match(r.erro, /já começou/);
});

test('SPEC-002 CA-5: reserva que começa exatamente agora conta como começada (409)', () => {
  const r = cancelarReserva(reservasDaAna(), '1', { responsavel: 'prof.ana' }, new Date('2026-12-01T14:00:00-03:00'));
  assert.equal(r.status, 409);
  assert.match(r.erro, /já começou/);
});

test('SPEC-002 CA-6: já cancelada é verificada antes de já começou', () => {
  const cancelada = { ...existente()[0], situacao: 'cancelada' };
  const r = cancelarReserva([cancelada], '1', { responsavel: 'prof.ana' }, new Date('2026-12-01T15:00:00-03:00'));
  assert.equal(r.status, 409);
  assert.match(r.erro, /já está cancelada/);
});

test('SPEC-002 CA-3: outra pessoa recebe 403 mesmo se a reserva já estiver cancelada (403 antes de 409)', () => {
  const cancelada = { ...existente()[0], situacao: 'cancelada' };
  const r = cancelarReserva([cancelada], '1', { responsavel: 'prof.bruno' }, AGORA_SPEC2);
  assert.equal(r.status, 403);
  assert.match(r.erro, /prof\.ana/);
});

test('SPEC-002 CA-3: outra pessoa recebe 403 mesmo se a reserva já tiver começado (403 antes de 409)', () => {
  const r = cancelarReserva(reservasDaAna(), '1', { responsavel: 'prof.bruno' }, new Date('2026-12-01T15:00:00-03:00'));
  assert.equal(r.status, 403);
});

test('SPEC-002 CA-1: dona cancela antes de começar e recebe 200 com situacao cancelada, sem alterar o array', () => {
  const reservas = reservasDaAna();
  const r = cancelarReserva(reservas, '1', { responsavel: 'prof.ana' }, AGORA_SPEC2);
  assert.equal(r.status, 200);
  assert.equal(r.reserva.id, 1);
  assert.equal(r.reserva.sala, 'lab-1');
  assert.equal(r.reserva.situacao, 'cancelada');
  assert.equal(reservas[0].situacao, 'ativa');
});

// SPEC-002 CA-8 (desafio da aula 4): a secretaria cancela reserva de qualquer pessoa, seguindo as demais regras.
test('SPEC-002 CA-8: secretaria cancela reserva ativa de prof.ana que não começou e recebe 200 com situacao cancelada', () => {
  const reservas = reservasDaAna();
  const r = cancelarReserva(reservas, '1', { responsavel: 'secretaria' }, AGORA_SPEC2);
  assert.equal(r.status, 200);
  assert.equal(r.reserva.id, 1);
  assert.equal(r.reserva.responsavel, 'prof.ana');
  assert.equal(r.reserva.situacao, 'cancelada');
  assert.equal(reservas[0].situacao, 'ativa');
});

test('SPEC-002 CA-8: secretaria em reserva já cancelada recebe 409', () => {
  const cancelada = { ...existente()[0], situacao: 'cancelada' };
  const r = cancelarReserva([cancelada], '1', { responsavel: 'secretaria' }, AGORA_SPEC2);
  assert.equal(r.status, 409);
  assert.match(r.erro, /já está cancelada/);
});

test('SPEC-002 CA-8: secretaria em reserva já começada (inclusive começando exatamente agora) recebe 409', () => {
  for (const agora of ['2026-12-01T15:00:00-03:00', '2026-12-01T14:00:00-03:00']) {
    const r = cancelarReserva(reservasDaAna(), '1', { responsavel: 'secretaria' }, new Date(agora));
    assert.equal(r.status, 409, `agora ${agora}`);
    assert.match(r.erro, /já começou/);
  }
});

test('SPEC-002 CA-8: só o texto exato secretaria vale (Secretaria recebe 403)', () => {
  const r = cancelarReserva(reservasDaAna(), '1', { responsavel: 'Secretaria' }, AGORA_SPEC2);
  assert.equal(r.status, 403);
  assert.match(r.erro, /secretaria/);
});

// Desafios da aula 1 (SPEC-001 CA-3 mensagem, CA-4 e CA-5).
test('CA-3: a mensagem de reserva no passado diz a hora atual e o que fazer', () => {
  const r = criarReserva([], pedido({ inicio: '2025-01-01T14:00:00-03:00', fim: '2025-01-01T16:00:00-03:00' }), AGORA);
  assert.match(r.erro, /08:00/);
  assert.match(r.erro, /Escolha um início/);
});

test('CA-4: filtro por sala devolve só as reservas daquela sala', () => {
  const reservas = [
    criarReserva([], pedido(), AGORA).reserva,
    criarReserva([], pedido({ sala: 'lab-2' }), AGORA).reserva,
  ];
  const r = listarReservas(reservas, { sala: 'lab-1' });
  assert.equal(r.status, 200);
  assert.deepEqual(r.reservas.map((x) => x.sala), ['lab-1']);
});

test('CA-4: sem filtro devolve todas as reservas', () => {
  const reservas = [criarReserva([], pedido(), AGORA).reserva, criarReserva([], pedido({ sala: 'lab-2' }), AGORA).reserva];
  assert.equal(listarReservas(reservas, {}).reservas.length, 2);
});

test('CA-4: filtro com sala que não existe devolve 404 citando a sala', () => {
  const r = listarReservas([], { sala: 'lab-9' });
  assert.equal(r.status, 404);
  assert.match(r.erro, /lab-9/);
});

test('CA-5: reserva com mais de 4 horas devolve 400 dizendo o limite', () => {
  const r = criarReserva([], pedido({ inicio: '2026-12-01T14:00:00-03:00', fim: '2026-12-01T18:01:00-03:00' }), AGORA);
  assert.equal(r.status, 400);
  assert.match(r.erro, /4 horas/);
});

test('CA-5: reserva de exatamente 4 horas é aceita', () => {
  const r = criarReserva([], pedido({ inicio: '2026-12-01T14:00:00-03:00', fim: '2026-12-01T18:00:00-03:00' }), AGORA);
  assert.equal(r.status, 201);
});

test('CA-5: reserva longa demais e no passado recebe a mensagem das 4 horas (ordem da SPEC-001)', () => {
  const r = criarReserva([], pedido({ inicio: '2025-01-01T08:00:00-03:00', fim: '2025-01-01T13:00:00-03:00' }), AGORA);
  assert.equal(r.status, 400);
  assert.match(r.erro, /4 horas/);
});

// Desafio médio da aula 3 (SPEC-001 CA-6): capacidade da sala. O lab-1 tem capacidade 30.
test('CA-6: pedido com mais pessoas que a capacidade devolve 400 citando a capacidade', () => {
  const r = criarReserva([], pedido({ pessoas: 31 }), AGORA);
  assert.equal(r.status, 400);
  assert.match(r.erro, /30/);
});

test('CA-6: pedido com exatamente a capacidade é aceito', () => {
  assert.equal(criarReserva([], pedido({ pessoas: 30 }), AGORA).status, 201);
});

test('CA-6: pessoas que não é inteiro maior que zero devolve 400', () => {
  for (const pessoas of [0, -1, 2.5, 'dez']) {
    const r = criarReserva([], pedido({ pessoas }), AGORA);
    assert.equal(r.status, 400, `pessoas ${JSON.stringify(pessoas)}`);
    assert.match(r.erro, /pessoas/);
  }
});

test('CA-6: pedido no passado e com gente demais recebe a mensagem da capacidade (ordem da SPEC-001)', () => {
  const r = criarReserva([], pedido({ inicio: '2025-01-01T14:00:00-03:00', fim: '2025-01-01T16:00:00-03:00', pessoas: 31 }), AGORA);
  assert.equal(r.status, 400);
  assert.match(r.erro, /comporta 30/);
});

// SPEC-003: agenda do dia. Reservas montadas à mão, no formato de GET /reservas.
const reservaDe = (id, sala, inicio, fim, extra = {}) => ({
  id,
  sala,
  inicio: new Date(inicio).toISOString(),
  fim: new Date(fim).toISOString(),
  responsavel: 'prof.ana',
  situacao: 'ativa',
  ...extra,
});

test('SPEC-003 CA-1: agenda traz as salas na ordem de GET /salas e as reservas ordenadas por inicio', () => {
  // Dado
  const r16 = reservaDe(1, 'lab-1', '2026-12-01T16:00:00-03:00', '2026-12-01T18:00:00-03:00');
  const r14 = reservaDe(2, 'lab-1', '2026-12-01T14:00:00-03:00', '2026-12-01T15:00:00-03:00');
  const r9 = reservaDe(3, 'auditorio', '2026-12-01T09:00:00-03:00', '2026-12-01T11:00:00-03:00');
  // Quando
  const r = agendaDoDia([r16, r14, r9], '2026-12-01');
  // Então
  assert.equal(r.status, 200);
  assert.deepEqual(r.agenda, [
    { sala: 'lab-1', reservas: [r14, r16] },
    { sala: 'lab-2', reservas: [] },
    { sala: 'auditorio', reservas: [r9] },
  ]);
});

test('SPEC-003 CA-1: reserva às 22h de 01/12 (-03:00) entra no dia 01/12 e não no 02/12', () => {
  // Dado: 22h de 01/12 em -03:00 já é 02/12 em UTC.
  const r22 = reservaDe(1, 'lab-2', '2026-12-01T22:00:00-03:00', '2026-12-01T23:00:00-03:00');
  // Quando / Então
  assert.deepEqual(agendaDoDia([r22], '2026-12-01').agenda[1], { sala: 'lab-2', reservas: [r22] });
  assert.deepEqual(agendaDoDia([r22], '2026-12-02').agenda[1], { sala: 'lab-2', reservas: [] });
});

test('SPEC-003 CA-1: reserva de 02/12 não aparece na agenda de 01/12; reserva sem situacao conta como ativa', () => {
  // Dado
  const r02 = reservaDe(1, 'lab-1', '2026-12-02T00:00:00-03:00', '2026-12-02T01:00:00-03:00');
  const semSituacao = reservaDe(2, 'lab-1', '2026-12-01T10:00:00-03:00', '2026-12-01T11:00:00-03:00');
  delete semSituacao.situacao;
  // Quando
  const r = agendaDoDia([r02, semSituacao], '2026-12-01');
  // Então
  assert.deepEqual(r.agenda[0], { sala: 'lab-1', reservas: [semSituacao] });
});

test('SPEC-003 CA-2: reserva cancelada no dia não aparece na agenda', () => {
  // Dado
  const ativa = reservaDe(1, 'lab-1', '2026-12-01T14:00:00-03:00', '2026-12-01T16:00:00-03:00');
  const cancelada = reservaDe(2, 'lab-1', '2026-12-01T09:00:00-03:00', '2026-12-01T10:00:00-03:00', { situacao: 'cancelada' });
  // Quando
  const r = agendaDoDia([ativa, cancelada], '2026-12-01');
  // Então
  assert.equal(r.status, 200);
  assert.deepEqual(r.agenda[0], { sala: 'lab-1', reservas: [ativa] });
});

test('SPEC-003 CA-3: data ausente ou fora do formato devolve 400 citando AAAA-MM-DD', () => {
  for (const data of [null, undefined, '', '01/12/2026']) {
    const r = agendaDoDia([], data);
    assert.equal(r.status, 400, `data=${JSON.stringify(data)}`);
    assert.match(r.erro, /AAAA-MM-DD/);
  }
});

test('SPEC-003 CA-4: data que não existe (2026-02-30) devolve 400 dizendo que ela não existe', () => {
  const r = agendaDoDia([], '2026-02-30');
  assert.equal(r.status, 400);
  assert.match(r.erro, /2026-02-30/);
  assert.match(r.erro, /não existe/);
});

test('SPEC-003 CA-4: 29/02 de ano bissexto (2028-02-29) é aceito', () => {
  const r = agendaDoDia([], '2028-02-29');
  assert.equal(r.status, 200);
  assert.equal(r.agenda.length, 3);
});
