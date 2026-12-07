# Validação e tratamento de erros no Nest

> Sprint 1 · pós-Workshop 2 · semana de 30/11

## Pergunta-guia

**Pergunta:** O que acontece se a validação ficar só no front?

**Minha resposta:**

## O que estudei

- [x] DTOs
- [x] `class-validator` e `class-transformer`
- [x] `ValidationPipe` (global, `whitelist`, `forbidNonWhitelisted`)
- [x] Exceptions do Nest (`NotFoundException`, `BadRequestException`)
- [x] Exception filters

## Conceitos-chave (com minhas palavras)

| Conceito | O que é                                                                                                                                                                                                     | Analogia                                                                                                                               |
| -------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------- |
| DTO      | Data Transfer Object - É um padrão de objeto usado para agrupar e transportar dados entre diferente camadas de um sistema                                                                                   | É como se fosse a bandeja do garçom, ele coloca na bandeja exatamante o prato, os talheres e a bebida que você pediu, e leva até você. |
| Pipe     | Um Pipe é uma classe anotada com `@Injectable()` que roda logo antes de um método de rota (handler) ser executado, servindo para **validar** e **transformar** os dados de entrada recebidos pela aplicação | O Pipe é tipo o segurança da porta, Valida (barra quem não pode entrar) e Transforma (coloca a pulseira)                               |

## Exercício

**Objetivo:** adicionar validação de entrada e erros padronizados ao CRUD de tarefas.

- [x] DTO de criação e de atualização
- [x] `ValidationPipe` global
- [x] `404` com mensagem clara quando a tarefa não existe

## O que deu errado (e por quê)

-

## Dúvidas em aberto

- [ ]

## Referências

- Udemy: seção
- Docs: https://docs.nestjs.com/techniques/validation
