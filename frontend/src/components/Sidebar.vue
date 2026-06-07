<template>
  <div class="sidebar">
    <div class="logo">
      <span>BikeShare</span>
    </div>

    <nav class="nav">
      <button
        v-for="item in navItems"
        :key="item.id"
        class="nav-item"
        :class="{ active: activeNav === item.id }"
        @click="selectNav(item.id)"
      >
        <i :class="item.icon"></i>
        <span class="label">{{ item.label }}</span>
      </button>
    </nav>

    <div class="sidebar-footer">
      <button class="logout-btn" @click="logout">
        <i class="fas fa-sign-out-alt"></i> Sair
      </button>
    </div>
  </div>
</template>

<script>
import { defineComponent } from 'vue'
import { clearAuth, showToast } from '../api'

export default defineComponent({
  name: 'Sidebar',
  props: {
    modelValue: String,
  },
  emits: ['update:modelValue'],
  data() {
    return {
      activeNav: this.modelValue || 'dashboard',
      navItems: [
        { id: 'dashboard', label: 'Dashboard', icon: 'fas fa-th' },
        { id: 'estacoes', label: 'Estações', icon: 'fas fa-map-marker-alt' },
        { id: 'mapa', label: 'Mapa', icon: 'fas fa-map' },
        { id: 'bicicletas', label: 'Bicicletas', icon: 'fas fa-bicycle' },
        { id: 'reservas', label: 'Reservas', icon: 'fas fa-calendar' },
        { id: 'historico', label: 'Histórico', icon: 'fas fa-history' },
        { id: 'manutencao', label: 'Manutenção', icon: 'fas fa-tools' },
        { id: 'perfil', label: 'Perfil', icon: 'fas fa-user' },
      ],
    }
  },
  methods: {
    selectNav(id) {
      this.activeNav = id
      this.$emit('update:modelValue', id)
    },
    logout() {
      clearAuth()
      showToast('Desconectado com sucesso', 'success')
      window.location.reload()
    },
  },
})
</script>

<style scoped>
.sidebar {
  position: fixed;
  left: 0;
  top: 0;
  width: 240px;
  height: 100vh;
  background: #0d1117;
  border-right: 1px solid var(--border);
  display: flex;
  flex-direction: column;
  z-index: 100;
}

.logo {
  padding: 1.5rem;
  display: flex;
  align-items: center;
  gap: 0.75rem;
  border-bottom: 1px solid var(--border);
}

.logo span {
  font-family: 'Space Grotesk', sans-serif;
  font-size: 1.25rem;
  font-weight: 700;
  background: var(--gradient-hero);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

.nav {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  padding: 1rem;
  overflow-y: auto;
}

.nav-item {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 0.75rem 1rem;
  background: transparent;
  border: 1px solid transparent;
  border-left: 3px solid transparent;
  border-radius: 10px;
  color: var(--muted);
  cursor: pointer;
  transition: all 0.2s ease;
  font-weight: 500;
  width: 100%;
  text-align: left;
}

.nav-item:hover {
  color: var(--text);
  background: rgba(99, 102, 241, 0.05);
}

.nav-item.active {
  color: var(--primary);
  background: var(--primary-glow);
  border-left-color: var(--primary);
}

.nav-item i {
  font-size: 1.25rem;
  flex-shrink: 0;
  width: 1.5rem;
  text-align: center;
}

.label {
  font-size: 0.875rem;
}

.sidebar-footer {
  padding: 1rem;
  border-top: 1px solid var(--border);
}

.logout-btn {
  width: 100%;
  padding: 0.75rem 1rem;
  background: rgba(239, 68, 68, 0.1);
  border: 1px solid rgba(239, 68, 68, 0.3);
  border-radius: 10px;
  color: var(--danger);
  cursor: pointer;
  font-weight: 600;
  display: flex;
  align-items: center;
  gap: 0.5rem;
  justify-content: center;
  transition: all 0.2s ease;
}

.logout-btn:hover {
  background: rgba(239, 68, 68, 0.2);
}

@media (max-width: 768px) {
  .sidebar {
    width: 100%;
    height: auto;
    flex-direction: row;
    bottom: 0;
    top: auto;
    border-right: none;
    border-top: 1px solid var(--border);
  }

  .logo {
    display: none;
  }

  .nav {
    flex-direction: row;
    gap: 0;
    padding: 0;
  }

  .nav-item {
    flex: 1;
    justify-content: center;
    gap: 0;
    border-left: none;
    border-bottom: 3px solid transparent;
    border-radius: 0;
  }

  .nav-item.active {
    border-bottom-color: var(--primary);
  }

  .label {
    display: none;
  }

  .sidebar-footer {
    display: none;
  }
}
</style>
