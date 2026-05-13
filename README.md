# Broadcast — Plataforma de Disparos Inteligentes

SaaS multi-tenant para gestão de conexões, contatos e disparo de mensagens, com agendamento via Firebase Cloud Functions.

## Stack

- **Frontend:** React 18 + TypeScript + Vite + Material UI + Tailwind CSS
- **Backend/Functions:** Firebase Cloud Functions (Node 18 + TypeScript)
- **Banco de dados:** Firestore (tempo real, flat collections)
- **Auth:** Firebase Authentication (Email/Senha)
- **Hosting:** Firebase Hosting

## Estrutura do Projeto

```
broadcast-app/
├── firebase.json
├── firestore.rules
├── firestore.indexes.json
├── functions/              ← Cloud Functions
│   ├── src/
│   │   └── index.ts        ← Scheduler de mensagens (roda a cada 1 min)
│   ├── package.json
│   └── tsconfig.json
└── web/                    ← Frontend React
    ├── src/
    │   ├── contexts/       ← AuthContext
    │   ├── components/     ← Sidebar, Dialogs
    │   ├── hooks/          ← useConnections, useContacts, useMessages
    │   ├── pages/          ← AuthPage, Dashboard, ContactsPage, MessagesPage
    │   ├── services/       ← Firebase, authService, connectionService, etc
    │   ├── types/          ← Tipos TypeScript
    │   └── utils/          ← MUI Theme
    ├── vite.config.ts
    └── package.json
```

## Setup

### 1. Criar projeto Firebase

1. Acesse [console.firebase.google.com](https://console.firebase.google.com)
2. Crie um novo projeto
3. Ative **Authentication** → Email/Senha
4. Ative **Firestore Database** (modo produção)
5. Ative **Cloud Functions**
6. Adicione um app Web e copie as credenciais

### 2. Configurar variáveis de ambiente

```bash
cd web
cp .env.example .env
# Edite .env com as credenciais do seu Firebase
```

### 3. Instalar dependências

```bash
# Frontend
cd web
npm install

# Functions
cd ../functions
npm install
```

### 4. Build do frontend

```bash
cd web
npm run build
```

### 5. Build das functions

```bash
cd functions
npm run build
```

### 6. Deploy

```bash
# Na raiz do projeto
npm install -g firebase-tools
firebase login
firebase use --add  # Selecione seu projeto
firebase deploy
```

Ou separadamente:

```bash
firebase deploy --only hosting
firebase deploy --only functions
firebase deploy --only firestore:rules
firebase deploy --only firestore:indexes
```

## Como funciona o agendamento

A Cloud Function `processScheduledMessages` é executada **automaticamente a cada 1 minuto** via Cloud Scheduler (Pub/Sub).

Ela busca todas as mensagens com:

- `status == "scheduled"`
- `scheduledAt <= now`

E atualiza o status para `"sent"`, setando `sentAt` com o timestamp atual.

O Firestore em tempo real propaga a mudança instantaneamente para todos os clientes conectados.

## Segurança (multi-tenant)

Cada documento no Firestore tem um campo `userId`. As Firestore Security Rules garantem que:

- Usuário só lê/escreve seus próprios documentos
- Nenhum cliente acessa dados de outro cliente

```
allow read, write: if request.auth.uid == resource.data.userId;
```

## Paradigma funcional

O código segue paradigma **funcional**, sem classes ou orientação a objeto:

- Serviços são funções puras exportadas
- Hooks customizam `useState` + `useEffect`
- Contextos usam `createContext` + providers funcionais
- Nenhum `class` no código do projeto

## ⚠️ Observação sobre Cloud Functions

O deploy das functions requer o **plano Blaze** (pay-as-you-go) no Firebase.
O uso dentro do free tier é gratuito (~43.000 invocações/mês para o scheduler de 1 min).

Para ativar:

1. Console Firebase → "Fazer upgrade" → Blaze
2. Depois: `firebase deploy --only functions`

O restante do app (hosting, firestore, auth) funciona normalmente no plano Spark.
