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

## Operadores de Query

Referência rápida dos operadores de consulta do MongoDB.

### Operadores de Comparação

| Operador | Descrição                            | Exemplo                                       |
| -------- | ------------------------------------ | --------------------------------------------- |
| `$eq`    | Igual ao valor especificado          | `{ idade: { $eq: 25 } }`                      |
| `$ne`    | Diferente do valor especificado      | `{ status: { $ne: "inativo" } }`              |
| `$gt`    | Maior que o valor especificado       | `{ preco: { $gt: 100 } }`                     |
| `$gte`   | Maior ou igual ao valor especificado | `{ preco: { $gte: 100 } }`                    |
| `$lt`    | Menor que o valor especificado       | `{ estoque: { $lt: 10 } }`                    |
| `$lte`   | Menor ou igual ao valor especificado | `{ estoque: { $lte: 10 } }`                   |
| `$in`    | Está em uma lista de valores         | `{ status: { $in: ["ativo", "pendente"] } }`  |
| `$nin`   | Não está em uma lista de valores     | `{ status: { $nin: ["banido", "inativo"] } }` |

**Sintaxe:**

```js
{
  campo: {
    $operador: valor;
  }
} // $eq, $ne, $gt, $gte, $lt, $lte
{
  campo: {
    $operador: [valor1, valor2];
  }
} // $in, $nin
```

### Operadores Lógicos

| Operador | Descrição                                      | Exemplo                                                  |
| -------- | ---------------------------------------------- | -------------------------------------------------------- |
| `$and`   | Todas as condições precisam ser verdadeiras    | `{ $and: [ { idade: { $gte: 18 } }, { ativo: true } ] }` |
| `$or`    | Pelo menos uma condição precisa ser verdadeira | `{ $or: [ { cidade: "SP" }, { cidade: "RJ" } ] }`        |
| `$nor`   | Nenhuma das condições pode ser verdadeira      | `{ $nor: [ { status: "banido" }, { ativo: false } ] }`   |
| `$not`   | Inverte a condição de um campo                 | `{ preco: { $not: { $gt: 100 } } }`                      |

> `$and`, `$or` e `$nor` ficam na raiz da query e recebem um array de condições. Já o `$not` é aplicado **dentro de um campo** e recebe uma expressão de operador.

### Operadores de Elemento

| Operador  | Descrição                                        | Exemplo                           |
| --------- | ------------------------------------------------ | --------------------------------- |
| `$exists` | Verifica se o campo existe (ou não) no documento | `{ telefone: { $exists: true } }` |
| `$type`   | Verifica se o campo é de um tipo BSON específico | `{ idade: { $type: "number" } }`  |

> O `$type` aceita o nome do tipo (`"string"`, `"number"`, `"bool"`, `"array"`, `"object"`, `"date"`...) ou o código numérico BSON.

### Operadores de Avaliação

| Operador | Descrição                                                                          | Exemplo                                       |
| -------- | ---------------------------------------------------------------------------------- | --------------------------------------------- |
| `$regex` | O valor corresponde a uma expressão regular                                        | `{ nome: { $regex: "^ana", $options: "i" } }` |
| `$expr`  | Permite usar expressões de agregação, como comparar dois campos do mesmo documento | `{ $expr: { $gt: ["$vendas", "$meta"] } }`    |
| `$mod`   | O resto da divisão do valor pelo divisor é igual ao valor informado                | `{ numero: { $mod: [2, 0] } }`                |

> No `$regex`, a opção `"i"` ignora maiúsculas e minúsculas. No `$expr`, os campos são referenciados com `$` na frente (`"$campo"`). O exemplo do `$mod` retorna números pares.

### Operadores de Array

| Operador     | Descrição                                                         | Exemplo                                          |
| ------------ | ----------------------------------------------------------------- | ------------------------------------------------ |
| `$all`       | O array contém **todos** os valores informados, em qualquer ordem | `{ tags: { $all: ["react", "typescript"] } }`    |
| `$elemMatch` | Pelo menos um elemento do array atende a **todas** as condições   | `{ notas: { $elemMatch: { $gte: 7, $lt: 9 } } }` |
| `$size`      | O array tem exatamente o tamanho informado                        | `{ tags: { $size: 3 } }`                         |

> O `$size` só aceita um número exato. Para intervalos, como "mais de 3 itens", use `$expr` com `$size`: `{ $expr: { $gt: [{ $size: "$tags" }, 3] } }`.

---

## 8. Queries

**Pergunta-guia:** que query o board precisa: filtrar pelo dono e ordenar por posição?

Query básica no mongosh:

```js
db.boards.find({ ownerId: "id_do_dono" }).sort({ position: 1 });
```

No MongoDB Nativo / Mongoose (Node.js):

```js
const boards = await Board.find({ ownerId: userId }).sort({ position: 1 });
```

