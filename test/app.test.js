// Teste de ponta a ponta da API: sobe o servidor numa porta livre e faz requisições de verdade.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { criarApp } from '../src/app.js';

let servidor;
let base;

before(async () => {
  servidor = createServer(criarApp({ agora: () => new Date('2026-12-01T08:00:00-03:00') }));
  await new Promise((ok) => servidor.listen(0, ok));
  base = `http://localhost:${servidor.address().port}`;
});

after(() => servidor.close());

test('GET /salas lista as salas', async () => {
  const resp = await fetch(`${base}/salas`);
  assert.equal(resp.status, 200);
  const salas = await resp.json();
  assert.ok(salas.length >= 1);
});

test('POST /reservas cria e GET /reservas mostra a reserva', async () => {
  const criar = await fetch(`${base}/reservas`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ sala: 'auditorio', inicio: '2026-12-02T09:00:00-03:00', fim: '2026-12-02T11:00:00-03:00', responsavel: 'prof.bruno' }),
  });
  assert.equal(criar.status, 201);
  const lista = await (await fetch(`${base}/reservas`)).json();
  assert.ok(lista.some((r) => r.responsavel === 'prof.bruno'));
});

test('JSON inválido devolve 400', async () => {
  const resp = await fetch(`${base}/reservas`, { method: 'POST', body: '{isso não é json' });
  assert.equal(resp.status, 400);
});

// SPEC-002: dados no lab-2, em 2026-12-03, para não colidir com os outros testes deste servidor.
const postJson = (caminho, corpo) =>
  fetch(`${base}${caminho}`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(corpo) });

test('SPEC-002 CA-1: POST /reservas/:id/cancelar devolve 200 e GET /reservas mostra a reserva cancelada', async () => {
  const criada = await (
    await postJson('/reservas', { sala: 'lab-2', inicio: '2026-12-03T14:00:00-03:00', fim: '2026-12-03T16:00:00-03:00', responsavel: 'prof.ana' })
  ).json();
  const resp = await postJson(`/reservas/${criada.id}/cancelar`, { responsavel: 'prof.ana' });
  assert.equal(resp.status, 200);
  const corpo = await resp.json();
  assert.equal(corpo.id, criada.id);
  assert.equal(corpo.situacao, 'cancelada');
  const lista = await (await fetch(`${base}/reservas`)).json();
  assert.equal(lista.find((r) => r.id === criada.id)?.situacao, 'cancelada');
});

test('SPEC-002 CA-4: POST /reservas/abc/cancelar e /reservas/99/cancelar devolvem 404', async () => {
  for (const id of ['abc', '99']) {
    const resp = await postJson(`/reservas/${id}/cancelar`, { responsavel: 'prof.ana' });
    assert.equal(resp.status, 404, `id ${id}`);
    const { erro } = await resp.json();
    assert.match(erro, /não encontrada/);
    assert.match(erro, new RegExp(id)); // a mensagem cita o id, não é o 404 genérico de rota
  }
});

test('CA-4: GET /reservas?sala=auditorio devolve as do auditório e deixa de fora as do lab-1', async () => {
  const respAuditorio = await postJson('/reservas', { sala: 'auditorio', inicio: '2026-12-04T09:00:00-03:00', fim: '2026-12-04T10:00:00-03:00', responsavel: 'prof.dora' });
  const respLab1 = await postJson('/reservas', { sala: 'lab-1', inicio: '2026-12-04T09:00:00-03:00', fim: '2026-12-04T10:00:00-03:00', responsavel: 'prof.carla' });
  assert.equal(respAuditorio.status, 201, 'o dado do teste precisa ser criado');
  assert.equal(respLab1.status, 201, 'o dado do teste precisa ser criado');
  const noAuditorio = await respAuditorio.json();
  const noLab1 = await respLab1.json();
  const resp = await fetch(`${base}/reservas?sala=auditorio`);
  assert.equal(resp.status, 200);
  const ids = (await resp.json()).map((r) => r.id);
  assert.ok(ids.includes(noAuditorio.id));
  assert.ok(!ids.includes(noLab1.id));
});

