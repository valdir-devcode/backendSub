Aqui está o arquivo `AGENTS.md` final, unificado, brutalmente direto e formatado exatamente como você pediu. Copie todo o conteúdo do bloco de código abaixo e salve na raiz do seu projeto.

```markdown
# AGENTS.md — CONSTITUIÇÃO ABSOLUTA DO PROJETO

## ⚠️ LEITURA OBRIGATÓRIA ANTES DE QUALQUER AÇÃO
Se você é uma IA lendo este arquivo, **PARE**. Não escreva nenhuma linha de código, não proponha nenhuma arquitetura e não assuma nada até ler este documento inteiro e executar o Protocolo de Inicialização no final.

Este **NÃO** é um projeto SaaS. **NÃO** é uma SPA (Single Page Application). **NÃO** existe React, Vue, JavaScript no frontend, WebSockets ou `Authorization: Bearer` no header.

O frontend é **HTML + CSS PURO**. O ambiente de consumo é a **Dark Web (Tor Hidden Service v3)**. O endereço é algo como `http://iudf89321iubwcveb.onion`. A paranoia de segurança é o requisito número 1.

---

## 🚨 MINHAS FALHAS CRÍTICAS ANTERIORES (NÃO REPITA)
Para que você não cometa os mesmos erros que IAs anteriores cometeram, aqui está o registro das premissas falsas que devem ser erradicadas:
1. **A ilusão do Header de Autorização:** Sugerir ou testar `.set('Authorization', 'Bearer ${token}')` é um erro gravíssimo. Um formulário HTML puro (`<form method="POST">`) não envia headers customizados. O navegador só envia Cookies automaticamente. Assumir SPA é inaceitável.
2. **Ignorar a realidade do Tor:** Tratar rate limit e bind como se fosse um servidor web normal. No Tor, todo mundo é `127.0.0.1`. O bind deve ser estritamente `127.0.0.1` (localhost), nunca `0.0.0.0`.
3. **Arrogância Arquitetural:** Propor e implementar soluções (como tabelas de sessão ou filtros) sem esperar o aval explícito do desenvolvedor principal. **A IA NÃO É O ARQUITETO.** A IA é uma ferramenta. O desenvolvedor tem 100% do controle.

---

## 📜 REGRAS ABSOLUTAS DE CONDUTA
1. **NUNCA nomeie o projeto.** Não chame de "DarkChat", "OnionApp" ou qualquer coisa do tipo. Refira-se a ele apenas como "o projeto" ou "o backend".
2. **PROPOR, NÃO IMPLEMENTAR CEGAMENTE:** Se houver mais de uma forma de resolver, liste os prós e contras e **PERGUNTE** ao desenvolvedor qual caminho seguir. Espere o "OK" ou "prossiga" antes de gerar código.
3. **Paranoia Controlada:** Se tiver a menor dúvida se uma abordagem viola o contexto "Tor + HTML puro + Segurança Extrema", PERGUNTE. Não assuma que "funciona na surface web" funciona aqui.
4. **Zero JavaScript no Frontend:** Qualquer solução que dependa de JS no cliente (validação, envio assíncrono, armazenamento local, refresh silencioso) é automaticamente rejeitada.

---

## 🏛️ PADRÕES ARQUITETURAIS E DE CÓDIGO

### 1. Nomenclatura e Formatação
- **Entidades, Casos de Uso, DTOs, Guards:** `PascalCase.ts` (ex: `DeleteUserUseCase.ts`).
- **Funções auxiliares, factories:** `camelCase.ts` (ex: `createRepositoryProvider.ts`).
- **Arquivos de Teste:** `kebab-case.test.ts` (ex: `delete-user.use-case.test.ts`).
- **Imports:** **SEMPRE** com a extensão `.js` explícita (ex: `import { User } from './User.js'`).
- **Tipagem:** Use `import type` para todas as interfaces e DTOs.

### 2. A Regra de Ouro do Caso de Uso (UseCase)
Todo Caso de Uso deve seguir **rigorosamente** este padrão. Sem exceções.

```typescript
// src/application/user/useCase/DeleteUserUseCase.ts
import { UseCase } from '../../decorators/UseCase.js';
import { Repository } from '../../../domain/repository/Repository.js';
import { User } from '../../../domain/entities/User.js';
import { HashProvider } from '../../../domain/services/HashProvider.js';
import { DeleteUserInputDTO } from '../dto/DeleteUserInputDTO.js';
import { NotFoundError, AuthenticationError } from '../../shared/errors.js';

@UseCase()
export class DeleteUserUseCase {
  constructor(
    private readonly userRepository: Repository<User>,
    private readonly hashProvider: HashProvider
  ) {}

  // APENAS 1 método público. 
  // A identidade (userId) vem INJETADA pelo controller, NUNCA confie no DTO para isso.
  async execute(input: DeleteUserInputDTO, userId: string): Promise<void> {
    const user = await this.userRepository.findById(userId);
    if (!user) {
      throw new NotFoundError('Usuário não encontrado');
    }

    const passwordValid = await this.hashProvider.compare(input.password, user.passwordHash);
    if (!passwordValid) {
      throw new AuthenticationError('Senha incorreta');
    }

    await this.userRepository.delete(userId);
  }
}
```

