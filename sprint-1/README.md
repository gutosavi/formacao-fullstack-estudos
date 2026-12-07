# Sprint 1 — Node, NestJS e HTTP

> 23/11 – 04/12 · Quiz 27/11 · Acreditação 04/12

| #   | Tema                                                              | Workshop   | Status |
| --- | ----------------------------------------------------------------- | ---------- | ------ |
| 01  | [Node: fundamentos e servidor http nativo](./01-node-masterclass) | W1 · 25/11 | 🟩     |
| 02  | [NestJS: módulos, controllers, providers](./02-nestjs-intro)      | W1 · 25/11 | 🟩     |
| 03  | [HTTP, REST e Postman](./03-http-rest-postman)                    | W2 · 02/12 | 🟩     |
| 04  | [Validação e tratamento de erros no Nest](./04-nest-validacao)    | —          | 🟩     |

## Resumo da sprint

**Período:** 23/11 – 04/12 · Cursos: Node.js Masterclass, NestJS Guide, Postman

**O que ficou claro**

- Express: a requisição passa por uma esteira de middlewares (`req`, `res`, `next`); o `req.user` criado na autenticação chega aos controllers.
- Autenticação com JWT: senha salva com hash, mensagem genérica no login, 401 (quem é você?) × 403 (você não pode).
- NestJS em camadas: Controller (HTTP) → Service (regras) → Repository (dados), ligados por injeção de dependência.
- DIP na prática: o Service depende de uma classe abstrata, e o Module escolhe a implementação.
- Testes com Jest: fake × mock (`jest.fn`), `resetAllMocks` entre os testes, testar regras e não implementação.

**Prática**

- Jobbee API (Express + MongoDB), feita junto com o curso.
- mini-Kanban (NestJS): CRUD, board por coluna, move com posições, cadastro com hash e serialização da resposta.

**O que ainda está nebuloso**

- Testes do move e testes e2e.
- Login com JWT e Guard no Nest.