## Consultas com `find()`

### Find com filtro

Retorna os documentos que atendem à condição. Sem filtro, retorna todos.

```js
db.produtos.find(); // todos os documentos
db.produtos.find({ categoria: "eletronicos" }); // filtro simples
db.produtos.find({ preco: { $gte: 100, $lte: 500 } }); // filtro com operadores
```

### Projeção

O segundo parâmetro define quais campos retornar: `1` inclui, `0` exclui. O `_id` vem por padrão, a menos que seja excluído.

```js
db.produtos.find({}, { nome: 1, preco: 1 }); // só nome, preco (e _id)
db.produtos.find({}, { nome: 1, preco: 1, _id: 0 }); // sem o _id
db.produtos.find({}, { descricao: 0 }); // tudo, menos descricao
```

> Não dá para misturar `1` e `0` na mesma projeção. A única exceção é o `_id: 0`.

### Sort

Ordena os resultados: `1` para crescente, `-1` para decrescente.

```js
db.produtos.find().sort({ preco: 1 }); // menor preço primeiro
db.produtos.find().sort({ preco: -1 }); // maior preço primeiro
db.produtos.find().sort({ categoria: 1, preco: -1 }); // por categoria e depois por preço
```

### Limit

Limita a quantidade de documentos retornados.

```js
db.produtos.find().limit(5); // apenas os 5 primeiros
```

### Skip

Pula uma quantidade de documentos antes de retornar.

```js
db.produtos.find().skip(10); // ignora os 10 primeiros
```

### Combinando tudo (paginação)

```js
const pagina = 2;
const porPagina = 10;

db.produtos
  .find({ categoria: "eletronicos" }, { nome: 1, preco: 1, _id: 0 })
  .sort({ preco: -1 })
  .skip((pagina - 1) * porPagina)
  .limit(porPagina);
```

> O MongoDB sempre aplica **sort → skip → limit**, nessa ordem, independente da ordem em que você encadeia os métodos. Para a paginação ficar consistente, use sempre um `sort`.

---

## 9. Updates

**Pergunta-guia:** como o `$inc` poderia fechar o buraco do move num comando só?

Os operadores de atualização alteram campos específicos de um documento sem substituí-lo por inteiro. Eles são usados com `updateOne()`, que atualiza o primeiro documento encontrado, e `updateMany()`, que atualiza todos os documentos que atendem ao filtro.

**Sintaxe:**

```js
db.colecao.updateOne(filtro, { $operador: { campo: valor } }, opcoes);
db.colecao.updateMany(filtro, { $operador: { campo: valor } }, opcoes);
```

### Operadores de Definição e Remoção

| Operador  | Descrição                                                        | Exemplo                                 |
| --------- | ---------------------------------------------------------------- | --------------------------------------- |
| `$set`    | Define o valor de um campo. Se o campo não existir, ele é criado | `{ $set: { status: "ativo" } }`         |
| `$unset`  | Remove um campo do documento                                     | `{ $unset: { telefone: "" } }`          |
| `$rename` | Renomeia um campo, mantendo o valor                              | `{ $rename: { nome: "nomeCompleto" } }` |

> No `$unset`, o valor informado não importa (`""`, `1` ou `true` funcionam igual). Só o nome do campo é considerado.

### Operadores Numéricos

| Operador | Descrição                                                                        | Exemplo                     |
| -------- | -------------------------------------------------------------------------------- | --------------------------- |
| `$inc`   | Incrementa o campo pelo valor informado. Use um número negativo para decrementar | `{ $inc: { estoque: -1 } }` |
| `$mul`   | Multiplica o valor do campo pelo número informado                                | `{ $mul: { preco: 1.1 } }`  |

> Se o campo não existir, o `$inc` cria o campo com o valor informado, e o `$mul` cria o campo com valor `0`.

### Operadores Condicionais

| Operador | Descrição                                                          | Exemplo                              |
| -------- | ------------------------------------------------------------------ | ------------------------------------ |
| `$min`   | Atualiza o campo somente se o novo valor for **menor** que o atual | `{ $min: { menorPreco: 89.9 } }`     |
| `$max`   | Atualiza o campo somente se o novo valor for **maior** que o atual | `{ $max: { pontuacaoMaxima: 150 } }` |

> `$min` e `$max` também funcionam com datas, por exemplo para guardar o primeiro ou o último acesso de um usuário.

### Operadores de Data

| Operador       | Descrição                                                                    | Exemplo                                    |
| -------------- | ---------------------------------------------------------------------------- | ------------------------------------------ |
| `$currentDate` | Define o campo com a data e hora atuais, como `Date` (padrão) ou `Timestamp` | `{ $currentDate: { atualizadoEm: true } }` |

> Para salvar como `Timestamp`, use `{ $currentDate: { campo: { $type: "timestamp" } } }`.

