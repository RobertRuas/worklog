# 🚀 Worklog - Gestão de Horas Profissional

O **Worklog** é uma aplicação completa para registro e gestão de horas de trabalho, focada em alta densidade de informação e experiência de uso premium (estilo iOS). O projeto unifica um frontend moderno em Ionic/Vue com um backend robusto em Express e Prisma.

---

## 🛠 Stack Tecnológica

- **Frontend**: Vue 3 (Composition API), Ionic 8, Pinia, Axios.
- **Backend**: Node.js, Express, Prisma (ORM).
- **Banco de Dados**: MySQL.
- **CI/CD**: GitHub Actions (Autodeploy via SSH).
- **Gerenciamento de Processos**: PM2.

---

## 📋 Pré-requisitos

- Node.js v18+.
- MySQL rodando localmente ou na VPS.
- PM2 instalado globalmente (`npm install -g pm2`) para produção.

---

## ⚙️ Configuração do Ambiente (.env)

Crie um arquivo `.env` na raiz do projeto:

```env
DATABASE_URL="mysql://USUARIO:SENHA@localhost:3306/worklog"
JWT_SECRET="sua_chave_secreta_aqui"
PORT=3333
NODE_ENV=development
```

---

## 🚀 Como Executar

### Desenvolvimento
1. Instale as dependências: `npm install`
2. Prepare o banco: `npx prisma generate && npx prisma db push`
3. Inicie o backend: `npm run backend:dev`
4. Inicie o frontend: `npm run dev`

### Produção (Local ou VPS)
1. Gere a build: `npm run build`
2. Inicie via PM2: `pm2 start ecosystem.config.cjs`

---

## 🧹 Limpeza e Reset
Para redefinir o projeto para um estado limpo (útil antes de commits ou deploys):
```bash
npm run clean
```

---

## 🏗 Estrutura do Projeto

- `/src/backend`: Código fonte da API Express.
- `/src/views`: Telas do frontend (Ionic/Vue).
- `/prisma`: Arquivos de schema e migrations do banco de dados.
- `/dist`: Arquivos compilados do frontend (servidos pelo backend em produção).
- `.github/workflows`: Configurações de automação de deploy.

---

## 🌐 Deploy Automático (Git)

Este projeto está configurado para fazer deploy automático no servidor `admin@rob.vps.webdock.cloud` no caminho `/var/www/projects/worklog`.

### Como configurar o deploy no GitHub:
1. Vá em **Settings > Secrets and variables > Actions**.
2. Adicione os seguintes Secrets:
   - `SSH_HOST`: `rob.vps.webdock.cloud`
   - `SSH_USER`: `admin`
   - `SSH_KEY`: Sua chave privada SSH.

Toda vez que você fizer um `push` para a branch `main`, o GitHub Actions irá:
1. Puxar o código novo.
2. Instalar dependências.
3. Rodar migrações do Prisma.
4. Gerar a build do frontend.
5. Reiniciar o serviço via PM2.

---

## 📄 Licença
Privado - Uso restrito do desenvolvedor.
