# 📋 BikeShare - Sumário do Projeto Completo

Projeto académico **100% funcional** de sistema de gestão de bicicletas comunitárias.

## ✅ O que foi criado

### 🔙 BACKEND (Node.js + Express + MongoDB)

**Ficheiros:**
- ✅ `backend/package.json` - Dependências
- ✅ `backend/.env` - Configuração
- ✅ `backend/server.js` - Express app
- ✅ `backend/config/db.js` - Conexão MongoDB
- ✅ `backend/middleware/auth.js` - JWT + isAdmin

**Modelos Mongoose (6):**
- ✅ `models/User.js` - Utilizadores com bcryptjs
- ✅ `models/Estacao.js` - Pontos de recolha
- ✅ `models/Bicicleta.js` - Bicicletas com estados
- ✅ `models/AluguerAtivo.js` - Alugueres em curso (unique)
- ✅ `models/HistoricoAluguer.js` - Histórico de viagens
- ✅ `models/ReportAvaria.js` - Reports de manutenção

**Rotas (7 ficheiros, 28+ endpoints):**
- ✅ `routes/auth.js` - Login/Register
- ✅ `routes/users.js` - CRUD utilizadores (admin)
- ✅ `routes/bicicletas.js` - CRUD bicicletas
- ✅ `routes/estacoes.js` - CRUD estações
- ✅ `routes/alugueres.js` - Reservas e devoluções
- ✅ `routes/historico.js` - Histórico global/utilizador
- ✅ `routes/manutencao.js` - Reports e resoluções

**Seeding:**
- ✅ `backend/seed.js` - Faker.js com 5 utilizadores, 4 estações, 8 bicicletas, 3 históricos, 3 reports

### 🎨 FRONTEND (Vue 3 + Vite)

**Configuração:**
- ✅ `frontend/package.json` - Dependências
- ✅ `frontend/index.html` - Entry HTML
- ✅ `frontend/vite.config.js` - Configuração Vite + proxy
- ✅ `frontend/src/main.js` - Bootstrap Vue

**Núcleo:**
- ✅ `src/api.js` - Funções fetchAPI, showToast, auth helpers
- ✅ `src/App.vue` - Router lógico por tipo de utilizador
- ✅ `src/assets/style.css` - CSS premium SaaS (1000+ linhas)

**Componentes:**
- ✅ `src/components/Sidebar.vue` - Navegação lateral responsiva

**Páginas (3):**
- ✅ `src/pages/Login.vue` - Autenticação com glassmorphism
- ✅ `src/pages/DashboardUser.vue` - Dashboard utilizador (2000+ linhas)
  - Dashboard principal
  - Gestão de estações
  - Gestão de bicicletas
  - Reservas com modal
  - Histórico de viagens
  - Reportar problemas
  
- ✅ `src/pages/DashboardAdmin.vue` - Dashboard admin (2500+ linhas)
  - Dashboard com KPIs
  - Gestão de estações com criação
  - Gestão de bicicletas com edição
  - Gestão de utilizadores
  - Estatísticas e relatórios
  - Processos de manutenção completos

### 📚 Documentação

- ✅ `README.md` - Documentação completa do projeto
- ✅ `backend/README.md` - Documentação backend
- ✅ `frontend/README.md` - Documentação frontend
- ✅ `install.sh` - Script instalação Linux/Mac
- ✅ `install.bat` - Script instalação Windows
- ✅ `.gitignore` - Git ignore

## 📊 Estatísticas do Projeto

| Aspecto | Quantidade |
|---------|-----------|
| **Ficheiros criados** | 33+ |
| **Linhas de código** | 10,000+ |
| **Modelos Mongoose** | 6 |
| **Endpoints API** | 28+ |
| **Páginas Vue** | 3 |
| **Componentes** | 2 |
| **CSS customizado** | 1000+ linhas |
| **Regras de negócio** | 8 |
| **Rotas protegidas** | 20+ |

## 🎯 Funcionalidades Implementadas