### Operadores de Upsert

| Operador       | Descrição                                                                                                                 | Exemplo                                      |
| -------------- | ------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------- |
| `$setOnInsert` | Define o valor de um campo **apenas** quando o update cria um novo documento. Não tem efeito em documentos que já existem | `{ $setOnInsert: { criadoEm: new Date() } }` |

> O `$setOnInsert` só faz sentido com a opção `{ upsert: true }`, que cria o documento quando nenhum corresponde ao filtro.

### Exemplo combinado

```js
db.produtos.updateOne(
  { sku: "ABC-123" },
  {
    $set: { nome: "Teclado Mecânico" },
    $inc: { vendas: 1 },
    $min: { menorPreco: 249.9 },
    $currentDate: { atualizadoEm: true },
    $setOnInsert: { criadoEm: new Date() },
  },
  { upsert: true },
);
```

Nesse exemplo:

- se o produto **não existir**, ele é criado com todos os campos, incluindo o `criadoEm`;
- se o produto **já existir**, o nome é atualizado, as vendas aumentam em 1, o menor preço só muda se `249.9` for menor que o atual, e o `atualizadoEm` recebe a data atual. O `criadoEm` não é alterado.

---

## 10. Updates de arrays

O MongoDB tem operadores próprios para mexer em arrays dentro de um documento. Eles são usados com `updateOne()` / `updateMany()`, no lugar (ou ao lado) do `$set`.

Documento de exemplo usado nesta seção:

```js
{
  _id: 1,
  nome: "Gustavo",
  tags: ["react", "typescript", "node"],
  notas: [7, 8, 5, 10, 5]
}
```

### `$push`: adiciona um item ao array

Coloca o valor no final do array. Aceita duplicados.

```js
db.alunos.updateOne({ _id: 1 }, { $push: { tags: "mongodb" } });
// tags: ["react", "typescript", "node", "mongodb"]
```

Para adicionar **vários itens de uma vez**, use `$each`. Sem ele, o array inteiro entra como um único elemento:

```js
db.alunos.updateOne(
  { _id: 1 },
  { $push: { tags: { $each: ["docker", "aws"] } } },
);
```

Modificadores que funcionam junto com `$each`:

| Modificador | O que faz                                                          |
| ----------- | ------------------------------------------------------------------ |
| `$position` | Define em qual índice inserir (`0` = início)                       |
| `$sort`     | Ordena o array depois de inserir (`1` crescente, `-1` decrescente) |
| `$slice`    | Limita o tamanho do array (ex.: `-5` mantém só os 5 últimos)       |

```js
// Adiciona a nota, ordena e mantém só as 3 maiores
db.alunos.updateOne(
  { _id: 1 },
  { $push: { notas: { $each: [9], $sort: -1, $slice: 3 } } },
);
// notas: [10, 9, 8]
```

### `$addToSet`: adiciona só se ainda não existir

Funciona como o `$push`, mas **não deixa entrar duplicados** (trata o array como um conjunto).

```js
db.alunos.updateOne({ _id: 1 }, { $addToSet: { tags: "react" } });
// Nada muda: "react" já existe

db.alunos.updateOne(
  { _id: 1 },
  { $addToSet: { tags: { $each: ["react", "next"] } } },
);
// Só "next" é adicionado
```

> Para objetos, a comparação é exata (mesmos campos, na mesma ordem).

### `$pop`: remove o primeiro ou o último item

- `1` remove o **último**
- `-1` remove o **primeiro**

```js
db.alunos.updateOne({ _id: 1 }, { $pop: { tags: 1 } }); // remove "node"
db.alunos.updateOne({ _id: 1 }, { $pop: { tags: -1 } }); // remove "react"
```

### `$pull`: remove os itens que batem com uma condição

Remove **todos** os elementos que atendem a um valor ou a uma query.

```js
// Remove todas as notas 5
db.alunos.updateOne({ _id: 1 }, { $pull: { notas: 5 } });

// Remove todas as notas menores que 7
db.alunos.updateOne({ _id: 1 }, { $pull: { notas: { $lt: 7 } } });
```

Em arrays de objetos, a condição é aplicada aos campos de cada item:

```js
// comentarios: [{ autor: "ana", texto: "..." }, { autor: "joão", texto: "..." }]
db.posts.updateOne({ _id: 1 }, { $pull: { comentarios: { autor: "ana" } } });
```

### `$pullAll`: remove uma lista de valores exatos

Recebe um array de valores e remove **todas as ocorrências** de cada um. Não aceita condições (`$lt`, `$in` etc.), só valores literais.

```js
db.alunos.updateOne({ _id: 1 }, { $pullAll: { tags: ["node", "typescript"] } });
// tags: ["react"]
```

### Resumo

