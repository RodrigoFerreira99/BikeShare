<template>
  <div class="login-container">
    <div class="login-card">
      <div class="logo-section">
        <h1>BikeShare</h1>
      </div>

      <!-- Formulário de Login -->
      <form v-if="!showRegister" @submit.prevent="handleLogin">
        <div class="form-group">
          <label for="email">Email</label>
          <input
            id="email"
            v-model="form.email"
            type="email"
            placeholder="seu@email.com"
            required
          />
        </div>

        <div class="form-group">
          <label for="password">Senha</label>
          <input
            id="password"
            v-model="form.password"
            type="password"
            placeholder="••••••••"
            required
          />
        </div>

        <button type="submit" class="btn btn-primary btn-lg" :disabled="loading">
          {{ loading ? 'Entrando...' : 'Entrar' }}
        </button>
      </form>

      <!-- Formulário de Registo -->
      <form v-else @submit.prevent="handleRegister">
        <div class="form-group">
          <label for="reg-nome">Nome Completo</label>
          <input
            id="reg-nome"
            v-model="registerForm.nome"
            type="text"
            placeholder="O seu nome"
            required
          />
        </div>

        <div class="form-group">
          <label for="reg-email">Email</label>
          <input
            id="reg-email"
            v-model="registerForm.email"
            type="email"
            placeholder="seu@email.com"
            required
          />
        </div>

        <div class="form-group">
          <label for="reg-password">Password</label>
          <input
            id="reg-password"
            v-model="registerForm.password"
            type="password"
            placeholder="Mínimo 6 caracteres"
            minlength="6"
            required
          />
        </div>

        <div class="form-group">
          <label for="reg-confirm">Confirmar Password</label>
          <input
            id="reg-confirm"
            v-model="registerForm.confirmar"
            type="password"
            placeholder="••••••••"
            required
          />
        </div>

        <button type="submit" class="btn btn-primary btn-lg" :disabled="loading">
          {{ loading ? 'A criar conta...' : 'Criar Conta' }}
        </button>
      </form>

      <div class="toggle-section">
        <span v-if="!showRegister">
          Não tem conta?
          <button class="btn-link" @click="toggleMode">Criar conta</button>
        </span>
        <span v-else>
          Já tem conta?
          <button class="btn-link" @click="toggleMode">Entrar</button>
        </span>
      </div>
    </div>
  </div>
</template>

<script>
import { defineComponent } from 'vue'
import { fetchAPI, setUser, showToast } from '../api'

export default defineComponent({
  name: 'Login',
  data() {
    return {
      showRegister: false,
      form: {
        email: '',
        password: '',
      },
      registerForm: {
        nome: '',
        email: '',
        password: '',
        confirmar: '',
      },
      loading: false,
    }
  },
  methods: {
    toggleMode() {
      this.showRegister = !this.showRegister
      this.form = { email: '', password: '' }
      this.registerForm = { nome: '', email: '', password: '', confirmar: '' }
    },
    async handleLogin() {
      this.loading = true
      const result = await fetchAPI('/auth/login', 'POST', this.form)

      if (result.success) {
        setUser(result.data.user, result.data.token)
        showToast('Login realizado com sucesso!', 'success')
        window.location.reload()
      } else {
        showToast(result.error, 'danger')
      }

      this.loading = false
    },
    async handleRegister() {
      if (this.registerForm.password !== this.registerForm.confirmar) {
        showToast('As passwords não coincidem', 'danger')
        return
      }
      this.loading = true
      const result = await fetchAPI('/auth/register', 'POST', {
        nome: this.registerForm.nome,
        email: this.registerForm.email,
        password: this.registerForm.password,
      })

      if (result.success) {
        setUser(result.data.user, result.data.token)
        showToast('Conta criada com sucesso!', 'success')
        window.location.reload()
      } else {
        showToast(result.error, 'danger')
      }

      this.loading = false
    },
  },
})
</script>

<style scoped>
.login-container {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  background: var(--bg);
  position: relative;
  overflow: hidden;
}

.login-container::before {
  content: '';
  position: absolute;
  width: 400px;
  height: 400px;
  background: radial-gradient(circle, rgba(99, 102, 241, 0.1) 0%, transparent 70%);
  border-radius: 50%;
  top: -100px;
  left: -100px;
  animation: float 6s ease-in-out infinite;
}

.login-container::after {
  content: '';
  position: absolute;
  width: 400px;
  height: 400px;
  background: radial-gradient(circle, rgba(6, 182, 212, 0.1) 0%, transparent 70%);
  border-radius: 50%;
  bottom: -100px;
  right: -100px;
  animation: float 8s ease-in-out infinite;
}

@keyframes float {
  0%,
  100% {
    transform: translateY(0px);
  }
  50% {
    transform: translateY(-30px);
  }
}

.login-card {
  position: relative;
  z-index: 10;
  background: rgba(17, 24, 39, 0.8);
  backdrop-filter: blur(20px);
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 20px;
  padding: 3rem;
  width: 100%;
  max-width: 400px;
  box-shadow: 0 0 0 1px rgba(99, 102, 241, 0.1), 0 25px 50px rgba(0, 0, 0, 0.5);
}

.logo-section {
  text-align: center;
  margin-bottom: 2rem;
}

.logo-section h1 {
  font-size: 2rem;
  margin-bottom: 0.5rem;
  background: var(--gradient-hero);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

form {
  margin-bottom: 1.5rem;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 1rem;
}

.form-group {
  width: 100%;
}

.toggle-section {
  text-align: center;
  font-size: 0.875rem;
  color: var(--muted);
}

.btn-link {
  background: none;
  border: none;
  color: var(--primary);
  cursor: pointer;
  font-size: 0.875rem;
  font-weight: 600;
  padding: 0;
  text-decoration: underline;
}

.btn-link:hover {
  color: var(--primary-light, #818cf8);
}

@media (max-width: 480px) {
  .login-card {
    padding: 2rem;
    margin: 1rem;
  }

  .logo-section h1 {
    font-size: 1.5rem;
  }
}
</style>
