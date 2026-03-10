# Order Management API

[![Node.js Version](https://img.shields.io/badge/Node.js-22.x-green?style=for-the-badge&logo=nodedotjs)](https://nodejs.org/)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-16-blue?style=for-the-badge&logo=postgresql)](https://www.postgresql.org/)
[![Express](https://img.shields.io/badge/Express-5.x-lightgrey?style=for-the-badge&logo=express)](https://expressjs.com/)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg?style=for-the-badge)](https://opensource.org/licenses/MIT)

Esta é uma API de gerenciamento de pedidos desenvolvida com foco em arquitetura com **escalabilidade** e **integridade de dados**

---

### Tech Stack & Ferramentas

| Categoria          | Tecnologia        | Badge                                                                                                         |
| :----------------- | :---------------- | :------------------------------------------------------------------------------------------------------------ |
| **Runtime**        | Node.js           | ![Node.js](https://img.shields.io/badge/Node.js-339933?style=flat-square&logo=node.js&logoColor=white)        |
| **Framework**      | Express.js        | ![Express](https://img.shields.io/badge/Express.js-000000?style=flat-square&logo=express&logoColor=white)     |
| **Banco de Dados** | PostgreSQL        | ![Postgres](https://img.shields.io/badge/PostgreSQL-316192?style=flat-square&logo=postgresql&logoColor=white) |
| **Query Builder**  | Knex.js           | ![Knex](https://img.shields.io/badge/Knex.js-E8E8E8?style=flat-square&logo=knex.js&logoColor=orange)          |
| **Validação**      | Zod               | ![Zod](https://img.shields.io/badge/Zod-3068B7?style=flat-square&logo=zod&logoColor=white)                    |
| **Autenticação**   | JWT               | ![JWT](https://img.shields.io/badge/JWT-000000?style=flat-square&logo=JSON%20web%20tokens&logoColor=white)    |
| **Testes**         | Jest & Supertest  | ![Jest](https://img.shields.io/badge/Jest-C21325?style=flat-square&logo=jest&logoColor=white)                 |
| **Container**      | Docker            | ![Docker](https://img.shields.io/badge/Docker-2496ED?style=flat-square&logo=docker&logoColor=white)           |
| **Docs**           | Swagger (OpenAPI) | ![Swagger](https://img.shields.io/badge/Swagger-85EA2D?style=flat-square&logo=swagger&logoColor=black)        |

---

### Diferenciais

#### Result Pattern

Foi implementado o **Result Pattern** para o tratamento de fluxos de negócio. Em vez de lançar exceções para erros esperados (como regras de negócio violadas), o serviço retorna um objeto `Result`. Isso permite um fluxo de controle mais limpo, previsível e performático no Controller, eliminando o "Try/Catch Hell".

#### Mapeamento Dual-Language (Inteligência de Input)

Para garantir compatibilidade total com sistemas legados e padrões modernos de mercado, a API possui um mapeador inteligente:

- **Input**: Aceita payloads tanto em **Português** (`numeroPedido`, `valorTotal`) quanto em **Inglês** (`orderId`, `value`).
- **Internal**: O sistema trabalha com nomes padronizados e limpos.
- **Output**: Retorna campo padrozinado em inglês

#### Padronização e SOLID

- **Database**: Tabelas seguem o padrão `PascalCase` (`Order`, `Items`) e colunas seguem `camelCase`, conforme exigido no desafio.
- **Service Layer**: Toda a inteligência de negócio está isolada da camada de transporte (HTTP), facilitando a testabilidade.
- **Repository Pattern**: Abstração da persistência para garantir que a regra de negócio não dependa diretamente do Knex.

---

### Regras de Negócio e Integridade

A API não é apenas um CRUD. Ela valida a coerência dos dados em cada operação:

- **Cálculo de Transação**: O `valorTotal` enviado deve obrigatoriamente coincidir com a soma de `quantidade * valor` de todos os itens.
- **Unicidade de Itens**: Bloqueio de IDs de produtos duplicados no mesmo pedido, incentivando a agregação de quantidades.
- **Transacionalidate**: O uso de `transactions` garante que se a criação dos itens falhar, o rastro do pedido pai também seja revertido.
- **Soft Delete**: Pedidos excluídos não são removidos do banco fisicamente, mantendo trilha de auditoria através da coluna `deleted_at`.

### Estrutura do /src do Projeto

```text
src/
├── __tests__/           // Testes de integração (End-to-End)
├── config/              // Configurações de ambiente e variáveis globais
├── controllers/         // Controladores: Orquestração das requisições e respostas
├── middlewares/         // Middlewares: Segurança (JWT) e tratamento de erros
├── repositories/        // Repositórios: Camada de persistência (SQL/Knex)
├── routes/              // Rotas: Definição dos endpoints da API
├── schemas/             // Schemas: Validações de dados com Zod
├── services/            // Serviços: Regras de negócio e lógica de mapeamento
│   └── __tests__/       // Testes unitários de lógica de negócio
├── shared/              // Shared: Padrões compartilhados (ex: Result Pattern)
├── app.js               // Setup do Express e middlewares globais
└── server.js            // Entry point: Inicialização do servidor
```

---

### Como Executar

1. **Dependências e Ambiente**:

   ```bash
   npm install
   copy .env.example .env  # No Windows
   ```

2. **Infraestrutura (Docker)**:

   ```bash
   docker compose up -d
   docker compose ps
   ```

3. **Banco de Dados (Migrations & Seeds)**:

<details>
    <summary>PgAdmin Config</summary>

- **pgAdmin (Banco de Dados)**: [http://localhost:5050](http://localhost:5050)

- **Login (Acesso ao pgAdmin)**: `admin@admin.com` / `admin`
- **Como conectar no PostgreSQL**:

  - Botão direito em 'Servers' -> Register -> Server
  - **General**: Name: `api_pedidos_db`
  - **Connection**:

  - **Host name/address**: `db`
  - **Port**: `5433`
  - **Username**: `postgres`
  - **Password**: `postgres`

</details>

```bash
npm run migrate
npm run seed
```

4. **Start Dev**:
   ```bash
   npm run dev
   ```

---

### Qualidade e Testes

O projeto possui uma suíte de testes que cobre desde o mapeamento até cenários complexos de negócio.

- **Testes de Unidade**: Validam as regras de negócio e o Result Pattern.
- **Testes de Integração**: Validam o fluxo completo desde o Login via JWT até a persistência no PostgreSQL.

```bash
npm test
```

---

### 📖 Documentação da API

A API é totalmente documentada via Swagger. Uma vez rodando, acesse:
👉 [http://localhost:3000/api/docs](http://localhost:3000/api/docs)

**Endpoints Principais:**

- `POST /order` - Criar pedido
- `GET /order/list` - Listar pedidos (paginado)
- `GET /order/{id}` - Obter detalhes
- `PUT /order/{id}` - Atualizar pedido
- `DELETE /order/{id}` - Excluir pedido

![Projeto](assets/image.png)
