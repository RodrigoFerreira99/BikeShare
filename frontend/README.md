# BikeShare Frontend

Interface moderna em Vue 3 + Vite para sistema de gestão de bicicletas comunitárias.

## 🚀 Início Rápido

```bash
# 1. Instalar dependências
npm install

# 2. Iniciar em desenvolvimento
npm run dev
```

Aplicação disponível em `http://localhost:5173`

## 🎯 Páginas

### 🔓 Pública
- **Login** (`/`) - Autenticação com email + password

### 👤 Utilizador (após login)
- **Dashboard** - Resumo, reservas ativas, histórico recente
- **Estações** - Ver pontos de recolha e disponibilidade
- **Bicicletas** - Listar bicicletas com filtro por estado
- **Reservas** - Gerir suas reservas
- **Histórico** - Ver viagens realizadas
- **Manutenção** - Reportar problemas

### 👨‍💼 Admin (após login)
- **Dashboard** - KPIs e estatísticas globais
- **Gestão de Estações** - Criar/editar estações
- **Gestão de Bicicletas** - Criar/editar bicicletas
- **Utilizadores** - Ativar/desativar contas
- **Histórico e Relatórios** - Análises globais
- **Processos de Manutenção** - Gerir reports

## 🎨 Design

Paleta moderna SaaS 2025:

- **Primário**: `#6366f1` (Índigo)
- **Accent**: `#06b6d4` (Ciano)
- **Fundo**: `#0a0f1e` (Escuro)
- **Success**: `#10b981`
- **Danger**: `#ef4444`

## 🧩 Componentes

### Sidebar
- Navegação fixa à esquerda
- Logo com gradiente
- Links com ícones
- Botão logout
- Responsivo (colapsa em mobile)

### Cards
- Stat cards com ícones
- Hover com elevação
- Glassmorphism em modalss
- Badges coloridos por estado

### Tabelas
- Headers com background
- Linhas com hover
- Badges inline
- Ações por linha

### Modais
- Overlay com blur
- Animações suaves
- Formulários validados
- Ações em footer

### Toasts
- Notificações no canto inferior direito
- Cores por tipo (success, danger, warning, info)
- Animações slide-in

## 📡 API Integration

Ficheiro `src/api.js` centraliza toda comunicação:

```javascript
// Usar em qualquer componente
import { fetchAPI, showToast, getUser } from '@/api'

// GET
const result = await fetchAPI('/bicicletas')

// POST
const result = await fetchAPI('/alugueres/reservar', 'POST', {
  id_bicicleta: '...',
  dataHoraFimPrevista: '...'
})

// Mostrar notificação
showToast('Sucesso!', 'success')

// Obter utilizador logado
const user = getUser()
```

## 🔐 Autenticação

### Login
1. Utilizador entra email + password
2. Backend valida e retorna JWT
3. Frontend guarda token em localStorage
4. Redirecionado para dashboard apropriado

### Logout
- Limpa localStorage
- Redirecionado para login
- Toast de confirmação

### Proteção de Páginas
Cada dashboard verifica:
```javascript
if (!isLoggedIn()) {
  // Redirecionar para login
}
```

## 🎪 Funcionalidades por Role

### Utilizador
✅ Ver estações e disponibilidade  
✅ Reservar bicicletas  
✅ Cancelar reservas  
✅ Ver histórico de viagens  
✅ Reportar avarias  
✅ Dashboard pessoal  

### Admin
✅ Tudo do Utilizador +  
✅ Criar/editar estações  
✅ Criar/editar bicicletas  
✅ Ativar/desativar utilizadores  
✅ Gerir reports de manutenção  
✅ Ver estatísticas globais  
✅ Dashboard de admin  

## 🏗️ Estrutura de Ficheiros

```
src/
├── pages/
│   ├── Login.vue              # Página de login
│   ├── DashboardUser.vue      # Dashboard utilizador (2k+ linhas)
│   └── DashboardAdmin.vue     # Dashboard admin (2.5k+ linhas)
├── components/
│   └── Sidebar.vue            # Navegação lateral
├── assets/
│   └── style.css              # CSS global (premium)
├── api.js                     # Funções de API
├── App.vue                    # Componente raiz
└── main.js                    # Entry point
```

