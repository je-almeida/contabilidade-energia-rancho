# Contabilidade de energia

Aplicação Next.js para controle de energia e água, com Prisma ORM e PostgreSQL. Os dados são compartilhados entre os navegadores que acessam a mesma instância.

## Docker

```bash
docker compose up --build -d
```

Acesse [http://localhost:5000](http://localhost:5000). O Compose executa somente a aplicação, usando o PostgreSQL externo definido em `DATABASE_URL` no arquivo `.env`.

```bash
docker compose logs -f app
docker compose down
```

O banco permanece no servidor externo. A aplicação não aplica migrações automaticamente ao iniciar.

## Desenvolvimento local

Use Node.js 22 ou superior e o servidor PostgreSQL externo.

```bash
npm ci
npm run db:generate
npm run db:deploy
npm run dev
```

Acesse [http://localhost:3000](http://localhost:3000). A conexão com a base `ranchos` é definida por `DATABASE_URL` no arquivo `.env`. O arquivo `.env.example` mostra o formato para outras instalações. Se a senha contiver caracteres especiais, codifique-os na URL.

## Prisma

O modelo está em `prisma/schema.prisma` e as migrações em `prisma/migrations`.

| Comando | Uso |
| --- | --- |
| `npm run db:generate` | Gera o cliente Prisma |
| `npm run db:migrate` | Cria e aplica migrações de desenvolvimento |
| `npm run db:deploy` | Aplica migrações existentes |
| `npm run db:studio` | Abre o Prisma Studio |
| `npx vitest run` | Executa os testes |

Os testes de integração usam `TEST_DATABASE_URL` quando definida. Eles criam e removem um esquema temporário nesse banco. Use um banco de testes com permissão para criar esquemas.

## Dados anteriores

A mudança de provedor não transfere automaticamente os dados do SQLite. Na versão anterior, exporte o backup JSON e importe-o em **Configurações** na instância PostgreSQL. A restauração substitui os dados existentes. O mesmo procedimento vale para backups da versão IndexedDB.