| Operador    | Ação                                       | Duplicados  | Aceita condição |
| ----------- | ------------------------------------------ | ----------- | --------------- |
| `$push`     | Adiciona                                   | Permite     | —               |
| `$addToSet` | Adiciona se não existir                    | Não permite | —               |
| `$pop`      | Remove o primeiro (`-1`) ou o último (`1`) | —           | Não             |
| `$pull`     | Remove o que bate com valor/query          | —           | Sim             |
| `$pullAll`  | Remove uma lista de valores exatos         | —           | Não             |

> **`$pull` x `$pullAll`:** `{ $pull: { tags: { $in: ["a", "b"] } } }` faz o mesmo que `{ $pullAll: { tags: ["a", "b"] } }`. O `$pullAll` é só um atalho para quando você já tem os valores exatos.

---

## 11. Indexes

**Pergunta-guia:** por que um índice acelera a leitura e deixa a escrita mais lenta?

Funcionam como o **índice remissivo no final de um livro técnico**: uma estrutura auxiliar que evita percorrer todos os dados para encontrar uma informação específica.

### O problema sem index (`COLLSCAN`)

Sem um índice, buscar documentos equivale a ler um livro de 1.000 páginas da primeira à última para achar um termo.

- No MongoDB, isso se chama **`COLLSCAN`** (_Collection Scan_): ao rodar `db.tarefas.find({ status: 'concluida' })`, o banco lê **todos os documentos da coleção** um por um para verificar quais batem com o filtro.
- Com poucos registros é imperceptível, mas em coleções grandes degrada a performance da API.

### Como funciona com index (`IXSCAN`)

Ao criar um índice em um campo (ex.: `db.tarefas.createIndex({ status: 1 })`), o MongoDB monta uma estrutura separada e ordenada (**B-Tree**) guardando apenas o valor do campo e o ponteiro para o documento completo no disco.

- Na busca pelo campo indexado, ocorre um **`IXSCAN`** (_Index Scan_): o banco consulta a árvore ordenada e vai direto aos documentos exatos, sem varrer a coleção inteira.

### Pontos essenciais e trade-offs

- **`_id` já vem indexado:** Todo documento recebe automaticamente um índice único no campo `_id`, tornando buscas por ID sempre rápidas por padrão.
- **O trade-off (custo vs. benefício):** Índices aceleram muito as **leituras (`find`, `sort`)**, mas tornam as **escritas (`insert`, `update`, `delete`)** ligeiramente mais lentas e consomem memória RAM, pois cada alteração exige atualizar também a árvore do índice.
- **Regra prática:** Crie índices apenas nos campos usados com frequência em filtros (`find`), ordenações (`sort`) ou regras de unicidade (`unique: true` em campos como `email`, ou índices compostos como `{ status: 1, position: 1 }` no Kanban).

---

## 12. Aggregation

**Pergunta-guia:** dava para montar o board com um `$group` em vez de filtrar no Service?

Funciona como uma **linha de montagem de dados (Aggregation Pipeline)**: em vez de apenas buscar documentos brutos como no `find()`, os dados passam por uma sequência de **estágios**, onde o resultado de uma etapa alimenta a próxima, permitindo filtrar, agrupar, calcular e remodelar documentos direto no motor do MongoDB.

### Por que usar (vs. calcular no Node/NestJS)

- Evita trafegar milhares de documentos pela rede e processar loops pesados (`.filter()`, `.reduce()`) na memória da API.
- O banco entrega o dado já consolidado (contagens, somas, médias, rankings).

### Estágios mais comuns do Pipeline (`db.colecao.aggregate([...])`)

- **`$match`:** Filtra os documentos que entram na esteira (equivalente ao `find()`). _Boa prática:_ usar sempre como **primeiro estágio** para aproveitar os **indexes** e reduzir o volume processado nas etapas seguintes.
- **`$group`:** Agrupa documentos por uma chave definida em `_id` e aplica acumuladores como `$sum` (soma/contagem), `$avg` (média), `$min` e `$max`.
- **`$project`:** Molda o formato de saída (inclui/exclui campos com `1` ou `0`, renomeia chaves e cria campos calculados).
- **`$sort` e `$limit`:** Ordena os resultados consolidados e restringe a quantidade final retornada.
- **`$lookup`:** Faz o equivalente a um `LEFT JOIN`, cruzando documentos de outra coleção no mesmo banco.

### Exemplo prático (Contagem de tarefas por status no Kanban)

```javascript
db.tasks.aggregate([
  // 1. Filtra pelo dono (usa índice)
  { $match: { userId: ObjectId("675f...") } },
  // 2. Agrupa por status e soma 1 para cada tarefa
  { $group: { _id: "$status", total: { $sum: 1 } } },
  // 3. Ordena da coluna com mais tarefas para a com menos
  { $sort: { total: -1 } },
]);
```
