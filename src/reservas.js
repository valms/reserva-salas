// Regras de reserva de salas (SPEC-001) e de cancelamento (SPEC-002).
// Funções puras: recebem os dados e devolvem um resultado { status, reserva | erro }.
// Não leem relógio nem banco por conta própria, por isso são fáceis de testar.
import { SALAS, salaExiste } from './salas.js';

const CAMPOS_OBRIGATORIOS = ['sala', 'inicio', 'fim', 'responsavel'];
const DURACAO_MAXIMA_MS = 4 * 60 * 60 * 1000;
const SECRETARIA = 'secretaria';

/**
 * Tenta criar uma reserva.
 * @param {Array} reservas  reservas que já existem
 * @param {object} pedido   { sala, inicio, fim, responsavel } com datas em ISO 8601
 * @param {Date} agora      momento atual (injetado para o teste controlar o tempo)
 */
export function criarReserva(reservas, pedido, agora = new Date()) {
  const faltando = CAMPOS_OBRIGATORIOS.filter((campo) => !pedido?.[campo]);
  if (faltando.length) return { status: 400, erro: `Campos obrigatórios: ${faltando.join(', ')}` };

  if (!salaExiste(pedido.sala)) return { status: 404, erro: `Sala não encontrada: ${pedido.sala}` };

  const inicio = new Date(pedido.inicio);
  const fim = new Date(pedido.fim);
  if (Number.isNaN(inicio.getTime()) || Number.isNaN(fim.getTime())) {
    return { status: 400, erro: 'Datas inválidas: use ISO 8601, ex.: 2026-12-01T14:00:00-03:00' };
  }
  if (fim <= inicio) return { status: 400, erro: 'O fim precisa ser depois do início' };
  // CA-5 (SPEC-001): o limite é "mais de 4 h", então 4 h exatas são aceitas.
  if (fim - inicio > DURACAO_MAXIMA_MS) {
    return { status: 400, erro: 'A reserva passa de 4 horas, o limite por reserva. Encurte o horário ou faça duas reservas.' };
  }

  // CA-6 (SPEC-001): `pessoas` é opcional; se vier, precisa caber na sala.
  if (pedido.pessoas !== undefined) {
    if (!Number.isInteger(pedido.pessoas) || pedido.pessoas < 1) {
      return { status: 400, erro: `O campo pessoas precisa ser um número inteiro maior que zero (recebido: ${JSON.stringify(pedido.pessoas)}).` };
    }
    const { capacidade } = SALAS.find((s) => s.id === pedido.sala);
    if (pedido.pessoas > capacidade) {
      return { status: 400, erro: `A sala ${pedido.sala} comporta ${capacidade} pessoas e o pedido é para ${pedido.pessoas}. Escolha uma sala maior, como o auditório.` };
    }
  }

  // CA-3 (SPEC-001): começar exatamente agora não é passado, por isso < e não <=.
  if (inicio < agora) {
    return { status: 400, erro: `Não é possível reservar no passado: agora são ${hora(agora)}. Escolha um início a partir desse horário.` };
  }
  // CA-2 (SPEC-001): intervalos semiabertos [inicio, fim), por isso horário encostado não conflita.
  // CA-2 (SPEC-002): reserva cancelada não bloqueia; reserva sem o campo `situacao` continua bloqueando.
  const conflito = reservas.find(
    (r) =>
      r.situacao !== 'cancelada' && r.sala === pedido.sala && inicio < new Date(r.fim) && new Date(r.inicio) < fim,
  );
  if (conflito) {
    return {
      status: 409,
      erro: `A sala ${pedido.sala} já está reservada das ${hora(conflito.inicio)} às ${hora(conflito.fim)}. Escolha outro horário ou outra sala.`,
    };
  }

  const reserva = {
    id: reservas.length + 1,
    sala: pedido.sala,
    inicio: inicio.toISOString(),
    fim: fim.toISOString(),
    responsavel: pedido.responsavel,
    situacao: 'ativa',
  };
  return { status: 201, reserva };
}

const hora = (iso) =>
  new Date(iso).toLocaleTimeString('pt-BR', { timeZone: 'America/Fortaleza', hour: '2-digit', minute: '2-digit' });

/**
 * Tenta cancelar uma reserva (SPEC-002). Não altera o array: devolve uma cópia com situacao 'cancelada'.
 * Ordem das verificações: 400 → 404 → 403 → 409 (já cancelada) → 409 (já começou).
 * @param {Array} reservas  reservas que já existem
 * @param {string|number} id  id da reserva, como veio na rota
 * @param {object} pedido   { responsavel }
 * @param {Date} agora      momento atual (injetado para o teste controlar o tempo)
 */
export function cancelarReserva(reservas, id, pedido, agora = new Date()) {
  const responsavel = pedido?.responsavel;
  if (typeof responsavel !== 'string' || !responsavel.trim()) {
    return { status: 400, erro: 'Falta o campo responsavel. Envie { "responsavel": "seu.usuario" } no corpo do pedido.' };
  }

  // CA-4 (SPEC-002): só dígitos, porque Number('') vale 0 e Number('abc') vale NaN.
  const reserva = /^\d+$/.test(String(id)) ? reservas.find((r) => r.id === Number(id)) : undefined;
  if (!reserva) {
    return { status: 404, erro: `Reserva ${id} não encontrada. Confira o id em GET /reservas.` };
  }

  // CA-3 (SPEC-002): comparação exata, sem trim nem maiúsculas (prof.ana ≠ Prof.Ana).
  // CA-8 (SPEC-002): a secretaria (texto exato 'secretaria') cancela de qualquer pessoa e segue os 409 abaixo.
  if (reserva.responsavel !== responsavel && responsavel !== SECRETARIA) {
    return {
      status: 403,
      erro: `A reserva ${reserva.id} é de ${reserva.responsavel} e só essa pessoa ou a secretaria pode cancelá-la. Peça a ${reserva.responsavel} que faça o cancelamento.`,
    };
  }

  if (reserva.situacao === 'cancelada') {
    return { status: 409, erro: `A reserva ${reserva.id} já está cancelada. Não é preciso fazer nada; confira em GET /reservas.` };
  }

  // CA-5 (SPEC-002): começar exatamente agora conta como começada, por isso <= (o inverso do < do CA-3 da SPEC-001).
  if (new Date(reserva.inicio) <= agora) {
    return {
      status: 409,
      erro: `A reserva ${reserva.id} já começou às ${hora(reserva.inicio)} e não pode mais ser cancelada. Só é possível cancelar antes do início.`,
    };
  }

  return { status: 200, reserva: { ...reserva, situacao: 'cancelada' } };
}

// CA-4 (SPEC-001): sem filtro devolve todas; sala inexistente no filtro é 404 para o erro de digitação aparecer.
export function listarReservas(reservas, filtro = {}) {
  if (!filtro.sala) return { status: 200, reservas };
  if (!salaExiste(filtro.sala)) {
    return { status: 404, erro: `Sala não encontrada: ${filtro.sala}. Veja as salas em GET /salas.` };
  }
  return { status: 200, reservas: reservas.filter((r) => r.sala === filtro.sala) };
}
