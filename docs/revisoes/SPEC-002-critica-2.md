# /revisar-spec SPEC-002 · rodada 2 (depois das decisões) · Nota: 7/10

O que ainda bloqueava, e o que foi feito:
- Faltava a ordem das verificações (403 × 409, 400 × 404). → Entrou no Contrato: 400 → 404 → 403 → 409 cancelada → 409 começou.
- As mensagens de erro não estavam definidas, e o AGENTS.md pede que o teste confira a mensagem. → Cada CA de erro diz o que `erro` contém.
- `responsavel` vazio ou só com espaços. → Conta como faltando (400).
- O campo `situacao` muda a SPEC-001. → Registrado na SPEC-001, em "Mudanças vindas de outras SPECs".
- O pré-requisito (CA-2 da SPEC-001) ainda não existe. → Mantido como pré-requisito: o Lab 3 entrega antes do Lab 4.
- As decisões foram tomadas pelo agente. → Continuam marcadas como pendentes de confirmação do aluno (portão humano em aberto).
