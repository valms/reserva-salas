# Subagente `critico` · SPEC-003 e SPEC-004 (desafio difícil da aula 2)

| SPEC | Nota | Principais NÃOs e ambiguidades | O que foi feito |
|---|---|---|---|
| SPEC-003 agenda do dia | 7/10 | O CA-1 não definia o formato da resposta e não exercitava a ordem (uma reserva por sala); `data=2026-02-30` era ambíguo | CA-1 reescrito com o formato e duas reservas fora de ordem; CA-4 novo (data inexistente → 400) |
| SPEC-004 reserva semanal | 6/10 | As bordas não estavam em Dado/Quando/Então; o formato da data no 409 e a borda das 20 semanas eram ambíguos | CA-1 com o corpo; CA-2 com `2026-12-15`; CA-3 com a borda (20 semanas exatas = 21 reservas); CA-4 a CA-6 novos |

Achado comum: "a regra das 4 h não existe". O crítico leu a `main`, mas a regra estava no PR #9 (CA-5 da SPEC-001), que ainda não tinha merge. Agora a SPEC-004 cita a origem da regra.
