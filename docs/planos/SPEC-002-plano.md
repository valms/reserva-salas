# Plano · SPEC-002 Cancelar reserva

Gerado pelo subagente `planejador` (contexto limpo, sem código) no Lab 2. Ajustes posteriores ao plano:
- A ordem das verificações proposta (400 → 404 → 403 → 409 cancelada → 409 começou) foi adotada na SPEC.
- `responsavel` só com espaços: a SPEC final decide que **conta como faltando (400)**, ao contrário da proposta "sem trim".
- Os testes de `cancelarReserva` ficam em `test/reservas.test.js` (o AGENTS.md pede um arquivo por módulo), não num `test/cancelar.test.js` novo.

## Base
- `criarReserva` grava `situacao: 'ativa'`; o id `reservas.length + 1` continua único porque nada é apagado.
- Nova função pura `cancelarReserva(reservas, id, pedido, agora)` → `{ status, reserva | erro }`. Ela não altera o array e devolve uma cópia com `situacao: 'cancelada'`.
- `app.js`: rota `POST ^/reservas/([^/]+)/cancelar$`; quando der 200, troca o item no array. Sem regra de negócio.

| CA | Teste | Mudança |
|---|---|---|
| CA-1 | dono cancela antes de começar (200, cancelada) + teste HTTP com `GET /reservas` | `cancelarReserva`, rota |
| CA-2 | cancelada não bloqueia (201); ativa bloqueia (409) | conflito filtra `situacao !== 'cancelada'` (reservas sem o campo continuam bloqueando) |
| CA-3 | outra pessoa → 403, continua ativa | comparação exata de `responsavel` |
| CA-4 | id 99 e `abc` → 404 (+ HTTP `/abc`) | id válido só com `/^\d+$/` (`Number('')` vale 0) |
| CA-5 | já começou → 409; começa exatamente agora → 409 | `new Date(r.inicio) <= agora` (inverso do `<` do CA-3 da SPEC-001, de propósito) |
| CA-6 | cancelar de novo → 409 | `situacao === 'cancelada'` |
| CA-7 | sem `responsavel` → 400 citando o campo | verificação do campo |

## Riscos
- Qualquer um se passa por outro (risco aceito na SPEC); o id `length + 1` quebra se algo for apagado.
- Os testes de `app.test.js` compartilham um único servidor: usar outra sala ou data para não colidir com o conflito.
- O `catch` genérico do `app.js` transforma qualquer exceção em "JSON inválido" (400) e pode esconder bug da rota nova.

## Ordem dos passos
1. Pré-requisito: CA-2 da SPEC-001 verde (Lab 3).
2. Teste do CA-2 → `situacao` e filtro no conflito.
3. CA-7 e CA-4 → esqueleto de `cancelarReserva` (400, 404).
4. CA-3 → 403.
5. CA-6 e CA-5 → os dois 409, com a borda `inicio === agora`.
6. CA-1 na função pura.
7. Rota HTTP e testes de ponta a ponta (CA-1, CA-4).
8. `npm test` inteiro, nenhum teste antigo alterado, atualizar a situação da SPEC.
