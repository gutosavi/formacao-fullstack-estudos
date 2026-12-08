# Docker — anotações de fundamentos

> Sprint 2 · Curso _Docker: Fundamentos_ (Udemy) · a partir de 07/12

## Índice

1. [Imagem × container](#1-imagem--container)
2. [Dockerfile](#2-dockerfile)
3. [Portas: host × container](#3-portas-host--container)
4. [Criando e gerenciando containers](#4-criando-e-gerenciando-containers)
5. [Networking](#5-networking)
6. [Volumes e persistência](#6-volumes-e-persistência)
7. [Docker compose](#7-docker-compose)
8. [Imagens de softwares populares](#8-imagens-de-softwares-populares)
9. [Docker Hub](#9-docker-hub)
10. [Cola de comandos](#cola-de-comandos)
11. [O que deu errado (e por quê)](#o-que-deu-errado-e-por-quê)
12. [Dúvidas em aberto](#dúvidas-em-aberto)

---

## 1. Imagem × container

- **Imagem:** pacote/template usado para criar containers. Não muda depois de criada.
- **Container:** instância executável de uma imagem. Dá para ter vários containers da mesma imagem.
- `docker build` cria uma imagem a partir de um `Dockerfile`.
- `docker run` cria e inicia um container usando uma imagem.

**Analogia:** a imagem é a receita e o container é o bolo

---

## 2. Dockerfile

```dockerfile
FROM node:latest

WORKDIR /app

COPY . .

RUN npm install

CMD ["npm", "start"]

EXPOSE 3000
```

| Instrução | O que faz                                                           |
| --------- | ------------------------------------------------------------------- |
| `FROM`    | Imagem base de onde a nova imagem parte                             |
| `WORKDIR` | Pasta de trabalho dentro do container (cria se não existir)         |
| `COPY`    | Copia arquivos do host para dentro da imagem                        |
| `RUN`     | Executa um comando **durante o build** (ex.: instalar dependências) |
| `CMD`     | Comando que roda **quando o container inicia**                      |
| `EXPOSE`  | Documenta a porta da aplicação (ver abaixo)                         |

### O que `EXPOSE` faz?

`EXPOSE` documenta a porta em que o serviço pretende escutar dentro do container. **Não abre a porta no host, não publica a porta e não altera a porta da aplicação.**

A publicação é feita com `-p` no `docker run`.

### Para revisar depois

- [x] `RUN` × `CMD`: um roda no build, o outro quando o container sobe.
- [x] `.dockerignore` com `node_modules`, para não copiar a pasta local para a imagem.
- [x] Usar uma versão fixa em vez de `node:latest` (ex.: `node:22-alpine`), para o build não mudar sozinho quando sair uma versão nova.
- [x] Copiar o `package*.json` e rodar o `npm install` **antes** do `COPY . .`, para aproveitar o cache de camadas.

---

## 3. Portas: host × container

O parâmetro `-p` segue esta estrutura:

```bash
-p PORTA_DO_HOST:PORTA_DO_CONTAINER
```

Exemplo:

```bash
docker run -it -p 3001:3000 express
```

O acesso é feito por `http://localhost:3001` no computador (host), e o Docker encaminha o tráfego para a porta `3000` dentro do container.

**Importante:** a aplicação dentro do container precisa realmente escutar na porta interna mapeada. Por exemplo:

```js
const port = 3000;

app.listen(port, () => {
  console.log(`Example app listening at http://localhost:${port}`);
});
```

---

## 4. Criando e gerenciando containers

## O que eu fiz

1. Construí a imagem a partir do `Dockerfile`:

```bash
docker build -t express .
```

2. Criei e iniciei um container dessa imagem, mapeando a porta `3001` do host para a `3000` do container:

```bash
docker run -it -p 3001:3000 express
```

3. Acessei a aplicação em `http://localhost:3001`.

### O ciclo de vida de um container

```
docker run  →  rodando  →  docker stop  →  parado  →  docker start  →  rodando
                                              ↓
                                          docker rm  →  removido
```

- `docker run` **sempre cria um container novo**. Para voltar a usar um container parado, use `docker start`.
- Parar não apaga: o container parado continua existindo e aparece no `docker ps -a`.
- Só depois do `docker rm` ele deixa de existir. Os dados que estavam dentro dele vão junto (ver [Volumes](#6-volumes-e-persistência)).

### Outros comandos de gerenciamento

<!-- Marque os que o professor usou e anote o que mais aparecer -->

| Comando                                               | O que faz                                                                        |
| ----------------------------------------------------- | -------------------------------------------------------------------------------- |
| `docker run -d -p 3001:3000 --name minha-api express` | `-d` roda em segundo plano (libera o terminal); `--name` dá um nome ao container |
| `docker stop <nome ou id>`                            | Para o container                                                                 |
| `docker start <nome ou id>`                           | Inicia de novo um container parado                                               |
| `docker rm <nome ou id>`                              | Remove um container parado                                                       |
| `docker logs <nome ou id>`                            | Mostra o que a aplicação escreveu no console (útil com `-d`)                     |
| `docker exec -it <nome ou id> sh`                     | Abre um terminal **dentro** do container em execução                             |
| `docker rmi <imagem>`                                 | Remove uma imagem                                                                |

**`-it` × `-d`:** com `-it`, o terminal fica preso ao container (dá para ver os logs e parar com Ctrl+C). Com `-d`, o container roda em segundo plano, e você vê os logs com `docker logs`.

---

## 5. Networking

## O que é

Docker networking é o sistema que permite que containers se comuniquem entre si, com a máquina hospedeira (host) e com redes externas, mantendo o isolamento e a segurança das aplicações. Ele funciona como uma camada de rede virtual gerenciada pelo Docker, permitindo controlar quais serviços conversam entre si e quais portas ficam acessíveis fora do ambiente.

As redes no Docker funcionam usando drivers e por isso existem vários drivers que podem ser usados como: bridge (padrão), host, overlay, ipvlan, macvlan, none.

### Principais tipos de rede

**Bridge**: Rede virtual padrão para containers no mesmo host, funcionando como uma espécie de switch interno. Em redes bridge criadas por você, containers costumam se encontrar pelo nome do serviço.
**Host**: Remove o isolamento de rede entre o container e o host, fazendo o container compartilhar diretamente a rede da máquina hospedeira.
**Overlay**: Conecta containers espalhados por diferentes hosts, comum em cenários de cluster (como o Docker Swarm).
**Ipvlan**: Conecta containers diretamente a uma interface (ou subinterface) de rede do host Linux, sem usar bridge tradicional nem mapeamento de portas.
**Macvlan**: Atribui um endereço MAC e um IP da própria rede física ao container, fazendo-o aparecer como outro dispositivo na rede local.
**None**: Desativa a rede do contêiner, deixando-o isolado sem acesso à rede externa ou a outros containers.

---

## 6. Volumes e persistência

<!-- Por que os dados somem quando o container é removido, e como o volume resolve isso? -->

## O que é

Volume é um mecanismo para persistir dados de um container Docker. São totalmente gerenciados pelo Docker. Podem ser compartilhados com segurança entre vários containers, funcionam tanto com Linux quanto com Windows, facilita o processo de backup de dados, podem ser armazenados em hosts remotos ou provedores de nuvem e podem ser criptografados.

### Por que os dados somem?

Os dados somem quando o container é removido porque ele usa uma camada gravável temporária ligada ao ciclo de vida daquela instância. Containers foram feitos para serem fáceis de criar, destruir e substituir (efêmeros). Se você remove o container, essa camada gravável vai junto, e tudo que estava só ali desaparece _(se o container só parou, os dados ainda existem até você removê-lo)_.

### Como o volume resolve isso?

O volume resolve isso guardando os dados fora do container, em uma área gerenciada pelo Docker no host, para que eles continuem existindo mesmo se o container for apagado ou recriado.

**Ciclo de vida separado**: O volume fica fora do container, então apagar ou atualizar o container não apaga o volume
**Reaproveitamento fácil**: Você pode plugar o mesmo volume em um container novo (por exemplo, ao subir uma versão nova de um banco de dados) e manter os dados intactos.
**Melhor organização**: Facilita backup, migração e compartilhamento de dados entre containers sem depender do sistema de arquivos interno de cada um.

### Como criar e utilizar?

Criar o volume:

```bash
docker volume create meu-volume
```

Executar um container utilizando o volume:

```bash
docker run -it -v meu-volume:/app/data node
```

Nesse exemplo:

- `meu-volume`: nome do volume.
- `/app/data`: diretório dentro do container onde o volume será montado.

### Comandos importantes

| Comando                        | O que faz                     |
| ------------------------------ | ----------------------------- |
| `docker volume ls`             | Lista os volumes              |
| `docker volume create <nome>`  | Cria um volume                |
| `docker volume inspect <nome>` | Exibe detalhes                |
| `docker volume rm <nome>`      | Remove um volume              |
| `docker volume prune <nome>`   | Remove volumes não utilizados |

### Volume x Bind Mount

Existe uma diferença importante:

- **Volume**: o Docker gerencia o armazenamento dos dados.
- **Bind Mount**: você compartilha diretamente uma pasta ou arquivo do seu computador com o container.
  Ambos permitem persistência e compartilhamento de arquivos, mas atendem a necessidades diferentes.

---

## 7. Docker compose

Sobe vários containers (ex.: API + Mongo) a partir de **um arquivo só**, o
`docker-compose.yml`, em vez de vários `docker run` com muitas flags.

### O que eu fiz

1. Criei o `docker-compose.yml` com um serviço do MongoDB.
2. Subi com `docker compose up -d`.
3. Conectei a aplicação Node no banco com uma função `connectDatabase`
   (arquivo `database.js`), importada no servidor.
4. Conectei pelo Compass em `mongodb://localhost:27018`.

### Exemplo de `docker-compose.yml`

<!-- Substituir pelo meu arquivo -->

```yaml
services:
  mongo:
    image: mongo:latest
    ports:
      - "27018:27017" # host:container (27017 do host já é do Mongo do Windows)
    volumes:
      - mongo_data:/data/db
volumes:
  mongo_data:
```

- `services`: cada item vira um container.
- `image`: a imagem usada (aqui, a oficial do Mongo, baixada do Docker Hub).
- `ports`: o mesmo `-p HOST:CONTAINER` do `docker run`.

### Comandos

| Comando                         | O que faz                                                                  |
| ------------------------------- | -------------------------------------------------------------------------- |
| `docker compose up -d`          | Cria e sobe todos os serviços em segundo plano                             |
| `docker compose down`           | Para e **remove** os containers (os dados vão junto, se não houver volume) |
| `docker compose ps`             | Lista os serviços do compose                                               |
| `docker compose logs <serviço>` | Mostra os logs de um serviço                                               |

### A string de conexão depende de onde a aplicação roda

| A aplicação roda...                                        | String de conexão                                                              |
| ---------------------------------------------------------- | ------------------------------------------------------------------------------ |
| no meu computador (`npm run start`), só o Mongo no compose | `mongodb://localhost:27018/<banco>` (porta do **host**)                        |
| também dentro do compose                                   | `mongodb://mongo:27017/<banco>` (**nome do serviço** + porta do **container**) |

Dentro de um container, `localhost` é o próprio container, não o meu computador.

### Teste de persistência

- `down` + `up` → o documento continuou (volume funcionando).
- `down -v` + `up` → o documento sumiu (prova de que o volume guardava os dados).

**Feito**: os dados sobrevivem ao `docker compose down` por causa do volume.
Detalhes em [Volumes](#6-volumes-e-persistência).

---

## 8. Imagens de softwares populares

Quase todo software tem uma **imagem oficial** pronta: não é preciso instalar
nada na máquina. Para usar uma, eu preciso saber: a imagem e a versão
(`mongo:8`), a porta, as variáveis de ambiente e a pasta onde ela guarda os
dados (para o volume). Tudo isso está na página da imagem no Docker Hub.

Para a minha aplicação (Nest, Next...), eu escrevo um `Dockerfile` partindo
de uma imagem base, como `node`.

---

## 9. Docker Hub

É o **registro de imagens**, como o GitHub é para código e o npm para pacotes.

```bash
docker pull mongo                             # baixa uma imagem
docker login                                  # entra na conta
docker build -t meu-usuario/minha-api:1.0 .   # cria a imagem com o meu usuário no nome
docker push meu-usuario/minha-api:1.0         # publica no Docker Hub
```

---

## Cola de comandos

| Comando                               | O que faz                                                                                                   |
| ------------------------------------- | ----------------------------------------------------------------------------------------------------------- |
| `docker build -t express .`           | Constrói uma imagem a partir do `Dockerfile` da pasta atual. `-t` dá o nome; `.` é o contexto de build      |
| `docker run -it -p 3001:3000 express` | Cria e inicia um container. `-i` mantém a entrada aberta, `-t` cria um terminal, `-p` mapeia host:container |
| `docker images`                       | Lista as imagens                                                                                            |
| `docker ps`                           | Lista os containers em execução                                                                             |
| `docker ps -a`                        | Lista todos os containers, inclusive os parados                                                             |

---
