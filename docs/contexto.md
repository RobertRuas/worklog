# WORKLOG — CONTEXTO TÉCNICO PARA AI AGENT
> Versão: 2026-04 | Stack: Vue 3 + Ionic 8 + Express + Prisma + MySQL

---

## ÍNDICE DE NAVEGAÇÃO RÁPIDA

| # | Seção | Assunto |
|---|-------|---------|
| 1 | [VISÃO GERAL](#1-visão-geral) | Propósito, plataforma, usuários |
| 2 | [MAPA DE ARQUIVOS](#2-mapa-de-arquivos) | Estrutura completa de diretórios |
| 3 | [BANCO DE DADOS](#3-banco-de-dados) | Schema Prisma, modelos, relações |
| 4 | [BACKEND](#4-backend) | Express, rotas, controllers, middleware |
| 5 | [FRONTEND](#5-frontend) | Vue 3, Ionic 8, Router, Pinia |
| 6 | [DESIGN SYSTEM](#6-design-system) | iOS Style, tokens, padrões visuais |
| 7 | [PADRÕES DE CÓDIGO](#7-padrões-de-código) | Regras obrigatórias, convenções |
| 8 | [FLUXOS DE DADOS](#8-fluxos-de-dados) | Autenticação, API, estados |
| 9 | [REGRAS DE NEGÓCIO](#9-regras-de-negócio) | Lógica de domínio crítica |
| 10 | [PENDÊNCIAS E ROADMAP](#10-pendências-e-roadmap) | O que falta implementar |

---

## 1. VISÃO GERAL

**Worklog** é um sistema de gestão de horas de trabalho para técnicos de campo (turbinas eólicas). Funciona como uma **aplicação monorepo híbrida**: frontend Vue/Ionic e backend Express/Prisma compartilham o mesmo repositório.

| Atributo | Valor |
|----------|-------|
| Plataforma alvo | iPad Mini (tablet físico) + acesso via rede local |
| Usuário primário | Técnico de campo individual |
| Produção | VPS Webdock via Nginx + PM2 |
| URL Produção | `https://rob.vps.webdock.cloud/worklog/` |
| API Produção | `https://rob.vps.webdock.cloud/worklog/api/` |
| Dev local Frontend | `http://localhost:8100` |
| Dev local Backend | `http://localhost:3333` |

---

## 2. MAPA DE ARQUIVOS

```
worklog/
├── docs/
│   └── contexto.md                   ← ESTE ARQUIVO
├── dist/                             ← Build de produção (gerado)
├── src/
│   ├── main.ts                       ← Bootstrap Vue + Ionic
│   ├── App.vue                       ← Root: Ion-menu lateral + Ion-router-outlet
│   ├── vite-env.d.ts
│   │
│   ├── api/
│   │   └── api.ts                    ← Axios client (baseURL dinâmica por hostname)
│   │
│   ├── stores/
│   │   └── auth.ts                   ← Pinia store: token JWT, logout, isAuthenticated
│   │
│   ├── router/
│   │   └── index.ts                  ← Vue Router + Guard de autenticação global
│   │
│   ├── theme/
│   │   └── variables.css             ← Tokens de design iOS, max-width 820px, dark mode
│   │
│   ├── resources/
│   │   └── countries.ts              ← Lista de países com flags (emoji) e códigos
│   │
│   ├── components/
│   │   └── DbStatus.vue              ← Indicador de conexão DB (polling 10s ao /health)
│   │
│   ├── views/
│   │   ├── LoginPage.vue             ← Tela de autenticação
│   │   ├── InicioPage.vue            ← Orquestrador da Home
│   │   ├── ConfigsPage.vue           ← Orquestrador de Configurações
│   │   ├── ProjetosPage.vue          ← Orquestrador de Projetos
│   │   ├── RegistrosPage.vue         ← Orquestrador de Registros (calendário + lista)
│   │   │
│   │   ├── inicio/components/
│   │   │   ├── InicioHeader.vue      ← Header com DbStatus e título largo iOS
│   │   │   └── InicioMain.vue        ← Conteúdo da home
│   │   │
│   │   ├── configs/components/
│   │   │   ├── EmpresaManager.vue    ← CRUD inline de Empresas
│   │   │   └── WtgManager.vue        ← CRUD inline de Elementos WTG
│   │   │
│   │   ├── projetos/components/
│   │   │   └── ProjetoModal.vue      ← Modal multi-aba: Geral / Estrutura / Extras
│   │   │
│   │   └── registros/components/
│   │       └── RegistroModal.vue     ← Modal de registro de horas (4 grupos/cards)
│   │
│   └── backend/
│       ├── index.ts                  ← Entrypoint: listen(PORT, '0.0.0.0')
│       ├── app.ts                    ← Express config: CORS, JSON, rotas, /health
│       │
│       ├── prisma/
│       │   ├── schema.prisma         ← Schema MySQL completo
│       │   └── seed.ts               ← Seed de dados iniciais
│       │
│       ├── database/
│       │   └── client.ts             ← Singleton PrismaClient
│       │
│       ├── routes/
│       │   ├── index.ts              ← Agrupador central de todas as rotas
│       │   ├── auth.routes.ts        ← POST /auth/login, /auth/refresh
│       │   ├── usuario.routes.ts     ← GET /usuarios/me
│       │   ├── projeto.routes.ts     ← CRUD /projetos
│       │   ├── registro.routes.ts    ← CRUD /registros
│       │   ├── empresa.routes.ts     ← CRUD /parametros/empresas
│       │   └── wtg.routes.ts         ← CRUD /parametros/wtg
│       │
│       ├── controllers/
│       │   ├── AuthController.ts     ← Login (bcrypt + JWT)
│       │   ├── UsuarioController.ts  ← Perfil do usuário logado
│       │   ├── ProjetoController.ts  ← CRUD Projeto + relações aninhadas
│       │   ├── RegistroController.ts ← CRUD Registro + autogestão de Rotação
│       │   ├── EmpresaController.ts  ← CRUD Empresa
│       │   └── WtgController.ts      ← CRUD WtgElemento
│       │
│       ├── middleware/
│       │   ├── AuthMiddleware.ts     ← Valida JWT Bearer em todas as rotas protegidas
│       │   └── ErrorHandler.ts       ← Middleware global de erros + AppError
│       │
│       ├── services/                 ← (reservado para lógica de negócios complexa)
│       ├── types/                    ← (extensões de tipo TypeScript, ex: Request.user)
│       └── utils/
│           └── AppError.ts           ← Classe de erro customizado com statusCode
```

---

## 3. BANCO DE DADOS

**Provider:** MySQL | **ORM:** Prisma 6 | **Conexão:** `DATABASE_URL` via `.env`

### 3.1 — Hierarquia de Entidades

```
Usuario
  └── Rotacao (1:N)       ← Agrupa registros de uma "rotação de trabalho"
        └── Registro (1:N) ← Unidade atômica: 1 registo = 1 bloco de horas

Projeto (raiz independente)
  ├── ProjetoEscopo[]     ← Atividades com taxa extra (€/h)
  ├── ProjetoStatus[]     ← Status operacionais com % de faturamento
  ├── ProjetoFuncao[]     ← Funções (Team Leader, Técnico) com valor/hora
  ├── ProjetoTurbina[]    ← Modelos de turbina do projeto
  ├── ProjetoUrl[]        ← Links externos úteis
  └── ProjetoAnexo[]      ← Arquivos anexados

WtgElemento              ← Parâmetro global (componente físico da turbina)
Empresa                  ← Parâmetro global (empresa responsável)
```

### 3.2 — Modelo `Registro` (central)

```prisma
model Registro {
  uniqueID         Int              @id @default(autoincrement())
  usuarioID        Int              ← FK Usuario (OBRIGATÓRIO)
  rotacaoID        Int              ← FK Rotacao (OBRIGATÓRIO)
  data             DateTime         @db.Date
  empresaID        Int?             ← FK Empresa (opcional)
  projetoID        Int?             ← FK Projeto (opcional)
  projetoTurbinaID Int?             ← FK ProjetoTurbina (opcional)
  wtg_ElementoID   Int?             ← FK WtgElemento (opcional)
  escopoID         Int?             ← FK ProjetoEscopo (opcional)
  projetoFuncaoID  Int?             ← FK ProjetoFuncao (opcional)
  statusID         Int?             ← FK ProjetoStatus (opcional)
  horaEntrada      DateTime?        @db.Time(6)
  horaSaida        DateTime?        @db.Time(6)
```

### 3.3 — Cascade Delete Configurado

Deletar um `Projeto` elimina automaticamente (onDelete: Cascade):
- `ProjetoEscopo`, `ProjetoStatus`, `ProjetoFuncao`, `ProjetoTurbina`, `ProjetoUrl`, `ProjetoAnexo`

**ATENÇÃO:** `Registro` tem `onDelete: Cascade` para Projeto. Antes de deletar Projeto, o `ProjetoController.delete` verifica `prisma.registro.count()` e bloqueia se houver registros.

### 3.4 — Campo Especial `taxaEmPercent` em ProjetoStatus

```prisma
// ProjetoStatus — o campo no schema chama 'taxaEmPercent'
// O frontend envia como 'valor'
// O controller mapeia: valor → taxaEmPercent
taxaEmPercent Decimal @default(100.00) @db.Decimal(5, 2)
```
> **ATENÇÃO PARA AI:** O nome do campo no schema (`taxaEmPercent`) é diferente do nome usado no payload do frontend (`valor`). O controller faz o mapeamento.

---

## 4. BACKEND

### 4.1 — Stack

| Biblioteca | Versão | Papel |
|------------|--------|-------|
| Express | ^4.22 | HTTP Server |
| Prisma | ^6.2 | ORM + migrations |
| jsonwebtoken | ^9.0 | JWT auth |
| bcryptjs | ^3.0 | Hash de senhas |
| cors | ^2.8 | Cross-origin |
| express-async-errors | ^3.1 | Catch async sem try/catch |
| tsx | ^4.21 | Execução TypeScript em dev |
| dotenv | ^17 | Variáveis de ambiente |

### 4.2 — Endpoint Map (todas as rotas exigem JWT exceto /auth)

```
POST   /api/auth/login              → AuthController.login
GET    /api/usuarios/me             → UsuarioController.me

GET    /api/projetos                → ProjetoController.list   (inclui todas relações)
POST   /api/projetos                → ProjetoController.create
PUT    /api/projetos/:id            → ProjetoController.update (sync completo de relações)
DELETE /api/projetos/:id            → ProjetoController.delete (bloqueia se há registros)

GET    /api/registros               → RegistroController.list  (?usuarioID, ?dataInicio, ?dataFim)
POST   /api/registros               → RegistroController.create (autogestão de Rotacao)
PUT    /api/registros/:id           → RegistroController.update
DELETE /api/registros/:id           → RegistroController.delete

GET    /api/parametros/wtg          → WtgController.list
POST   /api/parametros/wtg          → WtgController.create
PUT    /api/parametros/wtg/:id      → WtgController.update
DELETE /api/parametros/wtg/:id      → WtgController.delete

GET    /api/parametros/empresas     → EmpresaController.list
POST   /api/parametros/empresas     → EmpresaController.create
PUT    /api/parametros/empresas/:id → EmpresaController.update
DELETE /api/parametros/empresas/:id → EmpresaController.delete

GET    /health                      ← SEM /api — verifica DB com SELECT 1
```

### 4.3 — AuthMiddleware

Arquivo: `src/backend/middleware/AuthMiddleware.ts`

- Extrai token do header `Authorization: Bearer <token>`
- Verifica com `jwt.verify(token, JWT_SECRET)`
- Injeta `request.user = { id: payload.sub }` para uso nos controllers
- Rejeita com `401` se inválido ou ausente

### 4.4 — ProjetoController — Padrão de Update (Sync Completo)

Estratégia: **delete-then-create** dentro de `prisma.$transaction()`:
```typescript
// 1. Deleta TODAS as relações antigas
await tx.projetoFuncao.deleteMany({ where: { projetoID } });
await tx.projetoEscopo.deleteMany({ where: { projetoID } });
await tx.projetoTurbina.deleteMany({ where: { projetoID } });
await tx.projetoUrl.deleteMany({ where: { projetoID } });
await tx.projetoStatus.deleteMany({ where: { projetoID } });
// 2. Recria com os dados novos
await tx.projeto.update({ where: { uniqueID: projetoID }, data: { ...novasRelacoes } });
```

### 4.5 — RegistroController — Autogestão de Rotação

Ao criar um registro sem `rotacaoID`:
1. Busca a **última Rotação** do usuário (`findFirst` ordenado por `criadoEm desc`)
2. Se existir → usa seu ID
3. Se não existir → **cria uma nova** Rotação com `descricao: 'Rotação Inicial'`

### 4.6 — Scripts de Execução

```bash
npm run dev          # Vite frontend (porta 8100)
npm run backend      # Backend uma vez (tsx src/backend/index.ts)
npm run backend:dev  # Backend com hot-reload (tsx watch ...)
npm run build        # vue-tsc && vite build → /dist
```

---

## 5. FRONTEND

### 5.1 — Stack

| Biblioteca | Versão | Papel |
|------------|--------|-------|
| Vue 3 | ^3.3 | Framework reativo (Composition API + `<script setup>`) |
| Ionic Vue | ^8.0 | Componentes UI nativos iOS/Android |
| Ionic Router | ^8.0 | Integração Vue Router com animações nativas |
| Pinia | ^3.0 | State management (store de auth) |
| Axios | ^1.15 | Cliente HTTP (com interceptores) |
| Ionicons | ^7.0 | Ícones SVG nativos |

### 5.2 — Arquitetura de Views (Padrão Orquestrador/Componente)

**Regra:** Views (`*Page.vue`) são **orquestradores**. Toda lógica e markup real ficam em `components/`.

```
ProjetosPage.vue          ← só faz fetch, abre modal, chama delete
  └── ProjetoModal.vue    ← toda a UI e lógica do formulário
```

### 5.3 — Router (`src/router/index.ts`)

```typescript
// Guard global: redireciona para /login se não autenticado
router.beforeEach((to, from, next) => {
  if (!to.meta.public && !authStore.isAuthenticated) next('/login');
  else next();
});
```

Rotas registradas:
| Path | Componente | Pública |
|------|-----------|---------|
| `/login` | LoginPage | sim |
| `/inicio` | InicioPage | não |
| `/registros` | RegistrosPage | não |
| `/projetos` | ProjetosPage | não |
| `/configs` | ConfigsPage | não |

### 5.4 — Auth Store (`src/stores/auth.ts`)

Pinia store com:
- `token: string | null` — JWT armazenado
- `isAuthenticated: computed` — booleano derivado do token
- `logout()` — limpa token e redireciona para login
- Token persistido em `localStorage`

### 5.5 — API Client (`src/api/api.ts`)

```typescript
// baseURL dinâmica: funciona em localhost E em rede local (iPad)
baseURL: `http://${window.location.hostname}:3333/api`

// Interceptor de request: injeta Bearer token automaticamente
// Interceptor de response: captura 401 → chama authStore.logout()
```

### 5.6 — Padrão de Modal (ProjetoModal / RegistroModal)

1. Page-level emite `isModalOpen = true` passando props
2. Modal emite `@save` (recarrega lista) ou `@cancel` (fecha)
3. Modal emite `@delete` (apenas ProjetoModal) → page-level executa o delete

### 5.7 — RegistrosPage — Fluxo de Dados

```
1. Usuário seleciona data no ion-datetime
2. onDateChange() → fetchRegistros(dataInicio=data, dataFim=data)
3. GET /api/registros?dataInicio=X&dataFim=X
4. Lista renderiza com ion-item-sliding (swipe para delete)
5. totalHorasDia calculado via computed() somando (horaSaida - horaEntrada)
```

### 5.8 — RegistroModal — Seletores Dinâmicos

```typescript
// turbinasDisponiveis e escoposDisponiveis são computed()
// Dependem de form.projetoID para filtrar do array de projetos já carregados
const turbinasDisponiveis = computed(() => {
  const p = projetos.value.find(proj => proj.uniqueID === form.value.projetoID);
  return p?.projetoTurbinas || [];
});
```
> Os dados de projetos são carregados uma vez em `onMounted` e filtrados no cliente — sem chamadas adicionais à API.

---

## 6. DESIGN SYSTEM

### 6.1 — Identidade Visual

| Token | Valor |
|-------|-------|
| Cor Primária | `#007AFF` (iOS Blue) |
| Background Light | `#f2f2f7` (iOS System Gray 6) |
| Background Dark | `#000000` (iOS True Black) |
| Item Background | `#ffffff` / `#1c1c1e` (dark) |
| Toolbar | `#f2f2f7` / `#121212` (dark) |
| Font Stack | `-apple-system, BlinkMacSystemFont, Helvetica Neue, Roboto` |
| Zoom Global | `html { zoom: 0.9 }` |
| Max Width App | `820px` (iPad Mini physical width) |

### 6.2 — Limitador de Largura

```css
ion-app {
  max-width: 820px;
  margin: 0 auto;
  box-shadow: 0 0 50px rgba(0, 0, 0, 0.5);
}
```

A aplicação é centralizada horizontalmente. Em telas largas (desktop) aparece com bordas escuras simulando o tablet.

### 6.3 — Menu Lateral

```css
ion-menu {
  --width: 280px;
}
```
- Sem header "Navegação" (removido intencionalmente)
- Items: Início, Registros, Projetos, Configurações
- Footer: botão de Logout com `authStore.logout()`

### 6.4 — Toast System (Ultra Minimalista)

```css
.custom-toast {
  --max-width: 220px;
  --border-radius: 8px;
  --background: rgba(var(--ion-text-color-rgb), 0.05);
  backdrop-filter: blur(5px);
  font-size: 10px;
  margin-bottom: 30px;
}
```
- Posição: `bottom`
- Duração: `2000ms`
- Variantes: `success`, `danger`, `warning` com background semi-transparente colorido
- Função helper usada em todos os componentes:
```typescript
async function showToast(message: string, color: string) {
  const toast = await toastController.create({
    message, duration: 2000, color, position: 'bottom', cssClass: 'custom-toast'
  });
  await toast.present();
}
```

### 6.5 — Padrão de Formulário (Inset Cards)

Formulários complexos usam múltiplos `ion-list :inset="true"` separados, cada um com seu `ion-list-header`. Cria o efeito de "cards" ou "grupos" do iOS Settings.

Campos de seleção usam `label-placement="start"` no `ion-select` para layout horizontal (Label à esquerda, valor à direita).

### 6.6 — Confirmação de Exclusão (Padrão Obrigatório)

Toda ação destrutiva usa `alertController` nativo:
```typescript
const alert = await alertController.create({
  header: 'Excluir Item',
  message: 'Esta ação não pode ser desfeita.',
  buttons: [
    { text: 'Cancelar', role: 'cancel' },
    { text: 'Excluir', role: 'destructive', handler: () => { /* delete */ } }
  ]
});
await alert.present();
```

---

## 7. PADRÕES DE CÓDIGO

### 7.1 — Regras Obrigatórias (sempre aplicar)

1. **Cabeçalho em todo arquivo:** Comentário no topo explicando o propósito do módulo.
2. **Comentários em português:** Todo código comentado de forma didática em pt-PT/pt-BR.
3. **Sem emojis em código:** Proibido usar emojis em lógica, strings de API ou templates.
4. **Confirmação antes de delete:** `alertController` sempre antes de qualquer exclusão.
5. **TypeScript strict:** Sem `any` não justificado; tipagem explícita em parâmetros de função.

### 7.2 — Nomenclatura

| Contexto | Convenção | Exemplo |
|----------|-----------|---------|
| Arquivos Vue | PascalCase | `ProjetoModal.vue` |
| Arquivos TS Backend | PascalCase | `ProjetoController.ts` |
| Arquivos de rotas | kebab-case | `projeto.routes.ts` |
| Variáveis reativas | camelCase | `const isModalOpen = ref(false)` |
| PK no banco | `uniqueID` | `uniqueID Int @id` |
| Timestamps | `criadoEm`, `alteradoEm` | padrão em todos os models |

### 7.3 — Estrutura de Componente Vue (Ordem de Seções)

```vue
<!-- Cabeçalho comentado -->
<template>
  <!-- HTML aqui -->
</template>

<script setup lang="ts">
// 1. Imports de framework
// 2. Imports de ícones
// 3. Imports da API / stores
// 4. Props e Emits
// 5. Estado reativo (ref/reactive)
// 6. Computed
// 7. Funções e handlers
// 8. Lifecycle hooks (onMounted)
</script>

<style scoped>
/* CSS escopado aqui */
</style>
```

---

## 8. FLUXOS DE DADOS

### 8.1 — Fluxo de Autenticação

```
[LoginPage] → POST /api/auth/login (email + password)
           ← { token: "eyJ..." }
[AuthStore] ← token salvo em localStorage + estado Pinia
[api.ts]    → todo request inclui header Authorization: Bearer <token>
[Guard]     → verifica authStore.isAuthenticated em cada navegação
[401 global] → authStore.logout() + redirect /login
```

### 8.2 — Fluxo de Criação de Registro

```
[RegistrosPage] → openModal() → isModalOpen = true
[RegistroModal] → onMounted → GET /projetos + GET /parametros/wtg + GET /parametros/empresas
                → usuário preenche projeto → computed filtra turbinas e escopos
                → handleSave() → POST /api/registros
[RegistroController] → busca/cria Rotação automáticamente
                     → cria Registro com todas as FKs
[RegistrosPage] → handleSave() → isModalOpen = false + fetchRegistros()
```

### 8.3 — Fluxo de Update de Projeto (Sync Completo)

```
[ProjetoModal] → handleSave() → emit('save', payload)
[ProjetosPage] → PUT /api/projetos/:id (payload com todas as listas aninhadas)
[ProjetoController.update] → prisma.$transaction():
  1. DELETE projetoFuncao WHERE projetoID
  2. DELETE projetoEscopo WHERE projetoID
  3. DELETE projetoTurbina WHERE projetoID
  4. DELETE projetoUrl WHERE projetoID
  5. DELETE projetoStatus WHERE projetoID
  6. UPDATE projeto SET { nome, pais, flag } + CREATE todas as relações novas
[ProjetosPage] → atualiza lista local
```

---

## 9. REGRAS DE NEGÓCIO

### 9.1 — Projetos

- **Bloqueio de exclusão:** Projeto com registros vinculados NÃO pode ser excluído. Retorna erro HTTP 400.
- **Status obrigatórios:** Todo projeto deve ter ao menos Work (100%), Stand-by e Travel definidos.
- **Validação de Status:** Valor de % deve ser entre 0 e 100 (validado no frontend antes do envio).
- **Cascata:** Excluir projeto remove automaticamente todos os sub-items via `onDelete: Cascade`.

### 9.2 — Registros

- **Rotação automática:** Se não informada, o sistema reutiliza a última Rotação do usuário ou cria uma nova.
- **Data e hora separadas:** `data` é `@db.Date`, `horaEntrada`/`horaSaida` são `@db.Time(6)` — campos distintos no banco.
- **Filtro por data:** Endpoint GET `/registros` aceita `?dataInicio=YYYY-MM-DD&dataFim=YYYY-MM-DD`.

### 9.3 — Status (ProjetoStatus)

- Padrões pré-carregados ao criar projeto: `Work=100`, `Stand-by=''`, `Travel=''`
- `Stand-by` e `Travel` iniciam vazios para forçar definição explícita pelo usuário
- Mapeamento frontend→backend: campo `valor` no payload → campo `taxaEmPercent` no schema Prisma

### 9.4 — Acesso em Rede Local

- `vite.config.ts`: `server: { host: true }` — aceita conexões externas
- `api.ts`: `baseURL: http://${window.location.hostname}:3333/api` — adapta ao IP atual
- `backend/index.ts`: `app.listen(PORT, '0.0.0.0', ...)` — escuta em todas as interfaces

---

## 10. PENDÊNCIAS E ROADMAP

| Status | Funcionalidade | Detalhe |
|--------|---------------|---------|
| Pendente | Upload de Anexos | ProjetoAnexo model existe, UI tem placeholder |
| Pendente | statusID no Registro | Campo `statusID` existe no schema mas não está no form de registro ainda |
| Pendente | projetoFuncaoID no Registro | Campo existe mas não está exposto no RegistroModal |
| Pendente | Relatório Mensal | Endpoint de agrupamento de horas por mês/projeto |
| Pendente | LogAuditoria | Model existe, nenhum controller grava logs ainda |
| Concluído | ProjetoStatus | CRUD completo backend + frontend com validação |
| Concluído | Acesso em Rede | host true + baseURL dinâmica |
| Concluído | CRUD Projetos | Com relações aninhadas e validação |
| Concluído | CRUD Registros | Com autogestão de Rotação |
| Concluído | Autenticação JWT | Login + guard + auto-logout 401 |

---

## REFERÊNCIAS DE ARQUIVOS CRÍTICOS

| Arquivo | Importância | Quando Tocar |
|---------|-------------|--------------|
| `src/backend/prisma/schema.prisma` | CRÍTICO | Ao adicionar campos, models ou relações |
| `src/backend/routes/index.ts` | ALTO | Ao adicionar novas rotas de recurso |
| `src/theme/variables.css` | ALTO | Ao alterar design tokens ou layout global |
| `src/api/api.ts` | ALTO | Ao mudar estratégia de auth ou baseURL |
| `src/stores/auth.ts` | ALTO | Ao modificar fluxo de autenticação |
| `src/router/index.ts` | MÉDIO | Ao adicionar novas páginas |
| `src/App.vue` | MÉDIO | Ao adicionar itens ao menu lateral |
| `.env` | CRÍTICO | Nunca commitar — contém DATABASE_URL e JWT_SECRET |