test('CA-4: GET /reservas?sala=lab-9 devolve 404 citando a sala', async () => {
  const resp = await fetch(`${base}/reservas?sala=lab-9`);
  assert.equal(resp.status, 404);
  assert.match((await resp.json()).erro, /lab-9/);
});

// Desafio fácil da aula 3: o 409 do CA-2 de ponta a ponta, pela API.
test('CA-2: POST /reservas em horário ocupado devolve 409 pela API', async () => {
  const primeira = await postJson('/reservas', { sala: 'lab-2', inicio: '2026-12-05T14:00:00-03:00', fim: '2026-12-05T16:00:00-03:00', responsavel: 'prof.ana' });
  assert.equal(primeira.status, 201, 'o dado do teste precisa ser criado');
  const resp = await postJson('/reservas', { sala: 'lab-2', inicio: '2026-12-05T15:00:00-03:00', fim: '2026-12-05T17:00:00-03:00', responsavel: 'prof.bruno' });
  assert.equal(resp.status, 409);
  assert.match((await resp.json()).erro, /lab-2/);
});

test('CA-6: POST /reservas com mais pessoas que a capacidade devolve 400 pela API', async () => {
  const resp = await postJson('/reservas', { sala: 'lab-1', inicio: '2026-12-06T14:00:00-03:00', fim: '2026-12-06T16:00:00-03:00', responsavel: 'prof.ana', pessoas: 31 });
  assert.equal(resp.status, 400);
  assert.match((await resp.json()).erro, /comporta 30/);
});

// SPEC-003: data 2026-12-09, que nenhum outro teste deste servidor usa.
test('SPEC-003 CA-1: GET /agenda?data=2026-12-09 devolve 200 com as 3 salas na ordem de GET /salas', async () => {
  const resp = await fetch(`${base}/agenda?data=2026-12-09`);
  assert.equal(resp.status, 200);
  assert.deepEqual(await resp.json(), [
    { sala: 'lab-1', reservas: [] },
    { sala: 'lab-2', reservas: [] },
    { sala: 'auditorio', reservas: [] },
  ]);
});

test('SPEC-003 CA-3: GET /agenda sem data devolve 400 citando AAAA-MM-DD', async () => {
  const resp = await fetch(`${base}/agenda`);
  assert.equal(resp.status, 400);
  assert.match((await resp.json()).erro, /AAAA-MM-DD/);
});

// SPEC-002 CA-8 (desafio da aula 4): a secretaria cancela pela API. Dado no lab-2, em 2026-12-07, para não colidir.
test('SPEC-002 CA-8: POST /reservas/:id/cancelar com responsavel secretaria devolve 200', async () => {
  const criar = await postJson('/reservas', { sala: 'lab-2', inicio: '2026-12-07T14:00:00-03:00', fim: '2026-12-07T16:00:00-03:00', responsavel: 'prof.ana' });
  assert.equal(criar.status, 201, 'o dado do teste precisa ser criado');
  const criada = await criar.json();
  const resp = await postJson(`/reservas/${criada.id}/cancelar`, { responsavel: 'secretaria' });
  assert.equal(resp.status, 200);
  const corpo = await resp.json();
  assert.equal(corpo.id, criada.id);
  assert.equal(corpo.situacao, 'cancelada');
});

test('SPEC-003 CA-1: reserva criada pela API aparece na agenda do dia dela', async () => {
  const criar = await postJson('/reservas', { sala: 'auditorio', inicio: '2026-12-10T09:00:00-03:00', fim: '2026-12-10T11:00:00-03:00', responsavel: 'prof.eva' });
  assert.equal(criar.status, 201, 'o dado do teste precisa ser criado');
  const { id } = await criar.json();
  const agenda = await (await fetch(`${base}/agenda?data=2026-12-10`)).json();
  assert.deepEqual(agenda.find((s) => s.sala === 'auditorio').reservas.map((r) => r.id), [id]);
  assert.deepEqual(agenda.find((s) => s.sala === 'lab-1').reservas, []);
});
