# Contabilidade de energia

Aplicação Next.js para controle de energia e água, com Prisma ORM e SQLite.
Os dados ficam no servidor e são compartilhados entre os navegadores que acessam a mesma instância.

## Docker

```bash
docker compose up --build -d
```

Acesse [http://localhost:5000](http://localhost:5000).
Na inicialização, o serviço aplica as migrações pendentes. O volume `energia-data` mantém o arquivo SQLite entre reinicializações e recriações do contêiner.

```bash
docker compose logs -f app
docker compose down
```

O comando `down` preserva o volume. A opção `down -v` remove os dados do volume.

## Desenvolvimento local

Use Node.js 22 ou superior com npm e suporte à instalação do módulo nativo SQLite.

```bash
npm ci
npm run db:generate
npm run db:deploy
npm run dev
```

O servidor de desenvolvimento abre em [http://localhost:3000](http://localhost:3000).
Por padrão, o banco é criado em `prisma/dev.db`. Para usar outro arquivo, defina `DATABASE_URL` com uma URL SQLite de caminho absoluto, por exemplo `file:/caminho/energia.db`.

## Prisma

O modelo está em `prisma/schema.prisma` e as migrações em `prisma/migrations`.

| Comando | Uso |
| --- | --- |
| `npm run db:generate` | Gera o cliente Prisma |
| `npm run db:migrate` | Cria e aplica migrações de desenvolvimento |
| `npm run db:deploy` | Aplica migrações existentes |
| `npm run db:studio` | Abre o Prisma Studio |
| `npx vitest run` | Executa os testes |

## Dados anteriores

Os dados da versão anterior eram armazenados no navegador com IndexedDB. Para transferi-los, exporte o backup JSON na versão anterior e restaure-o em **Configurações** na nova instância. A restauração substitui os dados existentes.