## 🎭 Estados das Bicicletas

| Estado | Badge | Descrição |
|--------|-------|-----------|
| `disponível` | 🟢 Success | Pronta para alugar |
| `em_uso` | 🔵 Primary | Alugada neste momento |
| `manutenção` | 🟠 Warning | Em manutenção preventiva |
| `avariado` | 🔴 Danger | Não operacional |
| `reservado` | 🔷 Info | Reservada para futuro |

## 🎭 Estados de Manutenção

| Estado | Badge | Ação Admin |
|--------|-------|-----------|
| `pendente` | 🟠 Warning | "Iniciar" |
| `em_andamento` | 🔷 Info | "Resolver" |
| `resolvido` | 🟢 Success | Nenhuma |

## 📱 Responsivo

- **Desktop** (>768px): Sidebar esquerda + conteúdo
- **Tablet** (768px-480px): Layout adaptado
- **Mobile** (<480px): Bottom navigation + full-width

## 🎨 CSS Destacado

```css
/* Variáveis CSS */
--primary: #6366f1
--primary-dark: #4f46e5
--primary-glow: rgba(99, 102, 241, 0.15)
--accent: #06b6d4
/* ... etc */

/* Animações */
@keyframes slideUp { ... }
@keyframes slideInRight { ... }
@keyframes shimmer { ... }
@keyframes float { ... }

/* Componentes */
.btn-primary { ... }
.badge { ... }
.card { ... }
.table { ... }
.modal { ... }
.toast { ... }
```

## 🚀 Build para Produção

```bash
# Build
npm run build

# Output em dist/
# Servir estático:
npm run preview
```

## 🔄 Data Loading

Cada página faz refresh:
1. Ao montar (`mounted()`)
2. A cada 30 segundos (`setInterval`)

```javascript
mounted() {
  this.loadData()
  setInterval(() => this.loadData(), 30000)
}

async loadData() {
  const result = await fetchAPI('/endpoint')
  if (result.success) {
    this.data = result.data
  }
}
```

## 💾 Armazenamento Local

```javascript
// Guardar após login
localStorage.setItem('user', JSON.stringify(user))
localStorage.setItem('token', token)

// Recuperar
const user = JSON.parse(localStorage.getItem('user'))
const token = localStorage.getItem('token')

// Limpar ao logout
localStorage.removeItem('user')
localStorage.removeItem('token')
```

## 🐛 Troubleshooting

### "Cannot GET /"
- Certificar que backend está em `http://localhost:5000`
- Verificar `/api/` proxy em `vite.config.js`

### Dados não carregam
- Abrir DevTools → Network
- Verificar se requests vão para localhost:5000
- Ver response errors

### Styling não aplica
- Limpar cache: `npm run dev`
- Verificar se `style.css` está importado em `main.js`

### Token expirado
- Backend retorna 401
- Frontend redireciona para login
- Fazer novo login

## 📝 Exemplo de Componente

```vue
<template>
  <div class="meu-componente">
    <h1>{{ titulo }}</h1>
    <button @click="carregar" class="btn btn-primary">Atualizar</button>
    <div class="card" v-for="item in items" :key="item._id">
      {{ item.nome }}
    </div>
  </div>
</template>

<script>
import { defineComponent } from 'vue'
import { fetchAPI, showToast } from '@/api'

export default defineComponent({
  name: 'MeuComponente',
  data() {
    return {
      titulo: 'Meu Componente',
      items: []
    }
  },
  methods: {
    async carregar() {
      const result = await fetchAPI('/endpoint')
      if (result.success) {
        this.items = result.data
        showToast('Carregado!', 'success')
      } else {
        showToast(result.error, 'danger')
      }
    }
  },
  mounted() {
    this.carregar()
  }
})
</script>

<style scoped>
.meu-componente {
  animation: slideUp 0.3s ease;
}
</style>
```

---

**BikeShare Frontend v1.0** | Vue 3 + Vite | Projeto Académico ESMAD
