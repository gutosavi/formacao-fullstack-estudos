# Arquitetura BFF (Backend for Frontend) — anotações

> Sprint 2 · Estágio Fellowship AWS (Compass UOL) · 14/12
> Stack do exemplo prático: React + Vite (Frontend) · NestJS (Camada BFF)
> Material utilizado: 'https://www.youtube.com/watch?v=diAtYBfKRuY'

## Índice

1. [O que é BFF (e o que não é)](#1-o-que-é-bff-e-o-que-não-é)
2. [Por que usar: os 4 problemas que resolve](#2-por-que-usar-os-4-problemas-que-resolve)
3. [Fluxo da requisição (React + Vite -> NestJS -> Serviços)](#3-fluxo-da-requisição-react--vite---nestjs---serviços)
4. [Agregação e transformação de payloads](#4-agregação-e-transformação-de-payloads)
5. [Segurança, tokens e CORS](#5-segurança-tokens-e-cors)
6. [Comparativo prático: Next.js API Routes vs. BFF dedicado em NestJS](#6-comparativo-prático-nextjs-api-routes-vs-bff-dedicado-em-nestjs)

---

## 1. O que é BFF (e o que não é)

O BFF (Backend for Frontend) é uma camada intermediária dedicada que fica entre a interface do usuário (React) e os serviços reais de dados (APIs extrernas, banco de dados ou microsserviços). Em vez de o seu frontend conversar com várias fontes complexas ou lidar com regras sensíveis, ele conversa apenas com esse backend feito sob medida para as necessidades daquela tela. Em resumo, o BFF não é onde mora o coração do negócio, ele é um adaptador inteligente que protege segredos, junta dados de vários lugares e entrega tudo pronto no formato exato que o seu frontend precisa.

## 2. Por que usar: os 4 problemas que resolve

1. **Segurança e Proteção de chaves**: No React/Vite, todo o código vai para o navegador do usuário (qualquer pessoa pode abrir o _DevTools_ e ler). Se você colocar chaves de API de pagamento, tokens secretos ou credenciais de banco no React, elas ficam expostas. O BFF guarda esses segredos no servidor e faz a chamada segura por trás das cortinas.
2. **Agregação de Dados (Menos requisições na tela)**: Imagine uma tela do React que precisa mostrar os dados do perfil do usuário, a lista de tarefas e o status da assinatura. Sem BFF, o React precisa fazer 3 chamadas HTTP separadas. Com o BFF, o React faz 1 única chamada (`GET /dashboard`), o NestJS busca tudo em paralelo no servidor e entrega o JSON único e mastigado na tela.
3. **Tradução e Limpeza de Dados (Payload enxuto)**: Muitas vezes uma API externa devolve um JSON gigante com 50 campos inúteis ou nomes confusos. O BFF filtra, renomeia e formata os dados no servidor para que o React receba exatamente o formato que o componente precisa renderizar, deixando o frontend mais leve e simples.
4. **Contornar bloqueios de CORS**: Navegadores bloqueiam chamadas diretas do React para muitos serviços externos por segurança (CORS). Como o BFF roda no servidor (Node/NestJS), ele não sofre bloqueio de navegador para consultar outras APIs.

## 3. Fluxo da requisição (React + Vite -> NestJS -> Serviços)

Em uma arquitetura com BFF, o navegador **nunca** conversa diretamente com bancos de dados, APIs externas ou microsserviços internos. O caminho completo de uma requisição segue 5 etapas:

1. **Ação no Frontend (React + Vite):** O usuário interage com a interface e o React dispara uma única chamada HTTP para o BFF (ex.: `GET http://localhost:3000/dashboard`), enviando apenas o necessário (como o token de sessão do usuário).
2. **Entrada no BFF (Controller do NestJS):** O controller recebe a requisição, valida os parâmetros de entrada (via DTOs/Pipes) e aciona o `Service` correspondente.
3. **Orquestração no Servidor (Service do NestJS):** O BFF injeta chaves secretas (`process.env`), consulta uma ou mais fontes de dados em paralelo (`Promise.all` chamando APIs externas, banco de dados ou outros serviços) — sem sofrer bloqueios de CORS.
4. **Limpeza e Adaptação (Transformação):** O NestJS filtra campos desnecessários, renomeia propriedades e monta um objeto JSON enxuto no formato exato que o componente React precisa para renderizar a tela.
5. **Resposta Única ao Cliente:** O BFF devolve um único payload padronizado (`200 OK` + JSON limpo), reduzindo o processamento e a quantidade de chamadas de rede no navegador.

## 4. Agregação e transformação de payloads

Serviços externos e APIs genéricas costumam devolver dados brutos, aninhados e cheios de campos que a interface não utiliza (overfetching) ou exigem múltiplas chamadas encadeadas para montar uma única tela. O BFF resolve isso antes que o dado chegue ao navegador:

- **Agregação (`Promise.all`):** Em vez de o React fazer 3 requisições separadas (ex.: perfil do usuário + lista de pedidos + notificações), o BFF dispara essas consultas simultaneamente no servidor e consolida tudo em uma única resposta JSON.
- **Filtragem e Mapeamento (Data Shaping):** O Service do NestJS descarta metadados internos, converte datas/moedas ou achata objetos complexos para entregar exatamente as propriedades que o componente React espera tipar e renderizar.
- **Resiliência:** Se um serviço secundário falhar (ex.: serviço de recomendações fora do ar), o BFF pode capturar o erro (`try/catch`) e devolver um fallback vazio naquele campo, evitando que a tela inteira quebre para o usuário.

---

## 5. Segurança, tokens e CORS

Como todo código JavaScript compilado pelo Vite fica exposto no navegador do usuário, o BFF atua como uma barreira de proteção entre o cliente público e a infraestrutura privada:

- **Proteção de Segredos (`process.env`):** Chaves de API privadas (gateways de pagamento, serviços de IA, credenciais de banco) ficam armazenadas apenas nas variáveis de ambiente do servidor NestJS e nunca são enviadas ao bundle do React.
- **Gerenciamento de Sessão e Cookies:** O BFF pode trocar tokens sensíveis por cookies `HttpOnly` e `Secure`, impedindo que scripts maliciosos no navegador (XSS) leiam credenciais via `localStorage`.
- **Contorno de CORS:** Políticas de CORS são aplicadas pelos navegadores em requisições entre domínios diferentes. Como a comunicação do BFF com APIs externas ocorre de servidor para servidor (Node.js), não há bloqueio de CORS nessa etapa — basta configurar o CORS apenas entre a origem do seu React (`localhost:5173`) e o seu NestJS (`localhost:3000`).

---

## 6. Comparativo prático: Next.js API Routes vs. BFF dedicado em NestJS

Na prática, o padrão BFF pode ser implementado tanto acoplado a um meta-framework full-stack quanto em um serviço isolado:

| Critério               | Next.js (`app/api/...` ou Server Actions)                                                                                 | BFF dedicado (React + Vite + NestJS)                                                                                             |
| :--------------------- | :------------------------------------------------------------------------------------------------------------------------ | :------------------------------------------------------------------------------------------------------------------------------- |
| **Arquitetura**        | Monolito full-stack: o frontend e a camada BFF vivem no mesmo repositório e processo.                                     | Desacoplado: frontend estático (SPA) separado da API intermediária.                                                              |
| **Quando faz sentido** | Aplicações web onde o Next.js já gerencia SSR, roteamento e chamadas internas ao banco (ex.: projeto _Sananduva Bikers_). | SPAs em React/Vite, apps mobile (React Native) compartilhando a mesma camada ou ecossistemas com múltiplos microsserviços.       |
| **Vantagem principal** | Zero configuração extra de rede/CORS e tipagem compartilhada direta entre front e back.                                   | Escala independente, estrutura opinativa (Modules, Guards, Pipes, Interceptors) e reuso para diferentes clientes (Web + Mobile). |
