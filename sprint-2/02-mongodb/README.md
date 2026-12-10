# MongoDB — anotações

> Sprint 2 · Curso _MongoDB: NoSQL do Básico ao Avançado_ (Udemy) · a partir de 08/12
> Mongo rodando no Docker: `mongodb://localhost:27018` (ver anotações de Docker)

## Índice

1. [Introdução](#1-introdução)
2. [Instalação](#2-instalação)
3. [Básico](#3-básico)
4. [CRUD](#4-crud)
5. [Modelagem e relacionamentos](#5-modelagem-e-relacionamentos)
6. [Schema e validation](#6-schema-e-validation)
7. [Preparações para as queries](#7-preparações-para-as-queries)
8. [Queries](#8-queries)
9. [Queries: combinando operadores](#9-queries-combinando-operadores)
10. [Updates](#10-updates)
11. [Updates de arrays](#11-updates-de-arrays)
12. [Indexes](#12-indexes) _(semana 2)_
13. [Aggregation](#13-aggregation) _(semana 2)_
14. [Do mongosh para o Mongoose](#do-mongosh-para-o-mongoose)
15. [Cola de comandos](#cola-de-comandos)
16. [O que deu errado (e por quê)](#o-que-deu-errado-e-por-quê)
17. [Dúvidas em aberto](#dúvidas-em-aberto)

---

## 1. Introdução

## O que é NoSQL?

Enquanto os bancos de dados tradicionais (relacionais/SQL, como MySQL e PostgreSQL) exigem estrutura rígida definida antes de salvar qualquer dado, o NoSQL foca em flexibilidade, escalabilidade horizontal e alto desempenho para grande volumes de dados ou estruturas que mudam com frequência. Ao pensar em documentos em vez de linhas, você passa a agrupar todas as informações de uma entidade em um único objeto flexível (geralmente em formato JSON), eliminando a necessidade de dividir dados relacionados em várias tabelas diferentes.

### O que muda: Documentos vs. Linhas de Tabela

A transição do modelo relacional para o modelo orientado a documentos altera a forma como você modela, lê e escala sua aplicação.

| Característica  | Modelo Relacional (linhas)                                                  | Modelo de Documentos (NoSQL)                                             |
| --------------- | --------------------------------------------------------------------------- | ------------------------------------------------------------------------ |
| Unidade básica  | Uma linha (registro) dentro de uma tabela rígida.                           | Um documento independente dentro de uma coleção.                         |
| Esquema         | **Fixo**: todas as linhas da tablea devem ter exatamente as mesmas colunas  | **Dinâmico**: cada documento na mesma coleção pode ter campos diferentes |
| Relacionamentos | **Normalização**: Dados são divididos em várias tabelas e unidas via `JOIN` | **Aninhamento** (Embedding): guardados dentro do mesmo documento.        |
| Escalabilidade  | **Vertical**: Aumenta-se a potência de um único servidor                    | **Horizontal**: Divide-se os dados facilmente entre vários servidores    |

---

## 2. Instalação

Uso o Mongo pelo Docker (compose), na porta `27018`. Conexão pelo Compass ou pelo terminal:

```bash
docker compose exec mongo mongosh
```

---

## 3. Básico

<!-- Banco, coleção, documento, _id... -->

| SQL    | MongoDB   |
| ------ | --------- |
| banco  | banco     |
| tabela | coleção   |
| linha  | documento |
| coluna | campo     |

---

## 4. CRUD

As operações CRUD no MongoDB são Create, Read, Update e Delete, usadas para manipular documentos dentro de uma coleção _(collection)_.

**Create** -> Criar um recurso

- `insertOne()` insere um único documento
- `insertMany()` insere vários documentos de uma vez

**Read** -> Ler o recurso

- `find()` retorna os documentos encontrados (com {} retorna todos)
- `findOne()` retorna apenas o primeiro documento correspondente

**Update** -> Atualizar o recurso

- `updateOne()` atualiza o primeiro documento que bate com o filtro
- `updateMany()` atualiza todos os documentos que atendem o filtro
- `replaceOne()` substitui um documento inteiro por outro

**Delete** -> Deletar o recurso

- `deleteOne()` apaga o primeiro documento correspondente
- `deleteMany()` apaga todos os documentos que atendem o filtro

---

## 5. Modelagem e relacionamentos

**Pergunta-guia:** as tarefas ficam dentro do usuário ou numa coleção própria? Por quê?

## Embutir (Embedding) vs. Referenciar (Referencing): quando usar cada um

Embutir (Embedding) significa guardar documentos relacionados dentro de um único documento pai, enquanto Referenciar (Referencing) significa armazenar o `_id` de um documento dentro de outro (semelhante a uma chave estrangeira no SQL). O padrão mais utilizado e recomendado é embutir, pois permite ler e atualizar dados relacionados em uma única operação atômica. Você deve referenciar apenas quando o crescimento dos dados, a duplicação ou o acesso independente justificarem o custo de consultas extras.

No **Kanban:** por exemplo, as tarefas ficam numa coleção própria, com referência ao dono (`user: ObjectId`), porque crescem sem limite e são acessadas sozinhas (board, move, delete). Já uma checklist ou as tags de uma tarefa poderiam ficar embutidas nela: são poucas e sempre lidas junto.

| Critério            | Embutir (Embedding)                                        | Referenciar (Referencing)                                |
| ------------------- | ---------------------------------------------------------- | -------------------------------------------------------- |
| Performance Leitura | **Alta** (tudo vem de uma única consulta)                  | **Moderada** (exige múltiplas consultas ou `$lookup`)    |
| Performance Escrita | **Moderada** (atualizar dados duplicados dá mais trabalho) | **Alta** (atualiza o dado em um único lugar)             |
| Tamanho documento   | Risco de atingir o limite de 16MB                          | Documentos permanecem pequenos e leves                   |
| Consistência        | Atômica no nível do documento único                        | Exigem transações multi-documento para atomicidade total |

---

## 6. Schema e validation

**Pergunta-guia:** se o Nest já valida com DTO, para que validar também no banco?

A API não é o único caminho até o banco. O DTO só valida o que chega por uma requisição HTTP. Mas os dados podem entrar por outros lugares: alguém editando pelo Compass ou pelo `mongosh`, um script de importação, outro serviço usando o mesmo banco. Nenhum desses passa pelo `ValidationPipe`. O validator do banco vale para todos.
O DTO não vê tudo que é gravado. Ele valida o que o cliente envia. Mas o Service acrescenta campos que nunca passaram pelo DTO: `status`, `position`, `user`. Se um bug no Service gravar `position: -1`, o DTO não tem como perceber. O validator do banco pega esse tipo de erro do seu próprio código.

Os papéis são diferentes:

|           | DTO (Nest)                                          | Validator (MongoDB)                    |
| --------- | --------------------------------------------------- | -------------------------------------- |
| Valida    | a entrada da requisição                             | o documento que vai ser gravado        |
| Vale para | só quem passa pela API                              | qualquer escrita, de qualquer origem   |
| Para quê  | responder 400 com uma mensagem clara para o cliente | garantir que nunca entre lixo no banco |

Para finalizar, o DTO valida a entrada da API; o validator do banco valida qualquer gravação, de qualquer origem. Ele também pega erros do meu próprio código nos campos que o Service preenche e que o DTO nunca viu. São camadas diferentes: uma responde bem ao cliente, a outra garante a integridade dos dados.

---

## 7. Preparações para as queries

<!-- -->

---

## 8. Queries

**Pergunta-guia:** que query o board precisa: filtrar pelo dono e ordenar por posição?

<!-- find com filtro, projeção, sort, limit, skip -->

---

## 9. Queries: combinando operadores

<!-- $gt, $lt, $in, $and, $or... -->

| Operador | O que faz | Exemplo |
| -------- | --------- | ------- |
|          |           |         |

---

## 10. Updates

**Pergunta-guia:** como o `$inc` poderia fechar o buraco do move num comando só?

<!-- $set, $inc, $unset... -->

---

## 11. Updates de arrays

<!-- $push, $pull, $addToSet... -->

---

## 12. Indexes

**Pergunta-guia:** por que um índice acelera a leitura e deixa a escrita mais lenta?

<!-- -->

---

## 13. Aggregation

**Pergunta-guia:** dava para montar o board com um `$group` em vez de filtrar no Service?

<!-- $match, $group, $sort... -->

---

## Do mongosh para o Mongoose

O curso usa o `mongosh`. No Desafio, uso o Mongoose (`@nestjs/mongoose`). A ideia é a mesma, só muda a forma de escrever.

| No mongosh                          | No Mongoose                               |
| ----------------------------------- | ----------------------------------------- |
| `db.tasks.find({ status: "TODO" })` | `this.taskModel.find({ status: 'TODO' })` |
|                                     |                                           |

<!-- Ir acrescentando os equivalentes ao longo do curso -->

---

## Cola de comandos

| Comando            | O que faz                                             |
| ------------------ | ----------------------------------------------------- |
| `show dbs`         | Lista os bancos                                       |
| `use <banco>`      | Entra num banco (cria ao gravar o primeiro documento) |
| `show collections` | Lista as coleções do banco atual                      |

---

## O que deu errado (e por quê)

<!-- Erro → causa → correção -->

- ***

## Dúvidas em aberto

- [ ]
