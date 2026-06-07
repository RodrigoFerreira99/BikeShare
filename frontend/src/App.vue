<template>
  <div class="app">
    <component :is="currentView" />
  </div>
</template>

<script>
import { defineComponent } from 'vue'
import { isLoggedIn, getUser } from './api'
import Login from './pages/Login.vue'
import DashboardUser from './pages/DashboardUser.vue'
import DashboardAdmin from './pages/DashboardAdmin.vue'

export default defineComponent({
  name: 'App',
  components: {
    Login,
    DashboardUser,
    DashboardAdmin,
  },
  computed: {
    currentView() {
      if (!isLoggedIn()) {
        return 'Login'
      }

      const user = getUser()
      return user.tipo === 'admin' ? 'DashboardAdmin' : 'DashboardUser'
    },
  },
})
</script>

<style scoped>
.app {
  min-height: 100vh;
  background: var(--bg);
}
</style>