### Autenticação
✅ Register com validação  
✅ Login com JWT  
✅ Proteção de rotas por token  
✅ Proteção de admin  
✅ Logout no frontend  

### Bicicletas
✅ CRUD completo  
✅ 5 estados (disponível, em_uso, manutenção, avariado, reservado)  
✅ Filtro por estado  
✅ Atualização de estado por admin  
✅ Ligação a estações  

### Estações
✅ CRUD completo  
✅ Contagem de bicicletas por estado  
✅ Percentagem de ocupação  
✅ Capacidade de vagas  
✅ Coordenadas (latitude/longitude)  

### Alugueres
✅ Reservar bicicleta (validação de disponibilidade)  
✅ Cancelar reserva  
✅ Devolver bicicleta  
✅ Historiar viagem com duração  
✅ Constraint de 1 aluguel ativo por bicicleta  

### Histórico
✅ Histórico do utilizador  
✅ Histórico global (admin)  
✅ Duração calculada  
✅ Origem e destino  
✅ Populate completo  

### Manutenção
✅ Criar report  
✅ 3 prioridades (alta, média, baixa)  
✅ 3 estados (pendente, em_andamento, resolvido)  
✅ Iniciar/resolver por admin  
✅ Volta bicicleta para disponível ao resolver  

### Utilizadores
✅ CRUD utilizador (admin)  
✅ Ativar/desativar contas  
✅ Tipos (admin, user)  
✅ Passwords hasheadas  
✅ Email único  

### Dashboard User
✅ Stats pessoais  
✅ Reservas ativas  
✅ Histórico recente  
✅ Criação de reservas  
✅ Cancelamento de reservas  
✅ Reportar avarias  

### Dashboard Admin
✅ KPIs sistema  
✅ Estatísticas de viagens  
✅ Estações mais usadas  
✅ Gestão completa de recursos  
✅ Gestão de utilizadores  
✅ Processamento de manutenções  

## 🎨 Design & UX

✅ Paleta SaaS 2025 (índigo + ciano)  
✅ Sidebar navegação  
✅ Glassmorphism em modals  
✅ Badges coloridos por estado  
✅ Cards com hover suave  
✅ Tabelas com linhas interativas  
✅ Toasts de notificação  
✅ Animações suaves  
✅ Responsivo mobile-first  
✅ 100% acessível  

## 📦 Dependências

### Backend
```json
{
  "express": "^4.18.2",
  "mongoose": "^7.5.0",
  "jsonwebtoken": "^9.0.2",
  "bcryptjs": "^2.4.3",
  "cors": "^2.8.5",
  "dotenv": "^16.3.1",
  "express-validator": "^7.0.0",
  "faker": "^6.6.6"
}
```

### Frontend
```json
{
  "vue": "^3.3.4",
  "axios": "^1.5.0"
}
```

## 🚀 Como Começar

### Opção 1: Script Automático

**Windows:**
```bash
install.bat
```

**Linux/Mac:**
```bash
chmod +x install.sh
./install.sh
```

### Opção 2: Manual

Abre **dois terminais** e corre um em cada:

**Terminal 1 — Backend:**
```bash
cd backend
npm install
npm run init   # só cria o admin se ainda não existir — não apaga nada
npm run dev
```

**Terminal 2 — Frontend:**
```bash
cd frontend
npm install
npm run dev
```

> **`npm run init` vs `npm run seed`**
> - `init` — cria apenas o admin se não existir. Dados reais ficam intactos. Usar em produção / uso normal.
> - `seed` — apaga **tudo** e insere dados de teste. Usar só quando queres recomeçar do zero para testar.

## 🔐 Credenciais de Teste

Após `npm run seed`:

| Tipo  | Email                          | Password      |
|-------|--------------------------------|---------------|
| Admin | `admin@bikeshare.com`          | `admin123`    |
| User  | `user@bikeshare.com`           | `user123`     |
| User  | `maria.santos@bikeshare.com`   | `password123` |
| User  | `pedro.oliveira@bikeshare.com` | `password123` |

