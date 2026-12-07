# NestJS Guide — seções 1 a 11

> Sprint 1 · Curso _NestJS: The Complete Developer's Guide_ (Udemy) · 27/11 – 04/12
> Prática: **mini-Kanban** (`./mini-kanban`), ensaio do Desafio 1

## Pergunta-guia

**Pergunta:** Como a injeção de dependência do Nest se conecta ao DIP (Dependency Inversion Principle) que eu já estudei?

**Minha resposta:**
No NestJS, a Injeção de Dependência (DI) é o mecanismo central que implementa a Inversão de Controle (IoC). Em vez de a classe criar as próprias dependências com `new`, o container do Nest instancia essas dependências e as entrega, geralmente pelo constructor.

Mas DI sozinha **não garante** o DIP. No começo, o meu `TaskService` recebia o `TaskRepositoryInMemory` por injeção, ou seja, havia DI, mas ele dependia de uma classe **concreta**. O DIP só apareceu quando:

1. criei a classe abstrata `TaskRepository` (o contrato);
2. fiz o Service depender do contrato: `constructor(private readonly tasksRepo: TaskRepository)`;
3. liguei o contrato à implementação no Module: `{ provide: TaskRepository, useClass: TaskRepositoryInMemory }`.
   Agora, para trocar o array pelo Mongo, muda **uma linha no Module**, e o Service não muda.
   Usei classe abstrata, e não `interface`, porque a interface some depois de compilar, e o Nest precisa de uma "chave" que exista em tempo de execução para saber o que injetar.

## O que estudei

- [x] Nest CLI (`nest new`, `nest g resource`, `nest g module/service/controller`)
- [x] Módulos, `imports` e `exports`
- [x] Controllers e decorators de rota
- [x] Providers, services e injeção de dependência
- [x] Validação com DTO + `ValidationPipe`
- [x] Services e repositories (DIP com classe abstrata)
- [x] `create` × `save` (TypeORM)
- [x] Serialização com interceptor + DTO de saída (`@Expose`)
- [x] Decorator próprio (`@Serialize`)
- [x] Cadastro com hash de senha (`AuthModule` usando o `UsersModule`)
- [x] Testes do controller com `TestingModule`
- [x] Testes unitários do Service com o repositório mockado (`jest.fn`)
- [x] Ciclo de uma requisição

## Conceitos-chave (com minhas palavras)

| Conceito    | O que é                                                                                    | Analogia (restaurante)                                                     |
| ----------- | ------------------------------------------------------------------------------------------ | -------------------------------------------------------------------------- |
| Module      | Agrupa e conecta controllers e providers; `exports` libera o que outros módulos podem usar | Os departamentos de uma empresa (RH, Financeiro, Vendas)                   |
| Controller  | HTTP: recebe a requisição, repassa e responde                                              | O garçom: anota o pedido, entrega o prato e não sabe como a comida é feita |
| Service     | Decide e executa as regras de negócio; transforma DTO em Task                              | O chef: recebe o pedido, aplica as receitas e prepara o prato              |
| Repository  | Guarda e busca dados; não decide nada; devolve `null` quando não acha                      | A despensa: guarda e entrega ingredientes, não escolhe o cardápio          |
| DTO + Pipe  | O DTO descreve o formato da entrada; o Pipe valida e transforma                            | A comanda conferida antes de ir para a cozinha                             |
| Guard       | Decide se a requisição pode chegar ao controller (autenticação, papéis)                    | O segurança na porta                                                       |
| Interceptor | Roda antes e depois do controller e pode alterar a resposta                                | Quem embala o prato antes de sair                                          |
| Decorator   | A "etiqueta" (`@`) que diz ao Nest o papel de cada coisa                                   | O crachá de cada funcionário                                               |

### Fluxo de uma requisição

```
Requisição → Guard → Pipe (DTO) → Controller → Service → Repository
                                                  ↓
Resposta  ←  Interceptor  ←  Controller  ←  Service (Task)
```

### Service × Repository

**Pergunta-chave: "se eu trocar o banco, esse código muda?"**
Não muda → **Service**. Muda → **Repository**.

```
DTO ──(Service: regras de negócio)──→ Task ──(Repository: formato do banco)──→ banco
```

### UsersService × AuthService

- **`UsersService`:** guarda e busca usuários. Não sabe nada de hash nem de token.
- **`AuthService`:** cuida da conta (cadastro, e depois login). Usa o `UsersService` para buscar e criar.
- O `UsersModule` **exporta** o `UsersService`, e o `AuthModule` **importa** o `UsersModule`. Sem um dos dois: _"Nest can't resolve dependencies of the AuthService"_.

## Resumo por seção

<!-- Isso existe para ___. Fica na camada ___. Sem isso, ___. -->

**Seções 2–3 — Básico e Nest CLI:** O Nest existe para organizar uma API Node em camadas com papéis claros. A CLI gera a estrutura (module, controller, service) já ligada. Sem ele, cada projeto Express inventa sua própria organização.

**Seção 4 — Pipes:** Existe para validar e transformar os dados de entrada antes do controller. Fica entre a requisição e o controller, usando o DTO. Sem isso, dados inválidos chegam às regras de negócio.

**Seção 5 — Services e Repositories:** Existe para separar decisão (Service) de armazenamento (Repository). O Service depende de um contrato, não do banco. Sem isso, trocar o banco obriga a reescrever as regras.

