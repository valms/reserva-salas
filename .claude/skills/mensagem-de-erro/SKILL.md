---
name: mensagem-de-erro
description: Como escrever mensagem de erro neste projeto (diz o que aconteceu e o que fazer). Use sempre que criar ou alterar um retorno { status, erro } em src/.
---
# Mensagem de erro no padrão do projeto

## Regras
- A mensagem diz **o que aconteceu** e **o que fazer**, nessa ordem, em português e numa frase só.
- Cite o dado que causou o erro (a sala, o horário, o id), para quem lê não precisar adivinhar.
- O status vem da SPEC: 400 para pedido inválido, 403 para quem não pode, 404 para o que não existe, 409 para conflito.
- Nunca exponha detalhe interno (stack trace, caminho de arquivo, nome de variável).
- O teste do critério confere a mensagem com `assert.match(r.erro, /palavra-chave/)`, não só o status.

## Modelo
```js
// Ruim: só diz que falhou
return { status: 409, erro: 'Conflito' };

// Bom: o que aconteceu + o que fazer
return {
  status: 409,
  erro: `A sala lab-1 já está reservada das 14:00 às 16:00. Escolha outro horário ou outra sala.`,
};
```

## Antes de entregar
1. Leia a mensagem em voz alta: um professor entende o que fazer sem ler o código?
2. O teste do critério confere uma palavra-chave da mensagem?