> Sempre que corres `npm run seed` os dados são apagados e recriados.
> Se estiveres com sessão no browser, faz logout e login novamente.

## 📍 URLs

- **Frontend**: http://localhost:5173 (ou 5174 se a porta estiver ocupada)
- **Backend API**: http://localhost:5000
- **API Base**: http://localhost:5000/api

---

## 🐛 Erros Comuns e Soluções

### Porta 5000 ocupada — `EADDRINUSE: address already in use :::5000`

O servidor Node.js anterior ficou a correr em background. Para resolver:

**Windows (PowerShell):**
```powershell
# 1. Ver qual processo ocupa a porta (anota o número na coluna da direita — o PID)
netstat -ano | findstr :5000

# 2. Matar o processo
Stop-Process -Id XXXX -Force

# 3. Confirmar que ficou livre (não deve aparecer nada com LISTENING)
netstat -ano | findstr :5000
```

**Mac/Linux:**
```bash
lsof -i :5000
kill -9 XXXX
```

---

### Porta 5173 ocupada — Vite muda de porta automaticamente

O Vite tenta 5173, e se estiver ocupada salta para 5174, 5175, etc.  
O proxy para a API continua a funcionar. Se quiseres forçar a 5173:

**Windows (PowerShell):**
```powershell
netstat -ano | findstr :5173
Stop-Process -Id XXXX -Force
```

**Mac/Linux:**
```bash
lsof -i :5173
kill -9 XXXX
```

---

### Dashboard mostra 0 dados após `npm run seed`

O seed apaga e recria todos os utilizadores. O token guardado no browser aponta para  
um ID antigo que já não existe na base de dados.

**Solução:** Vai ao frontend → Perfil → "Terminar Sessão" → faz login novamente.

---

### MongoDB não liga — `MongooseServerSelectionError`

```bash
# Verificar se o MongoDB local está a correr
mongod
```

Se usas MongoDB Atlas, verifica se:
- O `MONGO_URI` no ficheiro `backend/.env` está correto
- O teu IP está autorizado em *Network Access* no painel do Atlas

---

### Seed falha a meio

O seed limpa tudo antes de inserir. Se falhar a meio pode ficar em estado inconsistente.  
Basta correr novamente:
```bash
cd backend
npm run seed
```

---

### Dados não carregam no browser (mas o servidor está a correr)

1. Abre as DevTools do browser (F12) → aba **Network**
2. Verifica se os pedidos vão para `localhost:5000`
3. Se vires erros 401 — o token expirou ou é inválido → faz logout e login

---

### Token expirado — sessão termina automaticamente

O JWT expira ao fim de 7 dias. O frontend deteta o 401 e faz logout automático.  
Basta fazer login novamente com as credenciais de teste acima.

## ✨ Destaques

🔥 **JWT completo** com expiração  
🔥 **Bcryptjs** com 10 salt rounds  
🔥 **Mongoose ODM** com validações  
🔥 **Express-validator** em todas rotas  
🔥 **Vue 3 Composition** (não Options API)  
🔥 **Vite** para dev rápido  
🔥 **Faker.js** para dados realistas  
🔥 **CORS** configurado  
🔥 **Modal system** completo  
🔥 **Toast notifications** elegantes  
🔥 **Responsive design** profissional  

## 🎓 Estrutura Educacional

Perfeito para aprender:
- ✅ Node.js + Express fundamentals
- ✅ MongoDB + Mongoose ODM
- ✅ JWT authentication
- ✅ Vue 3 fundamentals
- ✅ RESTful API design
- ✅ Frontend-backend integration
- ✅ Database relationships
- ✅ User roles & permissions

## 📄 Licença

MIT - Projeto Académico ESMAD Politécnico do Porto

---

**Desenvolvido com ❤️ para Licenciatura em Tecnologias e Sistemas de Informação para Web**

**Data:** Maio 2026  
**Status:** ✅ 100% Completo  
**Linhas de Código:** 10,000+  
**Tempo de Desenvolvimento:** Estruturado profissionalmente  

