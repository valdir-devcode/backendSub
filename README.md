# 🔒 Secure NestJS Backend (Dark Web Ready)

Backend robusto e seguro, construído com **NestJS** e **Prisma**, projetado para servir como a camada de API para aplicações frontend de alta privacidade (como o microframework **Routefly** com SSR). 

A arquitetura segue os princípios de **Clean Architecture / Domain-Driven Design (DDD)**, com foco absoluto em minimizar a superfície de ataque, prevenir vazamento de informações e garantir a integridade dos dados.

## 🛡️ Postura de Segurança (Security Posture)

Este backend foi endurecido (*hardened*) para ambientes hostis ou de alta vigilância:

1. **Prevenção de Enumeração de Usuários**: O `Argon2HashProvider` utiliza uma técnica de *dummy hashing* (`compareAgainstDummy`). Se um usuário não for encontrado, o sistema gasta a **exata mesma quantidade de tempo e CPU** para processar a senha falsa, impedindo ataques de *timing side-channel*.
2. **Gerenciamento de Sessão Seguro**: 
   - Os IDs de sessão são gerados com `crypto.randomBytes(32)` e **nunca** são armazenados em texto plano no banco. Apenas o hash SHA-256 (`idHash`) é persistido.
   - Cookies configurados com `httpOnly: true`, `sameSite: 'strict'` e `secure` (em produção).
3. **Proteção Contra Vazamento de Dados (Info Leakage)**: O `DomainErrorFilter` intercepta todas as exceções. Erros 500 **nunca** expõem stack traces, detalhes do Prisma ou strings de conexão. Apenas mensagens genéricas são enviadas ao cliente.
4. **Validação de Entrada Rigorosa**: O `UserValidators` bloqueia ativamente caracteres nulos (`\u0000`), *unpaired surrogates* e caracteres de controle, prevenindo ataques de injeção, XSS e corrupção de dados.
5. **Isolamento de Rede**: O servidor é inicializado explicitamente em `127.0.0.1` (`host`), impedindo que a aplicação seja exposta acidentalmente em interfaces de rede públicas. A exposição deve ser feita exclusivamente via proxy reverso (ex: Nginx/Tor Hidden Service).
6. **Hashing de Senha de Alto Custo**: Utiliza `Argon2id` com `memoryCost: 65536` (64MB), tornando ataques de força bruta com GPU/ASIC economicamente inviáveis.

## 🏗️ Arquitetura

O projeto é dividido em camadas estritas para garantir testabilidade e desacoplamento:

- **`domain/`**: Entidades puras, interfaces de repositório e contratos de serviço. Sem dependências de framework.
- **`application/`**: Regras de negócio (Use Cases), DTOs e validadores. Orquestra o domínio.
- **`infra/`**: Implementações concretas (NestJS Controllers, Guards, Prisma Repositories, Providers de Criptografia).

## 📋 Pré-requisitos

- **Node.js** >= 20.x
- **PostgreSQL** >= 15
- **npm** ou **pnpm**

## ⚙️ Instalação e Configuração

1. **Clone e instale as dependências**:
   ```bash
   npm install
   ```

2. **Configure as Variáveis de Ambiente**:
   Crie um arquivo `.env` na raiz do projeto com base no `.env.example`:
   ```env
   # Banco de Dados (Obrigatório usar o driver adapter do Prisma 7)
   DATABASE_URL="postgresql://user:password@localhost:5432/darkweb_db?schema=public"

   # Segurança e Sessão
   JWT_SECRET="sua_chave_secreta_extremamente_longa_e_aleatoria_aqui"
   SESSION_TTL="12h" # Formato: 30m, 12h, 7d
   COOKIE_SECURE="true" # Deve ser 'true' atrás de um proxy HTTPS/Tor

   # Rede
   PORT=3000
   FRONTEND_URL="http://localhost:5173" # Ou seu domínio .onion
   ```

3. **Gere o Cliente Prisma e Aplique o Schema**:
   ```bash
   npx prisma generate
   npx prisma db push # Ou 'npx prisma migrate dev' se estiver usando migrações
   ```

4. **Inicie o Servidor**:
   ```bash
   # Desenvolvimento (com hot-reload)
   npm run start:dev

   # Produção (build otimizado)
   npm run build
   npm run start:prod
   ```

## 📡 Endpoints da API

### Autenticação (`/auth`)
- `POST /auth/register`: Cria um novo usuário e estabelece uma sessão.
- `POST /auth/login`: Autentica o usuário e estabelece uma sessão via cookie seguro.

### Usuário (`/users`) - *Requer SessionGuard*
- `GET /users/me`: Retorna o perfil do usuário autenticado.
- `PATCH /users/me`: Atualiza o nome global ou a senha (requer senha atual para confirmação).
- `DELETE /users/me`: Exclui a conta do usuário (requer senha atual para confirmação).

### Mensagens (`/messages`)
- `GET /messages`: Lista as últimas 200 mensagens (Público/Anônimo).
- `POST /messages`: Envia uma nova mensagem (Requer `JwtAuthGuard` ou adaptação para SessionGuard).

## 🧪 Testes

```bash
# Testes unitários
npm run test

# Testes e2e
npm run test:e2e
```

## 🌐 Checklist de Deploy para Onion Services (Tor)

Se este backend for exposto como um Hidden Service (.onion), siga rigorosamente:

- [ ] O `host` no `main.ts` está travado em `'127.0.0.1'`.
- [ ] A variável `COOKIE_SECURE` está definida como `'true'` (o Tor Browser trata Onion Services como contextos seguros, mas o proxy reverso deve terminar o TLS ou o Tor deve lidar com isso).
- [ ] O `FRONTEND_URL` no CORS corresponde exatamente ao endereço `.onion` do frontend Routefly.
- [ ] O `JWT_SECRET` é um valor aleatório de alta entropia (mínimo 64 caracteres), único para esta instalação.
- [ ] Logs de produção (`LOG_LEVEL=warn` ou `error`) estão configurados para **não** registrar payloads sensíveis (o `DomainErrorFilter` e o `redact` do Routefly já ajudam nisso).
- [ ] O banco de dados PostgreSQL está configurado para aceitar conexões **apenas** do `localhost` (`pg_hba.conf`).

## 🤝 Integração com Frontend Routefly

Este backend foi desenhado para trabalhar perfeitamente com o **Routefly**:
- As respostas de erro seguem o padrão `{ statusCode, message, code }`, que o `jsonError` do Routefly consome nativamente.
- A autenticação baseada em cookies funciona *out-of-the-box* com o SSR do Routefly, permitindo que o servidor renderize páginas já sabendo o estado de autenticação do usuário (via `req.cookies.session`).

---

> **⚠️ Aviso Legal**: Este software é fornecido "como está" para fins educacionais e de privacidade. O uso deste backend para atividades ilegais é de total responsabilidade do usuário. A segurança da aplicação depende também da configuração correta do ambiente (SO, rede e proxy).