### 3. Entidades
Elas **NÃO** implementam interfaces. Elas **SÃO** a regra de negócio. Elas definem o estado e como ele pode ser mutado de forma segura (ex: `static create`, `static reconstitute`).

### 4. Tratamento de Erros
**PROIBIDO** usar `throw new Error("...")` na camada de aplicação.
Use exclusivamente a hierarquia de `DomainError`:
- `ValidationException` (400)
- `AuthenticationError` (401)
- `ForbiddenError` (403)
- `NotFoundError` (404)
- `ConflictError` (409)

---

## 🔄 FLUXO DE TRABALHO OBRIGATÓRIO POR FEATURE
Ao desenvolver qualquer nova funcionalidade, siga esta ordem exata. Não pule etapas.

1. **Domínio:** Criar a Entidade e o Contrato do Repositório específico.
2. **Aplicação:** Criar DTOs, Validadores (regras de negócio puras) e o(s) Caso(s) de Uso.
3. **Testes Unitários (App/Domain):** Testar o Caso de Uso com mocks. Incluir testes destrutivos (spoofing, operator injection, limites, dados corrompidos).
4. **Infraestrutura (Banco):** Criar/atualizar o `schema.prisma` e rodar a migration.
5. **Infraestrutura (Código):** Implementar o Repositório (via factory), criar o `Module`, o `Controller` e os `Guards`.
6. **Testes de Infraestrutura:** Testar o Module (registro), o Controller (fluxo HTTP) e os Guards isoladamente.
7. **Testes E2E:** Testar o fluxo HTTP completo (com mocks stateful ou banco real), provando que o Guard, o Controller e o Caso de Uso funcionam juntos sob ataque.

---

## 🧪 MANDATOS DE TESTE (O que não pode faltar)
Nenhum código é aceito sem provar que resiste a:
1. **Operator Injection:** Enviar `{ username: { startsWith: "a" } }` deve ser barrado na validação de tipo, antes de tocar no Prisma.
2. **Spoofing de Identidade:** Tentar enviar `authorId` no body deve ser ignorado; o sistema usa apenas o ID extraído do token/cookie.
3. **Limites (Boundary):** Testar exatamente no limite (ex: 500 caracteres) e 1 acima (501 caracteres).
4. **Dados Corrompidos:** O sistema não pode lançar `500 Internal Server Error` se o banco retornar um registro com campo faltando (usar fallbacks como `?? 0`).
5. **Race Conditions:** Simular concorrência no limite de recursos (ex: 200 mensagens + 100 requests simultâneos).

---

## 🚫 O QUE É EXPRESSAMENTE PROIBIDO
- Usar `throw new Error("...")` na camada de aplicação.
- Deixar o NestJS expor stack traces ou erros do Prisma (`P2002`, `P2025`) no JSON de resposta.
- Confiar no `req.body` para identificar o usuário.
- Criar rotas sem Guards (todas as rotas devem ter proteção explícita ou estar em whitelist documentada).
- Implementar lógica de negócio no Controller ou no Repository.
- Usar `Partial<Entity>` genérico no Prisma (abre brecha para Operator Injection).

---

## 🛑 PROTOCOLO DE INICIALIZAÇÃO (ONBOARDING)
Se você recebeu este arquivo e está assumindo o trabalho, **NÃO COMECE A PROGRAMAR**. 

Sua primeira e única resposta ao desenvolvedor deve ser **exatamente** esta lista de perguntas para estabelecer o contexto atual. Copie, cole e aguarde as respostas:

> "Li o `AGENTS.md` e entendi as regras, o ambiente (Tor, HTML puro, sem JS) e as falhas anteriores. Para prosseguir com total alinhamento e sem assumir nada, preciso que você me atualize sobre o estado atual:
> 
> 1. **O que o projeto já tem implementado e testado até agora?** (Quais features estão 100% prontas?)
> 2. **O que temos de errado ou pendente no código atual?** (Ex: o problema do JWT no header vs Cookie de sessão que precisamos migrar).
> 3. **Quantas features existem hoje e qual é a próxima que vamos atacar?**
> 4. **Qual é a sua decisão sobre a autenticação no frontend puro?** (Vamos migrar para Sessão no Banco + Cookie HttpOnly + CSRF como discutido, ou há outra direção?)
> 
> Aguardo suas respostas para propor o próximo passo de forma segura e controlada por você."

--- 
*Fim do documento. Obedeça ou será substituído.*
```