**Seção 6 — Módulos:** Existe para agrupar uma funcionalidade e controlar o que ela expõe (`exports`) e de quem depende (`imports`). Sem isso, tudo enxerga tudo, e as dependências viram bagunça.

**Seções 7–8 — Projeto e TypeORM:** _(só conceitos)_ O repository do ORM é a camada de acesso a dados; as entidades descrevem as tabelas.

**Seção 9 — Criar e salvar usuários:** `create` monta a entidade sem tocar no banco; `save` grava. No TypeORM a separação importa por causa dos hooks. No mini-Kanban: o Service monta a Task e o Repository só salva.

**Seção 10 — Serialização:** Existe para controlar o que sai na resposta (por exemplo, nunca devolver a senha). Fica num interceptor, que transforma o resultado num DTO de saída com `@Expose()`. Sem isso, a entidade inteira vaza para o cliente.

**Seção 11 — Autenticação (em andamento):** O cadastro gera o hash da senha antes de salvar e recusa e-mail repetido com 409. Fica no `AuthService`, separado do `UsersService`. Sem isso, a senha seria salva em texto puro.

## Exercício: mini-Kanban

**Objetivo:** API de tarefas de um quadro Kanban, aplicando cada seção do curso.

**Rotas**

- [x] `GET /tasks`
- [x] `GET /tasks/:id`
- [x] `POST /tasks`
- [x] `PATCH /tasks/:id`
- [x] `DELETE /tasks/:id`
- [x] `GET /tasks/board`: tarefas agrupadas por status e ordenadas por posição
- [x] `PATCH /tasks/:id/move`: muda de coluna, com posição opcional
- [x] `POST /auth/signup`: cadastro com hash de senha
- [ ] `POST /auth/login`: devolve um JWT
- [ ] Rotas de tarefas protegidas por Guard e ligadas ao dono

**Decisões**

- Toda tarefa nasce em `TODO`.
- A tarefa nova entra no **fim** da coluna (`position` = quantidade de tarefas na coluna).
- O move fecha o buraco na coluna de origem (`closeGap`) e abre espaço no destino (`openGap`).
- O delete reaproveita o `closeGap()`.
- Mover para a mesma coluna não faz nada.
- O Repository não conhece DTOs nem lança erros HTTP: quem decide o 404 é o Service.
- Métodos de busca (`findByEmail`) devolvem `null`; quem chama decide o erro (404, 409 ou 401, conforme o caso).
- A senha nunca volta na resposta: `@Serialize(UserDto)` na **classe** dos controllers que devolvem usuários.

**Como rodar:**

```bash
cd mini-kanban
npm install
npm run start:dev
```

**Testes:**

```bash
npm run test
```

## O que deu errado (e por quê)

- **O update não atualizava:** a tarefa voltava sem a mudança. Causa: a ordem do spread estava invertida no Service, `{ ...dto, ...task }` em vez de `{ ...task, ...dto }`, então os valores antigos sobrescreviam os novos.
- **O move:** o método estava muito grande. Extraí `closeGap()` e `openGap()` e reaproveitei o `closeGap()` no delete.
- **O Service dependia do `InMemory` concreto:** havia DI, mas não DIP. Correção: o Service depende da classe abstrata, e o Module escolhe a implementação.
- **O teste de delete esperava `null`:** o `GET` de uma tarefa inexistente respondia 200 com `null`, enquanto o `PATCH` respondia 404. Correção: o `findById` do Service lança `NotFoundException`.
- **`mockResolvedValue` com tipo `never`:** o `countByStatus` do contrato era síncrono. Correção: `Promise<number>`, igual aos outros métodos (o Mongo vai ser assíncrono).
- **Os mocks vazavam entre os testes:** o `jest.clearAllMocks()` zera as chamadas, mas mantém o retorno configurado. Correção: `jest.resetAllMocks()`.
- **O signup respondia 404 "Email not found":** o `findByEmail` lançava erro quando não encontrava, mas no cadastro "não encontrar" é o caminho feliz. Correção: o `findByEmail` devolve `null`, e o `signup` lança 409 quando **encontra**.
- **O `@Serialize` não funcionava:** o interceptor estava aplicado no `UsersController`, e a rota testada era do `AuthController`. Lição: um decorator vale só para o que está logo abaixo dele. Para descobrir, um `console.log` dentro do `intercept` mostrou que ele nem rodava.

## Dúvidas em aberto

- [ ] Move: reordenar dentro da mesma coluna (deslocar só as tarefas entre a posição antiga e a nova)
- [ ] Move: testes unitários (um por linha da tabela "antes, ação, depois")
- [ ] Mongo: o move faz vários updates em sequência; usar transação ou `bulkWrite`
- [ ] Testes e2e para validar o DTO (o `ValidationPipe` não roda quando o controller é chamado direto)
- [ ] Login com JWT, `AuthGuard` e decorator `@CurrentUser()`
- [ ] Ligar as tarefas ao dono: filtrar o board por usuário e checar o dono em update, move e delete

## Referências

- Udemy: _NestJS: The Complete Developer's Guide_, seções 1–11
- Docs: https://docs.nestjs.com/first-steps
- Docs: https://docs.nestjs.com/providers (DI e providers customizados com `useClass`)
- Docs: https://docs.nestjs.com/techniques/validation
- Docs: https://docs.nestjs.com/interceptors
